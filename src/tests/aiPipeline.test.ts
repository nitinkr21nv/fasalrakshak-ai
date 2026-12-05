import { describe, expect, it } from 'vitest';
import {
  ABSTAIN_THRESHOLD,
  assessPlantFromLogits,
  computeEnergy,
  CONFORMAL_PROB_THRESHOLD,
  detectSelectionMismatches,
  ENERGY_THRESHOLD,
  formatPrediction,
  MODEL_CLASSES,
  softmaxWithTemperature,
  TEMPERATURE,
} from '../services/ai/calibration';
import {
  centerCropAndNormalizeNCHW,
  compositeWhiteAndResizeBilinear,
  computeShorterSideResize,
  IMAGENET_MEAN,
  IMAGENET_STD,
  InvalidImageError,
  validateImageDimensions,
  validateImageFile,
} from '../services/ai/preprocess';

describe('AI preprocessing', () => {
  it('validates dimensions, pixel cap, and aspect ratio guards', () => {
    expect(() => validateImageDimensions(0, 100)).toThrow(InvalidImageError);
    expect(() => validateImageDimensions(10000, 5000)).toThrow(InvalidImageError); // > 40 MP
    expect(() => validateImageDimensions(2100, 100)).toThrow(InvalidImageError); // 21:1 > 20:1
    expect(() => validateImageDimensions(1024, 768)).not.toThrow();
  });

  it('validates image file type and empty files', () => {
    expect(() =>
      validateImageFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }),
    ).toThrow(InvalidImageError);
    expect(() =>
      validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }),
    ).toThrow(InvalidImageError);
    expect(() =>
      validateImageFile({ name: 'leaf.jpg', type: 'image/jpeg', size: 10240 }),
    ).not.toThrow();
  });

  it('resizes shorter side to 256 preserving aspect ratio', () => {
    expect(computeShorterSideResize(400, 300)).toEqual({ width: 341, height: 256 });
    expect(computeShorterSideResize(300, 600)).toEqual({ width: 256, height: 512 });
  });

  it('composites transparent pixels over white and normalizes NCHW tensor', () => {
    // 256x256 fully transparent RGBA -> must composite to white (255,255,255) -> (1 - mean)/std
    const w = 256;
    const h = 256;
    const rgba = new Uint8ClampedArray(w * h * 4);
    rgba.fill(0); // alpha = 0 -> transparent

    const rgb = compositeWhiteAndResizeBilinear(rgba, w, h, w, h);
    expect(rgb[0]).toBe(255);
    expect(rgb[1]).toBe(255);
    expect(rgb[2]).toBe(255);

    const tensor = centerCropAndNormalizeNCHW(rgb, w, h, 224);
    expect(tensor.length).toBe(3 * 224 * 224);
    expect(tensor[0]).toBeCloseTo((1 - IMAGENET_MEAN[0]) / IMAGENET_STD[0], 4);
    expect(tensor[224 * 224]).toBeCloseTo((1 - IMAGENET_MEAN[1]) / IMAGENET_STD[1], 4);
    expect(tensor[2 * 224 * 224]).toBeCloseTo((1 - IMAGENET_MEAN[2]) / IMAGENET_STD[2], 4);
  });
});

describe('Calibration, energy OOD gate, abstention, and conformal prediction', () => {
  it('computes stable temperature-scaled softmax summing to 1', () => {
    const logits = new Float32Array(MODEL_CLASSES.length);
    logits[18] = 15.0; // rice|leaf|blast
    const probs = softmaxWithTemperature(logits, TEMPERATURE);
    let sum = 0;
    for (let i = 0; i < probs.length; i++) sum += probs[i]!;
    expect(sum).toBeCloseTo(1, 6);
    expect(probs[18]!).toBeGreaterThan(0.95);
  });

  it('triggers energy unknown gate before returning any disease class', () => {
    // Flat near-zero logits -> high energy (around -6.9 > -9.725 threshold) -> unknown
    const flatLogits = new Float32Array(MODEL_CLASSES.length);
    const energy = computeEnergy(flatLogits, TEMPERATURE);
    expect(energy).toBeGreaterThan(ENERGY_THRESHOLD);

    const result = formatPrediction(flatLogits, 12.5);
    expect(result.status).toBe('unknown');
    expect(result.predictedClass).toBeNull();
    expect(result.message).toBeTruthy();
  });

  it('abstains when energy passes but calibrated confidence is below 0.80', () => {
    // Two strong competing classes so energy is well below -9.725, but max prob < 0.80
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-2);
    logits[2] = 10.5; // potato|leaf|early_blight
    logits[3] = 10.1; // potato|leaf|late_blight

    const result = formatPrediction(logits, 15.0);
    expect(result.energy).toBeLessThanOrEqual(ENERGY_THRESHOLD);
    expect(result.confidence).toBeLessThan(ABSTAIN_THRESHOLD);
    expect(result.status).toBe('uncertain');
    expect(result.predictedClass).toBeNull();
    expect(result.possibleConditions95.length).toBeGreaterThanOrEqual(2);
    expect(result.possibleConditions95.every((c) => c.confidence >= CONFORMAL_PROB_THRESHOLD)).toBe(
      true,
    );
  });

  it('returns confident prediction with low-trust flag when applicable', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[88] = 14.0; // banana|leaf|yellow_sigatoka (flagged low_trust_reason)
    const result = formatPrediction(logits, 10.0);
    expect(result.status).toBe('success');
    expect(result.predictedClass).toBe('banana|leaf|yellow_sigatoka');
    expect(result.lowTrustReason).toContain('17 training photos');
  });

  it('detects crop and organ mismatches without altering raw output', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[18] = 14.0; // rice|leaf|blast
    const res = formatPrediction(logits, 10.0);
    const warnings = detectSelectionMismatches('wheat', 'fruit', true, res);
    expect(warnings.some((w) => w.type === 'crop_mismatch')).toBe(true);
    expect(warnings.some((w) => w.type === 'organ_mismatch')).toBe(true);
  });

  it('flags inconsistent multi-photo whole-plant input across different crops', () => {
    const riceLogits = new Float32Array(MODEL_CLASSES.length).fill(-5);
    riceLogits[18] = 15.0; // rice|leaf|blast
    const mangoLogits = new Float32Array(MODEL_CLASSES.length).fill(-5);
    mangoLogits[97] = 15.0; // mango|leaf|healthy

    const assessed = assessPlantFromLogits([
      { logits: riceLogits, inferenceMs: 10 },
      { logits: mangoLogits, inferenceMs: 10 },
    ]);
    expect(assessed.status).toBe('inconsistent');
    expect(assessed.photoAgreement).toBeLessThan(0.1);
  });
});
