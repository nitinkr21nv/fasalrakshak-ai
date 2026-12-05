import { describe, expect, it } from 'vitest';
import { buildContextualRecommendation } from '../features/assistant/decisionEngine';
import { formatPrediction, MODEL_CLASSES } from '../services/ai/calibration';
import type { FarmerFieldContext } from '../types/crop';

const BASE_CONTEXT: FarmerFieldContext = {
  selectedCrop: 'rice',
  selectedOrgan: 'leaf',
  district: 'Bhagalpur',
  growthStage: 'vegetative',
  weather: 'humid_rainy',
  spread: 'patchy',
  duration: '1_3_days',
  followUpAnswers: {},
};

describe('Contextual agronomic decision engine', () => {
  it('routes unsupported Bihar crops to verified knowledge guidance without AI fabrication', () => {
    const rec = buildContextualRecommendation({
      context: {
        ...BASE_CONTEXT,
        selectedCrop: 'litchi',
        district: 'Muzaffarpur',
        followUpAnswers: { litchi_symptom: 'velvet_leaves' },
      },
      singleResult: null,
    });
    expect(rec.headline).toContain('Litchi');
    expect(rec.confidenceNote).toContain('outside the 26 crops');
    expect(rec.escalation.required).toBe(true);
    expect(rec.escalation.recommendedCenter).toContain('KVK Saraiya');
    expect(rec.immediateActions[0]).toContain('Litchi Erinose Mite');
  });

  it('adapts follow-up questions and recommendations to diagnosed disease answers', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[15] = 14.0; // rice|leaf|bacterial_leaf_blight
    const blbResult = formatPrediction(logits, 10);

    const noOozeRec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, followUpAnswers: { ooze_check: 'no_ooze', urea_recent: 'yes_urea' } },
      singleResult: blbResult,
    });
    expect(noOozeRec.immediateActions[0]).toContain('No bacterial ooze observed');
    expect(noOozeRec.treatmentOptions.some((t) => t.category === 'chemical_safe')).toBe(false);
    expect(noOozeRec.safetyWarnings[0]).toContain('pause all nitrogen top-dressing');

    const potatoLogits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    potatoLogits[3] = 14.0; // potato|leaf|late_blight
    const potatoResult = formatPrediction(potatoLogits, 10);

    const potatoRec = buildContextualRecommendation({
      context: {
        ...BASE_CONTEXT,
        selectedCrop: 'potato',
        weather: 'foggy_cold',
        followUpAnswers: { white_fuzz: 'yes_white' },
      },
      singleResult: potatoResult,
    });
    expect(potatoRec.urgencyLevel).toBe('expert_escalation');
    expect(potatoRec.immediateActions[0]).toContain('White underside sporulation');
  });

  it('strips chemical sprays and adds PHI warning at pre_harvest stage', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[18] = 14.0; // rice|leaf|blast
    const blastResult = formatPrediction(logits, 10);

    const rec = buildContextualRecommendation({
      context: {
        ...BASE_CONTEXT,
        growthStage: 'pre_harvest',
        followUpAnswers: { days_to_harvest: 'under_7_days' },
      },
      singleResult: blastResult,
    });
    expect(rec.treatmentOptions.some((t) => t.category === 'chemical_safe')).toBe(false);
    expect(rec.safetyWarnings.some((w) => w.includes('PRE-HARVEST WARNING'))).toBe(true);
    expect(rec.safetyWarnings.some((w) => w.includes('HARVEST WITHIN 7 DAYS'))).toBe(true);
  });

  it('escalates persistent (>1 week) diseased fields and adapts uncertain/unknown answers', () => {
    const riceHealthy = new Float32Array(MODEL_CLASSES.length).fill(-4);
    riceHealthy[24] = 14.0; // rice|leaf|healthy
    const healthyRes = formatPrediction(riceHealthy, 8);
    const healthyRec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, duration: 'over_week' },
      singleResult: healthyRes,
    });
    expect(healthyRec.escalation.required).toBe(false);
    expect(healthyRec.urgencyLevel).toBe('routine');

    const flatLogits = new Float32Array(MODEL_CLASSES.length);
    const unknownRes = formatPrediction(flatLogits, 8);
    const unknownRec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, followUpAnswers: { retake_lighting: 'clear_closeup' } },
      singleResult: unknownRes,
    });
    expect(unknownRec.treatmentOptions).toHaveLength(0);
    expect(unknownRec.escalation.required).toBe(true);
    expect(unknownRec.urgencyLevel).toBe('expert_escalation');

    const ambigLogits = new Float32Array(MODEL_CLASSES.length).fill(-2);
    ambigLogits[2] = 10.5;
    ambigLogits[3] = 10.1;
    const uncertainRes = formatPrediction(ambigLogits, 8);
    const uncertainRec = buildContextualRecommendation({
      context: {
        ...BASE_CONTEXT,
        selectedCrop: 'potato',
        followUpAnswers: { conformal_visual_check: 'water_soaked_wet' },
      },
      singleResult: uncertainRes,
    });
    expect(uncertainRec.urgencyLevel).toBe('expert_escalation');
    expect(uncertainRec.immediateActions[0]).toContain('Water-soaked symptoms');
  });
});
