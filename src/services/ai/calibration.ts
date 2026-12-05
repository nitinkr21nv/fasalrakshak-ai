import modelMeta from '../../data/modelMeta.json';
import type {
  MismatchWarning,
  ModelClassInfo,
  ModelPredictionItem,
  MultiPhotoProblem,
  PlantAssessmentResult,
  PlantOrgan,
  SingleScreeningResult,
} from '../../types/crop';

export const MODEL_VERSION = modelMeta.model_version;
export const MODEL_CLASSES = modelMeta.classes as ModelClassInfo[];
export const MODEL_ORGANS = modelMeta.organs as PlantOrgan[];
export const MODEL_CROPS = Array.from(new Set(MODEL_CLASSES.map((c) => c.crop))).sort();

export const TEMPERATURE = modelMeta.calibration.temperature;
export const ENERGY_THRESHOLD = modelMeta.calibration.energy_threshold;
export const ABSTAIN_THRESHOLD = modelMeta.calibration.abstain_threshold;
export const CONFORMAL_PROB_THRESHOLD = modelMeta.calibration.conformal_prob_threshold;
export const TOP_K = modelMeta.top_k;

export const UNKNOWN_MESSAGE =
  'This photo does not look like a crop or plant part the screening model was trained on. Please retake a clear, close photo of the affected leaf, fruit, or stem.';

export const UNCERTAIN_MESSAGE =
  'Confidence is below the calibrated safety threshold (80%). Review the 95% possible conditions below and verify symptoms before taking action.';

export const INCONSISTENT_MESSAGE =
  'These photos appear to show different crops. Please upload photos from a single plant for a combined assessment.';

/**
 * Numerically stable temperature-scaled softmax matching inference.py.
 */
export function softmaxWithTemperature(logits: ArrayLike<number>, temperature = TEMPERATURE): Float64Array {
  const n = logits.length;
  const scaled = new Float64Array(n);
  let maxVal = -Infinity;
  for (let i = 0; i < n; i++) {
    const val = logits[i]! / temperature;
    scaled[i] = val;
    if (val > maxVal) maxVal = val;
  }
  let sum = 0;
  const exps = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const e = Math.exp(scaled[i]! - maxVal);
    exps[i] = e;
    sum += e;
  }
  for (let i = 0; i < n; i++) {
    exps[i] = exps[i]! / sum;
  }
  return exps;
}

/**
 * Energy score matching inference.py:
 * E(z) = -T * (m + log(sum(exp(z/T - m))))
 */
export function computeEnergy(logits: ArrayLike<number>, temperature = TEMPERATURE): number {
  const n = logits.length;
  let maxVal = -Infinity;
  for (let i = 0; i < n; i++) {
    const val = logits[i]! / temperature;
    if (val > maxVal) maxVal = val;
  }
  let sumExp = 0;
  for (let i = 0; i < n; i++) {
    sumExp += Math.exp(logits[i]! / temperature - maxVal);
  }
  return -temperature * (maxVal + Math.log(sumExp));
}

function marginalProbabilities(
  probs: Float64Array,
  key: 'crop' | 'organ',
  keys: readonly string[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of keys) out[k] = 0;
  for (let i = 0; i < MODEL_CLASSES.length; i++) {
    const cls = MODEL_CLASSES[i]!;
    out[cls[key]] = (out[cls[key]] ?? 0) + probs[i]!;
  }
  return out;
}

function toPredictionItem(cls: ModelClassInfo, prob: number): ModelPredictionItem {
  return {
    classId: cls.id,
    displayName: cls.display_name,
    crop: cls.crop,
    organ: cls.organ,
    condition: cls.condition,
    isHealthy: cls.is_healthy,
    confidence: Number(prob.toFixed(4)),
    ...(cls.low_trust_reason ? { lowTrustReason: cls.low_trust_reason } : {}),
  };
}

function sortAndRoundMarginals(
  record: Record<string, number>,
  limit?: number,
): Record<string, number> {
  const entries = Object.entries(record).sort((a, b) => b[1] - a[1]);
  const sliced = typeof limit === 'number' ? entries.slice(0, limit) : entries;
  const out: Record<string, number> = {};
  for (const [k, v] of sliced) {
    out[k] = Number(v.toFixed(4));
  }
  return out;
}

export function formatPrediction(
  logits: ArrayLike<number>,
  inferenceMs = 0,
  abstainThreshold = ABSTAIN_THRESHOLD,
): SingleScreeningResult {
  if (logits.length !== MODEL_CLASSES.length) {
    throw new Error(`Expected ${MODEL_CLASSES.length} logits, received ${logits.length}`);
  }

  const probs = softmaxWithTemperature(logits, TEMPERATURE);
  const energy = computeEnergy(logits, TEMPERATURE);

  const indices = Array.from({ length: MODEL_CLASSES.length }, (_, i) => i);
  indices.sort((a, b) => probs[b]! - probs[a]!);

  const bestIdx = indices[0]!;
  const bestCls = MODEL_CLASSES[bestIdx]!;
  const bestProb = probs[bestIdx]!;

  const topPredictions = indices
    .slice(0, TOP_K)
    .map((idx) => toPredictionItem(MODEL_CLASSES[idx]!, probs[idx]!));

  const possibleConditions95 = indices
    .filter((idx) => probs[idx]! >= CONFORMAL_PROB_THRESHOLD && MODEL_CLASSES[idx]!.trained)
    .slice(0, 10)
    .map((idx) => toPredictionItem(MODEL_CLASSES[idx]!, probs[idx]!));

  const cropProbs = marginalProbabilities(probs, 'crop', MODEL_CROPS);
  const organProbs = marginalProbabilities(probs, 'organ', MODEL_ORGANS);

  let healthyProb = 0;
  for (let i = 0; i < MODEL_CLASSES.length; i++) {
    if (MODEL_CLASSES[i]!.is_healthy) healthyProb += probs[i]!;
  }

  const base = {
    confidence: Number(bestProb.toFixed(4)),
    healthyProbability: Number(healthyProb.toFixed(4)),
    energy: Number(energy.toFixed(3)),
    topPredictions,
    possibleConditions95,
    cropProbabilities: sortAndRoundMarginals(cropProbs, 5),
    organProbabilities: sortAndRoundMarginals(organProbs),
    inferenceMs: Number(inferenceMs.toFixed(1)),
    modelVersion: MODEL_VERSION,
  };

  // Energy-based OOD gate runs strictly BEFORE presenting disease labels
  if (energy > ENERGY_THRESHOLD) {
    return {
      ...base,
      status: 'unknown',
      predictedClass: null,
      displayName: null,
      crop: null,
      cropDisplay: null,
      organ: null,
      condition: null,
      conditionDisplay: null,
      isHealthy: null,
      lowTrustReason: null,
      message: UNKNOWN_MESSAGE,
    };
  }

  if (bestProb < abstainThreshold) {
    return {
      ...base,
      status: 'uncertain',
      predictedClass: null,
      displayName: null,
      crop: null,
      cropDisplay: null,
      organ: null,
      condition: null,
      conditionDisplay: null,
      isHealthy: null,
      lowTrustReason: null,
      message: UNCERTAIN_MESSAGE,
    };
  }

  return {
    ...base,
    status: 'success',
    predictedClass: bestCls.id,
    displayName: bestCls.display_name,
    crop: bestCls.crop,
    cropDisplay: bestCls.crop_display,
    organ: bestCls.organ,
    condition: bestCls.condition,
    conditionDisplay: bestCls.condition_display,
    isHealthy: bestCls.is_healthy,
    lowTrustReason: bestCls.low_trust_reason ?? null,
    message: null,
  };
}

/**
 * Whole-plant multi-photo fusion matching inference.py assess_plant().
 */
export function assessPlantFromLogits(
  photoLogits: Array<{ logits: ArrayLike<number>; inferenceMs: number }>,
): PlantAssessmentResult {
  const photos = photoLogits.map((item) => formatPrediction(item.logits, item.inferenceMs));
  const usableIndices = photos
    .map((res, idx) => (res.status !== 'unknown' ? idx : -1))
    .filter((idx) => idx !== -1);

  if (usableIndices.length === 0) {
    return {
      status: 'unknown',
      message: UNKNOWN_MESSAGE,
      crop: null,
      cropDisplay: null,
      cropConfidence: 0,
      photoAgreement: 0,
      plantHealthyProbability: 0,
      possibleProblems: [],
      photosUsed: 0,
      photosRejectedAsUnknown: photos.length,
      photos,
    };
  }

  const probsList = usableIndices.map((idx) => softmaxWithTemperature(photoLogits[idx]!.logits));
  const logProd = new Float64Array(MODEL_CROPS.length);

  for (const probs of probsList) {
    const cropMarginal = marginalProbabilities(probs, 'crop', MODEL_CROPS);
    for (let cIdx = 0; cIdx < MODEL_CROPS.length; cIdx++) {
      const cropId = MODEL_CROPS[cIdx]!;
      const clamped = Math.min(1, Math.max(1e-12, cropMarginal[cropId] ?? 0));
      logProd[cIdx] = logProd[cIdx]! + Math.log(clamped);
    }
  }

  let agreement = 0;
  let maxLog = -Infinity;
  for (let cIdx = 0; cIdx < MODEL_CROPS.length; cIdx++) {
    const lp = logProd[cIdx]!;
    agreement += Math.exp(lp);
    if (lp > maxLog) maxLog = lp;
  }

  const fused = new Float64Array(MODEL_CROPS.length);
  let fusedSum = 0;
  for (let cIdx = 0; cIdx < MODEL_CROPS.length; cIdx++) {
    const e = Math.exp(logProd[cIdx]! - maxLog);
    fused[cIdx] = e;
    fusedSum += e;
  }
  let bestCropIdx = 0;
  for (let cIdx = 0; cIdx < MODEL_CROPS.length; cIdx++) {
    fused[cIdx] = fused[cIdx]! / fusedSum;
    if (fused[cIdx]! > fused[bestCropIdx]!) bestCropIdx = cIdx;
  }

  const chosenCrop = MODEL_CROPS[bestCropIdx]!;
  const chosenCropDisplay =
    MODEL_CLASSES.find((c) => c.crop === chosenCrop)?.crop_display ?? chosenCrop;

  const present = new Map<string, { crop: string; condition: string; displayName: string; prob: number }>();
  let healthyAll = 1.0;

  for (const probs of probsList) {
    let mass = 0;
    for (let i = 0; i < MODEL_CLASSES.length; i++) {
      if (MODEL_CLASSES[i]!.crop === chosenCrop) mass += probs[i]!;
    }
    if (mass <= 1e-9) continue;

    let photoHealthy = 0;
    for (let i = 0; i < MODEL_CLASSES.length; i++) {
      const cls = MODEL_CLASSES[i]!;
      if (cls.crop !== chosenCrop) continue;
      const condProb = probs[i]! / mass;
      if (cls.is_healthy) {
        photoHealthy += condProb;
      } else {
        const key = `${cls.crop}|${cls.condition}`;
        const prev = present.get(key)?.prob ?? 0;
        const noisyOr = 1 - (1 - prev) * (1 - condProb);
        present.set(key, {
          crop: cls.crop,
          condition: cls.condition,
          displayName: `${cls.crop_display} · ${cls.condition_display}`,
          prob: noisyOr,
        });
      }
    }
    healthyAll *= photoHealthy;
  }

  const possibleProblems: MultiPhotoProblem[] = Array.from(present.entries())
    .map(([conditionKey, v]) => ({
      conditionKey,
      crop: v.crop,
      condition: v.condition,
      displayName: v.displayName,
      probability: Number(v.prob.toFixed(4)),
    }))
    .filter((item) => item.probability >= 0.05)
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 5);

  const inconsistent = agreement < 0.1;

  return {
    status: inconsistent ? 'inconsistent' : 'success',
    message: inconsistent ? INCONSISTENT_MESSAGE : null,
    crop: chosenCrop,
    cropDisplay: chosenCropDisplay,
    cropConfidence: Number(fused[bestCropIdx]!.toFixed(4)),
    photoAgreement: Number(agreement.toFixed(4)),
    plantHealthyProbability: Number(healthyAll.toFixed(4)),
    possibleProblems,
    photosUsed: usableIndices.length,
    photosRejectedAsUnknown: photos.length - usableIndices.length,
    photos,
  };
}

/**
 * Checks whether farmer-selected crop/organ conflicts with calibrated model marginals.
 */
export function detectSelectionMismatches(
  selectedCrop: string,
  selectedOrgan: PlantOrgan,
  aiSupportedCrop: boolean,
  result: SingleScreeningResult | null,
): MismatchWarning[] {
  const warnings: MismatchWarning[] = [];

  if (!aiSupportedCrop) {
    warnings.push({
      type: 'unsupported_crop',
      title: 'Crop outside AI visual training set',
      detail:
        'This Bihar crop is not in the 26 trained model classes. FasalRakshak AI routes directly to knowledge-based agronomic guidance instead of guessing from an image.',
    });
    return warnings;
  }

  if (!result || result.status === 'unknown') {
    return warnings;
  }

  const topCropEntry = Object.entries(result.cropProbabilities)[0];
  if (topCropEntry && topCropEntry[1] >= 0.75 && topCropEntry[0] !== selectedCrop) {
    const detectedDisplay =
      MODEL_CLASSES.find((c) => c.crop === topCropEntry[0])?.crop_display ?? topCropEntry[0];
    warnings.push({
      type: 'crop_mismatch',
      title: 'Selected crop differs from photo',
      detail: `You selected "${selectedCrop}", while the calibrated crop probability favors "${detectedDisplay}" (${Math.round(topCropEntry[1] * 100)}%). Verify the crop selection or upload a clearer photo.`,
    });
  }

  const topOrganEntry = Object.entries(result.organProbabilities)[0];
  if (topOrganEntry && topOrganEntry[1] >= 0.75 && topOrganEntry[0] !== selectedOrgan) {
    warnings.push({
      type: 'organ_mismatch',
      title: 'Selected plant part differs from photo',
      detail: `You selected "${selectedOrgan}", while the photo appears to show "${topOrganEntry[0]}" (${Math.round(topOrganEntry[1] * 100)}%).`,
    });
  }

  return warnings;
}
