import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle,
  ClockCounterClockwise,
  Info,
  MapPin,
  Plant,
  ShieldWarning,
  SpinnerGap,
  Trash,
  UploadSimple,
  Warning,
} from '@phosphor-icons/react';
import { ALL_CROP_OPTIONS, getCropOption } from '../../data/crops';
import { BIHAR_DISTRICTS, findNearestKvk } from '../../data/biharDistricts';
import { detectSelectionMismatches } from '../../services/ai/calibration';
import { InvalidImageError } from '../../services/ai/preprocess';
import {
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

export function CropDoctorPage() {
  const [mode, setMode] = useState<'single' | 'whole_plant'>('single');
  const [selectedCrop, setSelectedCrop] = useState<string>('rice');
  const [selectedOrgan, setSelectedOrgan] = useState<PlantOrgan>('leaf');
  const [district, setDistrict] = useState<string>('Patna');
  const [growthStage, setGrowthStage] = useState<GrowthStage>('vegetative');
  const [weather, setWeather] = useState<WeatherCondition>('humid_rainy');
  const [spread, setSpread] = useState<SymptomSpread>('patchy');
  const [duration, setDuration] = useState<SymptomDuration>('1_3_days');
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});

  const [images, setImages] = useState<SelectedImageItem[]>([]);
  const [modelProgress, setModelProgress] = useState<ModelLoadProgress | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [singleResult, setSingleResult] = useState<SingleScreeningResult | null>(null);
  const [plantResult, setPlantResult] = useState<PlantAssessmentResult | null>(null);
  const [hasScreened, setHasScreened] = useState<boolean>(false);
  const [savedHistory, setSavedHistory] = useState<LocalGuestReport[]>([]);

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const cropOption = getCropOption(selectedCrop);
  const isAiSupported = cropOption?.aiSupported ?? false;
  const nearestKvk = findNearestKvk(district);

  useEffect(() => {
    listGuestReports()
      .then(setSavedHistory)
      .catch(() => setSavedHistory([]));
  }, []);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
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
    return buildContextualRecommendation({
      context: fieldContext,
      singleResult,
      plantResult,
    });
  }, [hasScreened, isAiSupported, fieldContext, singleResult, plantResult]);

  const mismatchWarnings = useMemo(() => {
    if (!hasScreened && isAiSupported) return [];
    return detectSelectionMismatches(selectedCrop, selectedOrgan, isAiSupported, singleResult);
  }, [hasScreened, isAiSupported, selectedCrop, selectedOrgan, singleResult]);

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
    setSingleResult(null);
    setPlantResult(null);
    setHasScreened(false);
    setFollowUpAnswers({});
  }

  function removeImage(id: string) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }

  async function handleRunScreening() {
    setErrorMsg(null);
    setFollowUpAnswers({});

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
      setErrorMsg('Please upload or capture at least one clear plant photo first.');
      return;
    }

    setIsRunning(true);
    try {
      if (mode === 'single') {
        const res = await screenSinglePhoto(images[0]!.file, setModelProgress);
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
      // Ignore IndexedDB quota errors
    }
  }

  return (
    <div className="space-y-6">
      {/* Compact Header Banner */}
      <section className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#14532D]">
              Crop Doctor — On-Device Plant Health Screening
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Guest screening requires no login. Photos stay strictly on your device using local ONNX
              inference with calibrated uncertainty and verified Bihar agronomic guidance.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#14532D]">
            <Plant size={16} weight="bold" />
            <span>Model: Sarox Plangton 2.0 (FP32)</span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Input Panel */}
        <section className="space-y-5 rounded-2xl border border-[#BBF7D0] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#14532D]">1. Crop & Field Context</h2>
            <div className="inline-flex rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('single');
                  setImages((prev) => prev.slice(0, 1));
                }}
                className={`rounded-md px-2.5 py-1.5 cursor-pointer ${
                  mode === 'single' ? 'bg-[#15803D] text-white' : 'text-[#14532D]'
                }`}
              >
                Single Photo
              </button>
              <button
                type="button"
                onClick={() => setMode('whole_plant')}
                className={`rounded-md px-2.5 py-1.5 cursor-pointer ${
                  mode === 'whole_plant' ? 'bg-[#15803D] text-white' : 'text-[#14532D]'
                }`}
              >
                Whole Plant (up to 6)
              </button>
            </div>
          </div>

          {/* Crop & Organ */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-select" className="block text-xs font-semibold text-[#14532D]">
                Select Crop
              </label>
              <select
                id="crop-select"
                value={selectedCrop}
                onChange={(e) => {
                  setSelectedCrop(e.target.value);
                  setHasScreened(false);
                  setSingleResult(null);
                  setPlantResult(null);
                }}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#15803D] focus:outline-none"
              >
                <optgroup label="Bihar Priority Crops (AI + Guidance)">
                  {ALL_CROP_OPTIONS.filter((c) => c.aiSupported && c.biharPriority).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} — {c.seasonNote}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Bihar Advisory Crops (No AI Image Model)">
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
              <label htmlFor="organ-select" className="block text-xs font-semibold text-[#14532D]">
                Affected Plant Part
              </label>
              <select
                id="organ-select"
                value={selectedOrgan}
                onChange={(e) => setSelectedOrgan(e.target.value as PlantOrgan)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#15803D] focus:outline-none"
              >
                {ORGANS.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* District & Stage */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="district-select" className="block text-xs font-semibold text-[#14532D]">
                Bihar District
              </label>
              <select
                id="district-select"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#15803D] focus:outline-none"
              >
                {BIHAR_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="stage-select" className="block text-xs font-semibold text-[#14532D]">
                Growth Stage
              </label>
              <select
                id="stage-select"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value as GrowthStage)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#15803D] focus:outline-none"
              >
                <option value="seedling">Seedling / Nursery</option>
                <option value="vegetative">Vegetative Growth</option>
                <option value="flowering_fruiting">Flowering / Grain Filling / Fruit Set</option>
                <option value="pre_harvest">Pre-Harvest (Near Maturity)</option>
              </select>
            </div>
          </div>

          {/* Weather, Spread & Duration */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="weather-select" className="block text-xs font-semibold text-[#14532D]">
                Recent Weather
              </label>
              <select
                id="weather-select"
                value={weather}
                onChange={(e) => setWeather(e.target.value as WeatherCondition)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-2 text-xs font-medium text-[#0F172A]"
              >
                <option value="humid_rainy">Humid / Rainy</option>
                <option value="foggy_cold">Foggy / Cold</option>
                <option value="dry_sunny">Dry / Sunny</option>
              </select>
            </div>

            <div>
              <label htmlFor="spread-select" className="block text-xs font-semibold text-[#14532D]">
                Field Spread
              </label>
              <select
                id="spread-select"
                value={spread}
                onChange={(e) => setSpread(e.target.value as SymptomSpread)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-2 text-xs font-medium text-[#0F172A]"
              >
                <option value="isolated">Isolated plants (&lt;10%)</option>
                <option value="patchy">Patchy spots (10–30%)</option>
                <option value="widespread">Widespread (&gt;30%)</option>
              </select>
            </div>

            <div>
              <label htmlFor="duration-select" className="block text-xs font-semibold text-[#14532D]">
                Duration
              </label>
              <select
                id="duration-select"
                value={duration}
                onChange={(e) => setDuration(e.target.value as SymptomDuration)}
                className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-2 text-xs font-medium text-[#0F172A]"
              >
                <option value="1_3_days">1–3 days</option>
                <option value="4_7_days">4–7 days</option>
                <option value="over_week">Over 1 week</option>
              </select>
            </div>
          </div>

          {!isAiSupported ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-semibold">
                Knowledge-Based Advisory Mode ({cropOption?.label})
              </p>
              <p className="mt-1">
                This crop is not included in the 26 trained ONNX classes. Click below to generate
                verified Bihar agronomic guidance and KVK contacts without fabricating visual predictions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#14532D]">
                  2. Capture or Upload Crop Photo{mode === 'whole_plant' ? 's' : ''}
                </span>
                <span className="text-xs text-[#475569]">Max 40 MP · JPG/PNG/WebP</span>
              </div>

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

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#15803D] bg-[#F0FDF4] px-3 py-2.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  <UploadSimple size={18} />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-white px-3 py-2.5 text-sm font-semibold text-[#14532D] hover:bg-[#F0FDF4] cursor-pointer"
                >
                  <Camera size={18} />
                  <span>Camera</span>
                </button>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {images.map((item) => (
                    <div
                      key={item.id}
                      className="relative overflow-hidden rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]"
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
                        className="absolute right-1 top-1 rounded-lg bg-white/90 p-1 text-[#DC2626] shadow hover:bg-white cursor-pointer"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Model Progress */}
          {modelProgress && isRunning && (
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#14532D]">
                <span>
                  {modelProgress.stage === 'checking_cache' && 'Checking local model cache...'}
                  {modelProgress.stage === 'downloading' &&
                    `Downloading ONNX weights (${(modelProgress.loadedBytes / 1_048_576).toFixed(1)} / ${(modelProgress.totalBytes / 1_048_576).toFixed(1)} MB)...`}
                  {modelProgress.stage === 'initializing_runtime' &&
                    (modelProgress.fromCache
                      ? 'Loaded model from browser cache — initializing WASM...'
                      : 'Initializing local ONNX Runtime Web...')}
                  {modelProgress.stage === 'ready' && 'Running local crop inference...'}
                </span>
                <span className="font-mono-data">{modelProgress.percent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#BBF7D0]">
                <div
                  className="h-full bg-[#15803D] transition-all duration-200"
                  style={{ width: `${modelProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900"
            >
              <Warning size={18} className="mt-0.5 shrink-0 text-[#DC2626]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isRunning}
            onClick={handleRunScreening}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#A16207] px-4 py-3 text-base font-semibold text-white hover:bg-[#854D0E] disabled:opacity-60 cursor-pointer"
          >
            {isRunning ? (
              <>
                <SpinnerGap size={20} className="animate-spin" />
                <span>Analyzing on Device...</span>
              </>
            ) : isAiSupported ? (
              <span>Run Local AI Screening</span>
            ) : (
              <span>Get Bihar Agronomic Guidance</span>
            )}
          </button>
        </section>

        {/* Right Screening & Contextual Assistant Output */}
        <section className="space-y-5 lg:col-span-7">
          {!recommendation ? (
            <div className="rounded-2xl border border-[#BBF7D0] bg-white p-8 text-center">
              <Plant size={40} className="mx-auto text-[#15803D]" />
              <h2 className="mt-3 text-lg font-semibold text-[#14532D]">
                Ready for Private Field Screening
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
                Select your crop and Bihar district, upload or capture a close-up photo of the affected
                leaf or fruit, and run calibrated inference directly on your device.
              </p>
              <div className="mt-5 grid gap-3 text-left sm:grid-cols-3">
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                  <div className="font-semibold text-[#14532D]">Calibrated Confidence</div>
                  <div className="mt-1 text-[#475569]">
                    Abstains below 80% certainty and lists a 95% conformal candidate set.
                  </div>
                </div>
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                  <div className="font-semibold text-[#14532D]">Unknown Photo Gate</div>
                  <div className="mt-1 text-[#475569]">
                    Energy scoring rejects soil, people, and non-crop uploads before diagnosis.
                  </div>
                </div>
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                  <div className="font-semibold text-[#14532D]">Safe Bihar Guidance</div>
                  <div className="mt-1 text-[#475569]">
                    IPM-first steps grounded in ICAR & BAU Sabour advisories plus KVK links.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mismatch / Low-Trust Warnings */}
              {mismatchWarnings.map((w) => (
                <div
                  key={w.type}
                  className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950"
                >
                  <ShieldWarning size={20} className="mt-0.5 shrink-0 text-amber-700" />
                  <div>
                    <div className="font-semibold">{w.title}</div>
                    <div className="mt-0.5 text-xs">{w.detail}</div>
                  </div>
                </div>
              ))}

              {/* Main Screening Summary Card */}
              <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      singleResult?.status === 'success' && singleResult.isHealthy
                        ? 'bg-[#DCFCE7] text-[#14532D]'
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
                            ? 'Healthy Match'
                            : 'Possible Condition Detected'
                          : singleResult?.status === 'uncertain'
                            ? 'Uncertain — Abstained (<80%)'
                            : singleResult?.status === 'unknown'
                              ? 'Unknown / Out-of-Distribution Photo'
                              : 'Assessment'}
                    </span>
                  </span>

                  {singleResult && (
                    <span className="font-mono-data text-xs text-[#475569]">
                      {singleResult.inferenceMs} ms · v{singleResult.modelVersion}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-xl font-bold text-[#14532D]">
                  {recommendation.headline}
                </h2>
                <p className="mt-1.5 text-sm text-[#0F172A]">{recommendation.interpretation}</p>

                {singleResult && (
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-2.5">
                      <div className="text-[11px] font-medium text-[#475569]">Calibrated Conf.</div>
                      <div className="font-mono-data text-base font-semibold text-[#14532D]">
                        {(singleResult.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-2.5">
                      <div className="text-[11px] font-medium text-[#475569]">Healthy Prob.</div>
                      <div className="font-mono-data text-base font-semibold text-[#14532D]">
                        {(singleResult.healthyProbability * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-2.5">
                      <div className="text-[11px] font-medium text-[#475569]">Energy Score</div>
                      <div className="font-mono-data text-base font-semibold text-[#14532D]">
                        {singleResult.energy}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-2.5">
                      <div className="text-[11px] font-medium text-[#475569]">95% Conformal Set</div>
                      <div className="font-mono-data text-base font-semibold text-[#14532D]">
                        {singleResult.possibleConditions95.length} class(es)
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#F0FDF4] p-2.5 text-xs text-[#14532D]">
                  <Info size={16} className="mt-0.5 shrink-0" />
                  <span>{recommendation.severityNotice}</span>
                </div>

                {/* Conformal 95% Set Chips */}
                {singleResult && singleResult.possibleConditions95.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-[#475569]">
                      95% Conformal Possible Conditions (p ≥ 27.7%)
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {singleResult.possibleConditions95.map((item) => (
                        <span
                          key={item.classId}
                          className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-xs font-medium text-[#14532D]"
                        >
                          {item.displayName} ({(item.confidence * 100).toFixed(1)}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Whole-plant summary */}
                {plantResult && plantResult.status === 'success' && (
                  <div className="mt-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                    <div className="font-semibold text-[#14532D]">
                      Whole-Plant Assessment ({plantResult.photosUsed} usable photo(s),{' '}
                      {plantResult.photosRejectedAsUnknown} rejected)
                    </div>
                    <div className="mt-1 text-[#0F172A]">
                      Detected crop: <strong>{plantResult.cropDisplay}</strong> (agreement{' '}
                      {(plantResult.photoAgreement * 100).toFixed(1)}%) · Combined healthy
                      probability: {(plantResult.plantHealthyProbability * 100).toFixed(1)}%
                    </div>
                  </div>
                )}
              </div>

              {/* Adaptive Contextual Follow-Up Questions */}
              {recommendation.followUpQuestions.length > 0 && (
                <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
                  <h3 className="text-base font-semibold text-[#14532D]">
                    Contextual Field Check Questions
                  </h3>
                  <div className="mt-3 space-y-4">
                    {recommendation.followUpQuestions.map((q) => (
                      <div key={q.id} className="space-y-1.5">
                        <div className="text-sm font-medium text-[#0F172A]">{q.prompt}</div>
                        <div className="text-xs text-[#475569]">{q.rationale}</div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {q.options.map((opt) => {
                            const selected = followUpAnswers[q.id] === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setFollowUpAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                                }
                                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                  selected
                                    ? 'border-[#15803D] bg-[#15803D] text-white'
                                    : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D] hover:bg-[#DCFCE7]'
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

              {/* Immediate Actions & Safe Treatments */}
              <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-[#14532D]">Recommended Next Actions</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#0F172A]">
                    {recommendation.immediateActions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>

                {recommendation.treatmentOptions.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-[#14532D]">
                      Safe Agronomic & Treatment Options
                    </h4>
                    <div className="mt-2 space-y-2.5">
                      {recommendation.treatmentOptions.map((t, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#14532D]">{t.title}</span>
                            <span className="rounded bg-white px-2 py-0.5 font-medium text-[#475569]">
                              {t.sourceRef}
                            </span>
                          </div>
                          <div className="mt-1 text-[#0F172A]">
                            <strong>Active / Method:</strong> {t.activeIngredient}
                          </div>
                          <div className="mt-0.5 text-[#475569]">
                            <strong>Dosage & Safety:</strong> {t.dosageNote} · {t.timingNote}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recommendation.safetyWarnings.length > 0 && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <div className="font-semibold">Safety & Compliance Guardrails</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {recommendation.safetyWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Expert Escalation & Local Shop Links */}
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                    <div className="font-semibold text-[#14532D]">
                      {recommendation.escalation.required
                        ? 'Expert Verification Recommended'
                        : 'Local KVK Backup'}
                    </div>
                    <p className="mt-1 text-[#0F172A]">{recommendation.escalation.reason}</p>
                    <p className="mt-1 font-medium text-[#15803D]">{nearestKvk.name}</p>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs">
                    <div>
                      <div className="font-semibold text-[#14532D]">
                        Supplier & Recovery Next Steps
                      </div>
                      <p className="mt-1 text-[#475569]">
                        {recommendation.supplierSearchTerms.length > 0
                          ? `Look for: ${recommendation.supplierSearchTerms.join(', ')}`
                          : 'Monitor field recovery every 3 to 7 days.'}
                      </p>
                    </div>
                    <Link
                      to={`/shops?district=${encodeURIComponent(district)}`}
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:underline"
                    >
                      <MapPin size={14} />
                      <span>Find KVK & Shops in {district}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Local IndexedDB Guest History */}
          {savedHistory.length > 0 && (
            <div className="rounded-2xl border border-[#BBF7D0] bg-white p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#14532D]">
                <ClockCounterClockwise size={16} />
                <span>Recent Guest Screenings (Saved Offline in Browser)</span>
              </div>
              <div className="mt-2.5 space-y-2">
                {savedHistory.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#14532D]">
                        {item.recommendation.headline}
                      </span>
                      <span className="ml-2 text-[#475569]">
                        ({item.context.selectedCrop} · {item.context.district})
                      </span>
                    </div>
                    <span className="font-mono-data text-[#475569]">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
