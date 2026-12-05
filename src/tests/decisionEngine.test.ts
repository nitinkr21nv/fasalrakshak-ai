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
      context: { ...BASE_CONTEXT, selectedCrop: 'litchi', district: 'Muzaffarpur' },
      singleResult: null,
    });
    expect(rec.headline).toContain('Litchi');
    expect(rec.confidenceNote).toContain('outside the 26 crops');
    expect(rec.escalation.required).toBe(true);
    expect(rec.escalation.recommendedCenter).toContain('KVK Saraiya');
    expect(rec.followUpQuestions.length).toBeGreaterThan(0);
  });

  it('adapts follow-up questions to specific diagnosed diseases', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[15] = 14.0; // rice|leaf|bacterial_leaf_blight
    const blbResult = formatPrediction(logits, 10);

    const blbRec = buildContextualRecommendation({
      context: BASE_CONTEXT,
      singleResult: blbResult,
    });
    expect(blbRec.followUpQuestions.some((q) => q.id === 'ooze_check')).toBe(true);

    const potatoLogits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    potatoLogits[3] = 14.0; // potato|leaf|late_blight
    const potatoResult = formatPrediction(potatoLogits, 10);

    const potatoRec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, selectedCrop: 'potato', weather: 'foggy_cold' },
      singleResult: potatoResult,
    });
    expect(potatoRec.followUpQuestions.some((q) => q.id === 'white_fuzz')).toBe(true);
    expect(potatoRec.immediateActions[0]).toContain('Foggy winter alert');
  });

  it('strips chemical sprays and adds PHI warning at pre_harvest stage', () => {
    const logits = new Float32Array(MODEL_CLASSES.length).fill(-4);
    logits[18] = 14.0; // rice|leaf|blast
    const blastResult = formatPrediction(logits, 10);

    const rec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, growthStage: 'pre_harvest' },
      singleResult: blastResult,
    });
    expect(rec.treatmentOptions.some((t) => t.category === 'chemical_safe')).toBe(false);
    expect(rec.safetyWarnings.some((w) => w.includes('PRE-HARVEST WARNING'))).toBe(true);
    expect(rec.followUpQuestions.some((q) => q.id === 'days_to_harvest')).toBe(true);
  });

  it('escalates unknown and uncertain results cleanly without treatment fabrication', () => {
    const flatLogits = new Float32Array(MODEL_CLASSES.length);
    const unknownRes = formatPrediction(flatLogits, 8);
    const unknownRec = buildContextualRecommendation({
      context: BASE_CONTEXT,
      singleResult: unknownRes,
    });
    expect(unknownRec.treatmentOptions).toHaveLength(0);
    expect(unknownRec.escalation.required).toBe(true);

    const ambigLogits = new Float32Array(MODEL_CLASSES.length).fill(-2);
    ambigLogits[2] = 10.5;
    ambigLogits[3] = 10.1;
    const uncertainRes = formatPrediction(ambigLogits, 8);
    const uncertainRec = buildContextualRecommendation({
      context: { ...BASE_CONTEXT, selectedCrop: 'potato' },
      singleResult: uncertainRes,
    });
    expect(uncertainRec.followUpQuestions.some((q) => q.id === 'conformal_visual_check')).toBe(
      true,
    );
    expect(uncertainRec.treatmentOptions[0]?.title).toContain('Hold Chemical Sprays');
  });
});
