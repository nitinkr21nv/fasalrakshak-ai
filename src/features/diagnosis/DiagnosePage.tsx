import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CaretDown,
  CaretUp,
  CheckCircle,
  ClockCounterClockwise,
  FloppyDisk,
  Heartbeat,
  Info,
  MapPin,
  PhoneCall,
  ShieldWarning,
  SpeakerHigh,
  SpeakerSlash,
  SpinnerGap,
  Storefront,
  Trash,
  UploadSimple,
  Warning,
} from '@phosphor-icons/react';
import { ALL_CROP_OPTIONS, getCropOption } from '../../data/crops';
import { BIHAR_DISTRICTS, findNearestKvk } from '../../data/biharDistricts';
import {
  CONFORMAL_PROB_THRESHOLD,
  detectSelectionMismatches,
  ENERGY_THRESHOLD,
  TEMPERATURE,
} from '../../services/ai/calibration';
import { InvalidImageError } from '../../services/ai/preprocess';
import {
  isModelCachedLocally,
  screenPlantPhotos,
  screenSinglePhoto,
  type ModelLoadProgress,
} from '../../services/ai/session';
import { buildContextualRecommendation } from '../assistant/decisionEngine';
import {
  listGuestReports,
  saveGuestReport,
  type LocalGuestReport,
} from '../../services/storage/localReports';
import { saveCropReport } from '../../services/database/records';
import { useAuth } from '../auth/AuthContext';
import { useNetworkAndData } from '../../hooks/useNetworkAndData';
import { usePageMeta } from '../../hooks/usePageMeta';
import type {
  FarmerFieldContext,
  GrowthStage,
  PlantAssessmentResult,
  PlantOrgan,
  SingleScreeningResult,
  SymptomDuration,
  SymptomSpread,
  WeatherCondition,
} from '../../types/crop';

interface SelectedImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

const ORGANS: Array<{ id: PlantOrgan; label: string }> = [
  { id: 'leaf', label: 'Leaf' },
  { id: 'fruit', label: 'Fruit' },
  { id: 'flower', label: 'Flower / Panicle' },
  { id: 'stem', label: 'Stem / Trunk' },
  { id: 'root', label: 'Root' },
  { id: 'whole_plant', label: 'Whole Plant' },
];

const VERIFIED_SAMPLES = [
  {
    id: 'sugarcane-red-rot',
    label: 'Sugarcane Red Rot (Leaf)',
    crop: 'sugarcane',
    organ: 'leaf' as PlantOrgan,
    path: '/samples/sugarcane-red-rot.jpg',
    credit: 'CC0 Sample',
  },
  {
    id: 'chilli-healthy',
    label: 'Chilli Fruit (Healthy)',
    crop: 'chilli',
    organ: 'fruit' as PlantOrgan,
    path: '/samples/chilli-healthy.jpg',
    credit: 'CC0 Sample',
  },
  {
    id: 'chilli-anthracnose',
    label: 'Chilli Anthracnose (Fruit)',
    crop: 'chilli',
    organ: 'fruit' as PlantOrgan,
    path: '/samples/chilli-anthracnose.jpg',
    credit: 'CC0 Sample',
  },
];

export function DiagnosePage() {
  usePageMeta(
    'AI Crop Doctor — Guided Field Screening',
    'Screen crop leaves, fruits, and stems privately in your browser with calibrated uncertainty and Bihar agronomic next steps.',
  );

  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'single' | 'whole_plant'>('single');
  const [selectedCrop, setSelectedCrop] = useState<string>('rice');
  const [selectedOrgan, setSelectedOrgan] = useState<PlantOrgan>('leaf');
  const [district, setDistrict] = useState<string>(profile?.district || 'Patna');
  const [growthStage, setGrowthStage] = useState<GrowthStage>('vegetative');
  const [weather, setWeather] = useState<WeatherCondition>('humid_rainy');
  const [spread, setSpread] = useState<SymptomSpread>('patchy');
  const [duration, setDuration] = useState<SymptomDuration>('1_3_days');
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});

  const [images, setImages] = useState<SelectedImageItem[]>([]);
  const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);
  const [modelProgress, setModelProgress] = useState<ModelLoadProgress | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [singleResult, setSingleResult] = useState<SingleScreeningResult | null>(null);
  const [plantResult, setPlantResult] = useState<PlantAssessmentResult | null>(null);
  const [hasScreened, setHasScreened] = useState<boolean>(false);
  const [savedHistory, setSavedHistory] = useState<LocalGuestReport[]>([]);
  const [savedCloudReportId, setSavedCloudReportId] = useState<string | null>(null);
  const [savingCloud, setSavingCloud] = useState<boolean>(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false);
  const [modelCached, setModelCached] = useState<boolean>(false);
  const [allowLowDataDownload, setAllowLowDataDownload] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const { isOnline, lowDataMode } = useNetworkAndData();

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const cropOption = getCropOption(selectedCrop);
  const isAiSupported = cropOption?.aiSupported ?? false;
  const nearestKvk = findNearestKvk(district);

  useEffect(() => {
    if (profile?.district) setDistrict(profile.district);
  }, [profile?.district]);

  useEffect(() => {
    listGuestReports()
      .then(setSavedHistory)
      .catch(() => setSavedHistory([]));
    isModelCachedLocally().then(setModelCached).catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fieldContext: FarmerFieldContext = useMemo(
    () => ({
      selectedCrop,
      selectedOrgan,
      district,
      growthStage,
      weather,
      spread,
      duration,
      followUpAnswers,
    }),
    [selectedCrop, selectedOrgan, district, growthStage, weather, spread, duration, followUpAnswers],
  );

  const recommendation = useMemo(() => {
    if (!hasScreened && isAiSupported) return null;
    if (!hasScreened && !isAiSupported) return null;
    return buildContextualRecommendation({
      context: fieldContext,
      singleResult,
      plantResult,
    });
  }, [hasScreened, isAiSupported, fieldContext, singleResult, plantResult]);

  const mismatchWarnings = useMemo(() => {
    if (!hasScreened) return [];
    return detectSelectionMismatches(selectedCrop, selectedOrgan, isAiSupported, singleResult);
  }, [hasScreened, isAiSupported, selectedCrop, selectedOrgan, singleResult]);

  function resetScreeningState() {
    setSingleResult(null);
    setPlantResult(null);
    setHasScreened(false);
    setFollowUpAnswers({});
    setSavedCloudReportId(null);
    setSaveNotice(null);
  }

  function handleFilesAdded(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    const incoming = Array.from(fileList).map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    if (mode === 'single') {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setImages(incoming.slice(0, 1));
    } else {
      setImages((prev) => [...prev, ...incoming].slice(0, 6));
    }
    resetScreeningState();
  }

  async function handleSelectVerifiedSample(sample: (typeof VERIFIED_SAMPLES)[number]) {
    setErrorMsg(null);
    setLoadingSampleId(sample.id);
    try {
      const res = await fetch(sample.path);
      if (!res.ok) throw new Error('Could not load sample image.');
      const blob = await res.blob();
      const file = new File([blob], `${sample.id}.jpg`, { type: blob.type || 'image/jpeg' });

      setMode('single');
      setSelectedCrop(sample.crop);
      setSelectedOrgan(sample.organ);
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setImages([
        {
          id: `${sample.id}-${crypto.randomUUID()}`,
          file,
          previewUrl: URL.createObjectURL(file),
        },
      ]);
      resetScreeningState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load verified sample.');
    } finally {
      setLoadingSampleId(null);
    }
  }

  function removeImage(id: string) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    resetScreeningState();
  }

  async function persistLocalReport(
    reportMode: 'single' | 'whole_plant' | 'advisory_only',
    sRes: SingleScreeningResult | null,
    pRes: PlantAssessmentResult | null,
    rec: NonNullable<typeof recommendation>,
  ) {
    try {
      const report: LocalGuestReport = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        mode: reportMode,
        context: fieldContext,
        singleResult: sRes,
        plantResult: pRes,
        recommendation: rec,
      };
      await saveGuestReport(report);
      setSavedHistory(await listGuestReports());
    } catch {
      // Non-fatal
    }
  }

  async function handleRunScreening() {
    setErrorMsg(null);
    setFollowUpAnswers({});
    setSavedCloudReportId(null);
    setSaveNotice(null);

    if (!isAiSupported) {
      setSingleResult(null);
      setPlantResult(null);
      setHasScreened(true);
      const rec = buildContextualRecommendation({
        context: fieldContext,
        singleResult: null,
        plantResult: null,
      });
      await persistLocalReport('advisory_only', null, null, rec);
      return;
    }

    if (images.length === 0) {
      setErrorMsg('Please capture, upload, or select a verified sample photo in Step 2.');
      return;
    }

    if (!modelCached && !isOnline) {
      setErrorMsg(
        'You are offline and the 19.5 MB AI model is not cached yet. Connect once to download it, or choose an advisory-only crop.',
      );
      return;
    }

    if (!modelCached && lowDataMode && !allowLowDataDownload) {
      setErrorMsg(
        'Low-Data Mode is active. The first AI scan downloads 19.5 MB once and caches it offline. Check "Allow 19.5 MB first download" below to proceed.',
      );
      return;
    }

    setIsRunning(true);
    try {
      if (mode === 'single') {
        const res = await screenSinglePhoto(images[0]!.file, setModelProgress);
        setModelCached(true);
        setSingleResult(res);
        setPlantResult(null);
        setHasScreened(true);
        const rec = buildContextualRecommendation({
          context: fieldContext,
          singleResult: res,
          plantResult: null,
        });
        await persistLocalReport('single', res, null, rec);
      } else {
        const res = await screenPlantPhotos(
          images.map((i) => i.file),
          setModelProgress,
        );
        setModelCached(true);
        setPlantResult(res);
        setSingleResult(res.photos[0] ?? null);
        setHasScreened(true);
        const rec = buildContextualRecommendation({
          context: fieldContext,
          singleResult: res.photos[0] ?? null,
          plantResult: res,
        });
        await persistLocalReport('whole_plant', res.photos[0] ?? null, res, rec);
      }
    } catch (err) {
      if (err instanceof InvalidImageError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          err instanceof Error
            ? `Screening failed: ${err.message}`
            : 'Unexpected error while running on-device inference.',
        );
      }
    } finally {
      setIsRunning(false);
    }
  }

  async function handleSaveReportToCloud() {
    if (!recommendation) return;
    if (!user) {
      navigate('/login', { state: { from: '/diagnose' } });
      return;
    }
    if (profile?.role === 'shopkeeper') {
      setSaveNotice('Farmer accounts can save crop reports to cloud history.');
      return;
    }
    setSavingCloud(true);
    setSaveNotice(null);
    try {
      const reportMode = !isAiSupported
        ? 'advisory_only'
        : mode === 'whole_plant'
          ? 'whole_plant'
          : 'single';
      const saved = await saveCropReport(user.id, {
        mode: reportMode,
        context: fieldContext,
        singleResult,
        plantResult,
        recommendation,
      });
      setSavedCloudReportId(saved.id);
      setSaveNotice('Saved to your Farmer Dashboard and Recovery Tracker.');
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Could not save report.');
    } finally {
      setSavingCloud(false);
    }
  }

  // Only pass supplier search inputs when AI result is confident & non-healthy (never from uncertain/unknown!)
  const canRecommendSuppliers =
    Boolean(recommendation) &&
    ((singleResult?.status === 'success' && !singleResult.isHealthy) || !isAiSupported);

  const shopsTargetUrl = useMemo(() => {
    const sp = new URLSearchParams({ district });
    if (canRecommendSuppliers && recommendation) {
      sp.set('crop', singleResult?.crop || selectedCrop);
      sp.set('condition', recommendation.headline);
      if (recommendation.supplierSearchTerms.length > 0) {
        sp.set('inputs', recommendation.supplierSearchTerms.join(','));
      }
    }
    return `/shops?${sp.toString()}`;
  }, [district, canRecommendSuppliers, recommendation, singleResult?.crop, selectedCrop]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Page Title */}
      <div className="border-b border-[#D5DEC6] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Step-by-Step Guided Crop Doctor
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#183B29]">
              Screen Your Crop Privately
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#202820]/80">
              No login required. Photos stay on your device while calibrated ONNX vision and Bihar
              agronomic rules prepare safe next steps.
            </p>
          </div>
          <div className="inline-flex rounded-md border border-[#D5DEC6] bg-white p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('single');
                setImages((prev) => prev.slice(0, 1));
                resetScreeningState();
              }}
              className={`rounded px-3 py-1.5 cursor-pointer ${
                mode === 'single' ? 'bg-[#183B29] text-[#F7F5EC]' : 'text-[#183B29]'
              }`}
            >
              Single Photo
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('whole_plant');
                resetScreeningState();
              }}
              className={`rounded px-3 py-1.5 cursor-pointer ${
                mode === 'whole_plant' ? 'bg-[#183B29] text-[#F7F5EC]' : 'text-[#183B29]'
              }`}
            >
              Whole Plant (up to 6)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Guided Steps 1–3 */}
        <div className="space-y-6 lg:col-span-5">
          {/* Step 1: Crop & Plant Part */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-data shrink-0 whitespace-nowrap rounded bg-[#DDE8C9] px-2 py-0.5 text-xs font-semibold text-[#183B29]">
                Step 1
              </span>
              <h2 className="text-base font-semibold text-[#183B29]">
                Select crop and affected plant part
              </h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="crop-select" className="block text-xs font-semibold text-[#183B29]">
                  Crop
                </label>
                <select
                  id="crop-select"
                  value={selectedCrop}
                  onChange={(e) => {
                    setSelectedCrop(e.target.value);
                    resetScreeningState();
                  }}
                  className="mt-1.5 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm font-medium text-[#202820] focus:border-[#183B29] focus:outline-none"
                >
                  <optgroup label="Bihar Priority Crops (AI + Guidance)">
                    {ALL_CROP_OPTIONS.filter((c) => c.aiSupported && c.biharPriority).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Bihar Advisory Crops (No AI Visual Model)">
                    {ALL_CROP_OPTIONS.filter((c) => !c.aiSupported).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Other Trained Crops (AI Supported)">
                    {ALL_CROP_OPTIONS.filter((c) => c.aiSupported && !c.biharPriority).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label htmlFor="organ-select" className="block text-xs font-semibold text-[#183B29]">
                  Affected Plant Part
                </label>
                <select
                  id="organ-select"
                  value={selectedOrgan}
                  onChange={(e) => {
                    setSelectedOrgan(e.target.value as PlantOrgan);
                    resetScreeningState();
                  }}
                  className="mt-1.5 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm font-medium text-[#202820] focus:border-[#183B29] focus:outline-none"
                >
                  {ORGANS.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Step 2: Capture or Upload Photograph */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-data shrink-0 whitespace-nowrap rounded bg-[#DDE8C9] px-2 py-0.5 text-xs font-semibold text-[#183B29]">
                  Step 2
                </span>
                <h2 className="text-base font-semibold text-[#183B29]">
                  Capture or upload photograph
                </h2>
              </div>
              {isAiSupported && (
                <span className="text-[11px] text-[#202820]/65">JPG · PNG · WebP</span>
              )}
            </div>

            {!isAiSupported ? (
              <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <div className="font-semibold">
                  Knowledge-Based Advisory Mode ({cropOption?.label})
                </div>
                <p className="mt-1">
                  This crop is outside the 26-crop ONNX training set. FasalRakshak AI disables
                  image guessing here and generates verified Bihar agronomic guidance directly.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/bmp,image/gif"
                  multiple={mode === 'whole_plant'}
                  className="hidden"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.currentTarget.value = '';
                  }}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.currentTarget.value = '';
                  }}
                />

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#183B29] bg-[#F7F5EC] px-3 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60 cursor-pointer"
                  >
                    <UploadSimple size={18} />
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D5DEC6] bg-white px-3 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#F7F5EC] cursor-pointer"
                  >
                    <Camera size={18} />
                    <span>Use Camera</span>
                  </button>
                </div>

                {/* Verified sample photographs running real inference */}
                <div className="border-t border-[#D5DEC6] pt-3">
                  <div className="text-xs font-semibold text-[#202820]/75">
                    Or try a verified sample photo (runs real ONNX inference):
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {VERIFIED_SAMPLES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        disabled={loadingSampleId !== null}
                        onClick={() => handleSelectVerifiedSample(sample)}
                        className="rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-1.5 text-xs font-medium text-[#183B29] hover:bg-[#DDE8C9]/60 cursor-pointer"
                      >
                        {loadingSampleId === sample.id ? 'Loading...' : sample.label}
                      </button>
                    ))}
                  </div>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5">
                    {images.map((item) => (
                      <div
                        key={item.id}
                        className="relative overflow-hidden rounded-lg border border-[#D5DEC6] bg-[#F7F5EC]"
                      >
                        <img
                          src={item.previewUrl}
                          alt={`Selected crop preview ${item.file.name}`}
                          className="h-24 w-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`Remove ${item.file.name}`}
                          onClick={() => removeImage(item.id)}
                          className="absolute right-1.5 top-1.5 rounded bg-white/95 p-1 text-[#8C2D19] shadow-sm hover:bg-white cursor-pointer"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Step 3: Provide Field Context */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-data shrink-0 whitespace-nowrap rounded bg-[#DDE8C9] px-2 py-0.5 text-xs font-semibold text-[#183B29]">
                Step 3
              </span>
              <h2 className="text-base font-semibold text-[#183B29]">Provide field context</h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="district-select" className="block text-xs font-semibold text-[#183B29]">
                  Bihar District
                </label>
                <select
                  id="district-select"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm text-[#202820]"
                >
                  {BIHAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="stage-select" className="block text-xs font-semibold text-[#183B29]">
                  Growth Stage
                </label>
                <select
                  id="stage-select"
                  value={growthStage}
                  onChange={(e) => setGrowthStage(e.target.value as GrowthStage)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm text-[#202820]"
                >
                  <option value="seedling">Seedling / Nursery</option>
                  <option value="vegetative">Vegetative Growth</option>
                  <option value="flowering_fruiting">Flowering / Fruit Set</option>
                  <option value="pre_harvest">Pre-Harvest (Near Maturity)</option>
                </select>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="weather-select" className="block text-xs font-semibold text-[#183B29]">
                  Weather
                </label>
                <select
                  id="weather-select"
                  value={weather}
                  onChange={(e) => setWeather(e.target.value as WeatherCondition)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-2 text-xs text-[#202820]"
                >
                  <option value="humid_rainy">Humid / Rainy</option>
                  <option value="foggy_cold">Foggy / Cold</option>
                  <option value="dry_sunny">Dry / Sunny</option>
                </select>
              </div>

              <div>
                <label htmlFor="spread-select" className="block text-xs font-semibold text-[#183B29]">
                  Spread
                </label>
                <select
                  id="spread-select"
                  value={spread}
                  onChange={(e) => setSpread(e.target.value as SymptomSpread)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-2 text-xs text-[#202820]"
                >
                  <option value="isolated">Isolated (&lt;10%)</option>
                  <option value="patchy">Patchy (10–30%)</option>
                  <option value="widespread">Widespread (&gt;30%)</option>
                </select>
              </div>

              <div>
                <label htmlFor="duration-select" className="block text-xs font-semibold text-[#183B29]">
                  Duration
                </label>
                <select
                  id="duration-select"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as SymptomDuration)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-2 text-xs text-[#202820]"
                >
                  <option value="1_3_days">1–3 days</option>
                  <option value="4_7_days">4–7 days</option>
                  <option value="over_week">Over 1 week</option>
                </select>
              </div>
            </div>
          </section>

          {/* Progress & Primary Action */}
          {modelProgress && isRunning && (
            <div className="rounded-xl border border-[#D5DEC6] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#183B29]">
                <span>
                  {modelProgress.stage === 'checking_cache' && 'Checking browser model cache...'}
                  {modelProgress.stage === 'downloading' &&
                    `Downloading ONNX model (${(modelProgress.loadedBytes / 1_048_576).toFixed(1)} / ${(modelProgress.totalBytes / 1_048_576).toFixed(1)} MB)...`}
                  {modelProgress.stage === 'initializing_runtime' &&
                    (modelProgress.fromCache
                      ? 'Loaded from cache — starting WASM runtime...'
                      : 'Initializing ONNX Runtime Web...')}
                  {modelProgress.stage === 'ready' && 'Running local crop inference...'}
                </span>
                <span className="font-mono-data">{modelProgress.percent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DDE8C9]">
                <div
                  className="h-full bg-[#183B29] transition-all duration-200"
                  style={{ width: `${modelProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm text-red-900"
            >
              <Warning size={18} className="mt-0.5 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!modelCached && isAiSupported && (
            <div className="rounded-xl border border-[#D5DEC6] bg-white p-3.5 text-xs text-[#202820]">
              <div className="font-semibold text-[#183B29]">
                First-time offline model download (~19.5 MB)
              </div>
              <p className="mt-1 text-[#202820]/75">
                Weights download once to browser storage so future screenings work offline.
              </p>
              {lowDataMode && (
                <label className="mt-2 flex items-center gap-2 font-semibold text-[#183B29]">
                  <input
                    type="checkbox"
                    checked={allowLowDataDownload}
                    onChange={(e) => setAllowLowDataDownload(e.target.checked)}
                  />
                  <span>Allow 19.5 MB first download while Low-Data Mode is active</span>
                </label>
              )}
            </div>
          )}

          {modelCached && isAiSupported && (
            <div className="rounded-xl border border-[#D5DEC6] bg-[#DDE8C9]/50 px-3.5 py-2 text-xs font-semibold text-[#183B29]">
              Offline AI ready: ONNX model weights are cached inside your browser.
            </div>
          )}

          <button
            type="button"
            disabled={isRunning}
            onClick={handleRunScreening}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#183B29] px-5 py-3 text-base font-semibold text-[#F7F5EC] transition-colors fr-ease duration-200 hover:bg-[#23523A] disabled:opacity-60 cursor-pointer"
          >
            {isRunning ? (
              <>
                <SpinnerGap size={20} className="animate-spin" />
                <span>Analyzing Photo on Device...</span>
              </>
            ) : isAiSupported ? (
              <>
                <span>Run Crop Screening</span>
                <ArrowRight size={18} />
              </>
            ) : (
              <>
                <span>Generate Bihar Crop Guidance</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>

        {/* Right Steps 4–5: AI Screening, Follow-up Questions & Personalized Report */}
        <div className="space-y-6 lg:col-span-7">
          {!recommendation ? (
            <div className="rounded-xl border border-[#D5DEC6] bg-white p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
                Steps 4 & 5 · Screening Output
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#183B29]">
                Awaiting your crop photo or sample
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#202820]/80">
                Complete Steps 1 to 3 on the left, or select one of the verified sample photographs
                in Step 2 to observe live browser ONNX inference, uncertainty gating, and Bihar
                agronomic recommendations.
              </p>
              <div className="mt-6 grid gap-3 border-t border-[#D5DEC6] pt-5 sm:grid-cols-3">
                <div className="text-xs">
                  <div className="font-semibold text-[#183B29]">1. Energy OOD Gate</div>
                  <p className="mt-1 text-[#202820]/75">
                    Rejects soil, people, and non-crop photos before showing disease advice.
                  </p>
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-[#183B29]">2. Abstention & Conformal</div>
                  <p className="mt-1 text-[#202820]/75">
                    Abstains below 80% calibrated confidence and lists 95% conformal alternatives.
                  </p>
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-[#183B29]">3. Safe Next Actions</div>
                  <p className="mt-1 text-[#202820]/75">
                    Delivers cultural IPM first, KVK escalation, and optional shop discovery.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mismatch / Low-Trust Alerts */}
              {mismatchWarnings.map((w) => (
                <div
                  key={w.type}
                  className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
                >
                  <ShieldWarning size={20} className="mt-0.5 shrink-0 text-amber-700" />
                  <div>
                    <div className="font-semibold">{w.title}</div>
                    <p className="mt-0.5 text-xs leading-relaxed">{w.detail}</p>
                  </div>
                </div>
              ))}

              {/* Step 4: Screening Summary + Adaptive Questions */}
              <section className="rounded-xl border border-[#D5DEC6] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-data shrink-0 whitespace-nowrap rounded bg-[#DDE8C9] px-2 py-0.5 text-xs font-semibold text-[#183B29]">
                      Step 4
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        singleResult?.status === 'success' && singleResult.isHealthy
                          ? 'bg-[#DDE8C9] text-[#183B29]'
                          : singleResult?.status === 'success'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {singleResult?.status === 'success' && singleResult.isHealthy ? (
                        <CheckCircle size={14} weight="fill" />
                      ) : (
                        <Warning size={14} weight="fill" />
                      )}
                      <span>
                        {!isAiSupported
                          ? 'Advisory Only (Unsupported Visual Crop)'
                          : singleResult?.status === 'success'
                            ? singleResult.isHealthy
                              ? 'Healthy Visual Match'
                              : 'Possible Disease / Stress Match'
                            : singleResult?.status === 'uncertain'
                              ? 'Uncertain — Abstained Below 80%'
                              : 'Unknown / Out-of-Distribution Photo'}
                      </span>
                    </span>
                  </div>

                  {singleResult && (
                    <span className="font-mono-data text-xs text-[#202820]/70">
                      {singleResult.inferenceMs} ms · local ONNX
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-2xl font-bold text-[#183B29]">
                  {recommendation.headline}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#202820]/85">
                  {recommendation.interpretation}
                </p>

                <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-3 text-xs text-[#183B29]">
                  <Info size={16} className="mt-0.5 shrink-0 text-[#647D42]" />
                  <span>{recommendation.severityNotice}</span>
                </div>

                {/* Conformal 95% Set */}
                {singleResult && singleResult.possibleConditions95.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-[#202820]/75">
                      95% Conformal Candidate Conditions (calibrated probability ≥ 27.7%)
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {singleResult.possibleConditions95.map((item) => (
                        <span
                          key={item.classId}
                          className="rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-1 text-xs font-medium text-[#183B29]"
                        >
                          {item.displayName}{' '}
                          <span className="font-mono-data">
                            ({(item.confidence * 100).toFixed(1)}%)
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {plantResult && plantResult.status === 'success' && (
                  <div className="mt-4 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-3 text-xs text-[#202820]">
                    <span className="font-semibold text-[#183B29]">
                      Whole-Plant Assessment ({plantResult.photosUsed} usable photo(s)):
                    </span>{' '}
                    Crop {plantResult.cropDisplay} (agreement{' '}
                    {(plantResult.photoAgreement * 100).toFixed(1)}%), combined healthy probability{' '}
                    {(plantResult.plantHealthyProbability * 100).toFixed(1)}%.
                  </div>
                )}

                {/* Expandable Technical Model Details */}
                {singleResult && (
                  <div className="mt-4 border-t border-[#D5DEC6] pt-3">
                    <button
                      type="button"
                      onClick={() => setShowTechDetails((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#647D42] hover:text-[#183B29] cursor-pointer"
                    >
                      <span>Technical model & calibration details</span>
                      {showTechDetails ? <CaretUp size={14} /> : <CaretDown size={14} />}
                    </button>

                    {showTechDetails && (
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        <div className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-2.5">
                          <div className="text-[11px] text-[#202820]/70">Calibrated Conf.</div>
                          <div className="font-mono-data text-sm font-semibold text-[#183B29]">
                            {(singleResult.confidence * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-2.5">
                          <div className="text-[11px] text-[#202820]/70">Healthy Prob.</div>
                          <div className="font-mono-data text-sm font-semibold text-[#183B29]">
                            {(singleResult.healthyProbability * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-2.5">
                          <div className="text-[11px] text-[#202820]/70">
                            Energy (cutoff {ENERGY_THRESHOLD.toFixed(2)})
                          </div>
                          <div className="font-mono-data text-sm font-semibold text-[#183B29]">
                            {singleResult.energy}
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-2.5">
                          <div className="text-[11px] text-[#202820]/70">
                            Temp / Conformal
                          </div>
                          <div className="font-mono-data text-sm font-semibold text-[#183B29]">
                            T={TEMPERATURE.toFixed(2)} · ≥{(CONFORMAL_PROB_THRESHOLD * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Adaptive Follow-Up Questions */}
                {recommendation.followUpQuestions.length > 0 && (
                  <div className="mt-5 border-t border-[#D5DEC6] pt-4">
                    <h3 className="text-sm font-semibold text-[#183B29]">
                      Contextual Field Check Questions
                    </h3>
                    <div className="mt-3 space-y-4">
                      {recommendation.followUpQuestions.map((q) => (
                        <div key={q.id}>
                          <div className="text-sm font-medium text-[#202820]">{q.prompt}</div>
                          <div className="text-xs text-[#202820]/70">{q.rationale}</div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {q.options.map((opt) => {
                              const active = followUpAnswers[q.id] === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    setFollowUpAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                                  }
                                  className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                    active
                                      ? 'border-[#183B29] bg-[#183B29] text-[#F7F5EC]'
                                      : 'border-[#D5DEC6] bg-[#F7F5EC] text-[#183B29] hover:bg-[#DDE8C9]/60'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Step 5: Personalized Report & Action Bar */}
              <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-data shrink-0 whitespace-nowrap rounded bg-[#DDE8C9] px-2 py-0.5 text-xs font-semibold text-[#183B29]">
                      Step 5
                    </span>
                    <h3 className="text-lg font-bold text-[#183B29]">
                      Personalized report and safe next actions
                    </h3>
                  </div>

                  {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeaking) {
                          window.speechSynthesis.cancel();
                          setIsSpeaking(false);
                          return;
                        }
                        const speechText = [
                          recommendation.headline,
                          recommendation.interpretation,
                          'Immediate actions:',
                          ...recommendation.immediateActions,
                          ...recommendation.safetyWarnings,
                        ].join('. ');
                        const utterance = new SpeechSynthesisUtterance(speechText);
                        utterance.lang = 'en-IN';
                        utterance.rate = 0.95;
                        utterance.onend = () => setIsSpeaking(false);
                        utterance.onerror = () => setIsSpeaking(false);
                        window.speechSynthesis.cancel();
                        setIsSpeaking(true);
                        window.speechSynthesis.speak(utterance);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-1.5 text-xs font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60 cursor-pointer"
                    >
                      {isSpeaking ? <SpeakerSlash size={15} /> : <SpeakerHigh size={15} />}
                      <span>{isSpeaking ? 'Stop Audio' : 'Listen (English)'}</span>
                    </button>
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#183B29]">Immediate Field Actions</h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#202820]">
                    {recommendation.immediateActions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>

                {recommendation.treatmentOptions.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-[#183B29]">
                      Agronomic & Treatment Options
                    </h4>
                    <div className="mt-2 space-y-2.5">
                      {recommendation.treatmentOptions.map((t, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#183B29]">{t.title}</span>
                            <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#647D42]">
                              {t.sourceRef}
                            </span>
                          </div>
                          <div className="mt-1.5 text-[#202820]">
                            <strong>Active / Method:</strong> {t.activeIngredient}
                          </div>
                          <div className="mt-0.5 text-[#202820]/80">
                            <strong>Dosage & Timing:</strong> {t.dosageNote} · {t.timingNote}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.safetyWarnings.length > 0 && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                    <div className="font-semibold">Safety & Compliance Guardrails</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {recommendation.safetyWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Report Actions Bar */}
                <div className="border-t border-[#D5DEC6] pt-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#647D42]">
                    Report Actions
                  </div>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={savingCloud}
                      onClick={handleSaveReportToCloud}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#183B29] px-4 py-2 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A] disabled:opacity-60 cursor-pointer"
                    >
                      <FloppyDisk size={17} />
                      <span>
                        {savingCloud
                          ? 'Saving...'
                          : savedCloudReportId
                            ? 'Saved to Account'
                            : user
                              ? 'Save Report'
                              : 'Save Report (Sign in)'}
                      </span>
                    </button>

                    <Link
                      to={shopsTargetUrl}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#647D42] px-4 py-2 text-sm font-semibold text-white hover:bg-[#526835]"
                    >
                      <Storefront size={17} />
                      <span>Find Agricultural Suppliers</span>
                    </Link>

                    <Link
                      to={`/experts?district=${encodeURIComponent(district)}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-4 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60"
                    >
                      <PhoneCall size={17} />
                      <span>Consult an Expert ({nearestKvk.district})</span>
                    </Link>

                    <Link
                      to={
                        savedCloudReportId
                          ? `/recovery?reportId=${encodeURIComponent(savedCloudReportId)}`
                          : user
                            ? '/recovery'
                            : '/login'
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D5DEC6] bg-white px-4 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#F7F5EC]"
                    >
                      <Heartbeat size={17} />
                      <span>Track Recovery</span>
                    </Link>
                  </div>

                  {saveNotice && (
                    <p className="mt-2.5 text-xs font-medium text-[#183B29]">{saveNotice}</p>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* Local Browser Guest History */}
          {savedHistory.length > 0 && (
            <section className="rounded-xl border border-[#D5DEC6] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#183B29]">
                  <ClockCounterClockwise size={17} />
                  <span>Recent Browser Screenings (Saved Offline)</span>
                </div>
                <Link to="/shops" className="inline-flex items-center gap-1 text-xs font-semibold text-[#647D42]">
                  <MapPin size={14} />
                  <span>{district}</span>
                </Link>
              </div>
              <div className="mt-3 space-y-2">
                {savedHistory.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#183B29]">
                        {item.recommendation.headline}
                      </span>
                      <span className="ml-2 text-[#202820]/70">
                        {item.context.selectedCrop} · {item.context.district}
                      </span>
                    </div>
                    <span className="font-mono-data text-[#202820]/65">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
