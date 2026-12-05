import { findNearestKvk } from '../../data/biharDistricts';
import { getCropOption } from '../../data/crops';
import {
  BIHAR_AGRONOMY_REGISTRY,
  UNSUPPORTED_CROP_GUIDANCE,
  type AgronomicEntry,
} from '../../data/agronomy/biharGuidance';
import type {
  AssistantRecommendation,
  ContextualQuestion,
  FarmerFieldContext,
  PlantAssessmentResult,
  SingleScreeningResult,
} from '../../types/crop';

function genericSupportedFallback(
  crop: string,
  conditionDisplay: string,
  isHealthy: boolean,
): AgronomicEntry {
  if (isHealthy) {
    return {
      key: `${crop}|healthy`,
      crop,
      conditionLabel: `${crop} — Appears Healthy`,
      pathogenType: 'healthy',
      summary: `The sampled ${crop} photo matches healthy reference characteristics with calibrated confidence.`,
      immediateActions: [
        'Continue routine weekly scouting across field borders and shaded inner rows.',
        'Maintain balanced irrigation and avoid excess nitrogen top-dressing.',
      ],
      treatments: [
        {
          category: 'cultural_ipm',
          title: 'Preventive Field Hygiene',
          activeIngredient: 'No chemical spray required',
          dosageNote: 'Do not apply preventive fungicides or insecticides unnecessarily.',
          timingNote: 'Routine monitoring every 5 to 7 days.',
          sourceRef: 'ICAR Integrated Pest Management Principles',
        },
      ],
      preventiveMeasures: [
        'Keep bunds clear of alternate weed hosts and monitor local weather shifts (fog or heavy rain).',
      ],
      safetyWarnings: ['Save money and protect beneficial insects by skipping unverified sprays on healthy crops.'],
      supplierKeywords: ['Soil testing', 'Certified seed'],
      followUpQuestions: [],
    };
  }

  return {
    key: `${crop}|${conditionDisplay}`,
    crop,
    conditionLabel: conditionDisplay,
    pathogenType: 'advisory',
    summary: `Visual screening suggests ${conditionDisplay}. Because crop-specific Bihar dosage rules vary by product formulation, verify active ingredients with your local KVK before spraying.`,
    immediateActions: [
      'Inspect 10 to 15 neighbouring plants to confirm whether symptoms are isolated or spreading.',
      'Remove and safely dispose of severely damaged lower leaves away from irrigation channels.',
      'Avoid overhead irrigation or excess nitrogen until symptoms stabilize.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Sanitation & Moisture Control',
        activeIngredient: 'Affected leaf removal + airflow / drainage management',
        dosageNote: 'Zero-chemical first step to slow spore or pest spread.',
        timingNote: 'Immediate.',
        sourceRef: 'ICAR IPM Standard Practice',
      },
    ],
    preventiveMeasures: [
      'Use certified disease-free seed/planting material and rotate crops across seasons.',
    ],
    safetyWarnings: [
      'Do not buy unlabelled pesticide mixtures; confirm exact active ingredient and Pre-Harvest Interval with a KVK or licensed dealer.',
    ],
    supplierKeywords: [crop, conditionDisplay],
    followUpQuestions: [],
  };
}

function buildContextQuestions(
  context: FarmerFieldContext,
  singleResult: SingleScreeningResult | null,
  baseQuestions: ContextualQuestion[],
): ContextualQuestion[] {
  const questions: ContextualQuestion[] = [...baseQuestions];

  if (singleResult?.status === 'unknown') {
    questions.push({
      id: 'retake_lighting',
      prompt: 'Was the photo taken in strong backlight, shadow, or showing mostly soil/background?',
      rationale: 'The energy gate rejected the photo as out-of-distribution; closer framing helps.',
      options: [
        { value: 'far_or_blurry', label: 'Yes, taken from far away or blurry' },
        { value: 'clear_closeup', label: 'No, it is a clear close-up of a crop part' },
      ],
    });
  } else if (singleResult?.status === 'uncertain') {
    const altNames = singleResult.possibleConditions95
      .slice(0, 3)
      .map((c) => c.displayName)
      .join(' vs ');
    questions.push({
      id: 'conformal_visual_check',
      prompt: `Confidence is below 80%. Which visual clue best matches your field (${altNames || 'candidate set'})?`,
      rationale: 'Field context narrows the 95% conformal prediction set safely.',
      options: [
        { value: 'water_soaked_wet', label: 'Wet, water-soaked or rotting patches' },
        { value: 'dry_rings_spots', label: 'Dry brown spots or target rings' },
        { value: 'powder_or_insects', label: 'White powder, rust dust, or visible insects' },
      ],
    });
  }

  if (context.growthStage === 'pre_harvest') {
    questions.push({
      id: 'days_to_harvest',
      prompt: 'How many days remain until harvest?',
      rationale: 'Pre-harvest timing determines whether chemical sprays are legally and safely off-limits.',
      options: [
        { value: 'under_7_days', label: 'Less than 7 days to harvest' },
        { value: '7_to_21_days', label: '7 to 21 days to harvest' },
      ],
    });
  }

  return questions;
}

export function buildContextualRecommendation(params: {
  context: FarmerFieldContext;
  singleResult: SingleScreeningResult | null;
  plantResult?: PlantAssessmentResult | null;
}): AssistantRecommendation {
  const { context, singleResult, plantResult } = params;
  const cropOption = getCropOption(context.selectedCrop);
  const nearestKvk = findNearestKvk(context.district);

  // 1. Unsupported Bihar crop branch (never fabricate AI disease labels)
  if (cropOption && !cropOption.aiSupported) {
    const entry =
      UNSUPPORTED_CROP_GUIDANCE[cropOption.id] ??
      genericSupportedFallback(cropOption.label, 'Crop Health Advisory', false);

    return {
      headline: entry.conditionLabel,
      interpretation: entry.summary,
      confidenceNote:
        'Knowledge-based guidance mode: this crop is outside the 26 crops trained in Sarox Plangton 2.0.',
      severityNotice:
        'Field spread is based on your reported observation, not visual model confidence.',
      urgencyLevel: context.spread === 'widespread' ? 'expert_escalation' : 'prompt_action',
      followUpQuestions: buildContextQuestions(context, null, entry.followUpQuestions),
      immediateActions: entry.immediateActions,
      treatmentOptions: entry.treatments,
      preventiveMeasures: entry.preventiveMeasures,
      safetyWarnings: entry.safetyWarnings,
      escalation: {
        required: true,
        reason: `Because ${cropOption.label} is outside the on-device vision model, confirm visual samples with ${nearestKvk.name}.`,
        recommendedCenter: `${nearestKvk.name} (${nearestKvk.address})`,
      },
      supplierSearchTerms: entry.supplierKeywords,
      recoveryPlan: [
        'Record baseline symptom spread today.',
        'Re-check affected plants in 3 to 5 days after implementing sanitation/IPM steps.',
      ],
    };
  }

  // 2. Whole-plant inconsistent or unknown branch
  if (plantResult && plantResult.status === 'inconsistent') {
    return {
      headline: 'Photos Appear From Different Crops',
      interpretation:
        plantResult.message ||
        'The uploaded plant parts did not agree on a single crop species.',
      confidenceNote: `Photo crop agreement score: ${(plantResult.photoAgreement * 100).toFixed(1)}% (threshold 10%).`,
      severityNotice: 'No disease diagnosis is issued until photos come from one plant.',
      urgencyLevel: 'monitor',
      followUpQuestions: [],
      immediateActions: [
        'Retake 2 to 3 photos from the same single plant (e.g., upper leaf, lower leaf, stem).',
      ],
      treatmentOptions: [],
      preventiveMeasures: [],
      safetyWarnings: ['Never treat a crop based on mixed or ambiguous photo uploads.'],
      escalation: {
        required: false,
        reason: 'Retake clear single-plant photos first.',
        recommendedCenter: `${nearestKvk.name} (${nearestKvk.address})`,
      },
      supplierSearchTerms: [],
      recoveryPlan: ['Retake matched plant photos and re-run screening.'],
    };
  }

  // 3. Energy OOD / Unknown image branch
  if (!singleResult || singleResult.status === 'unknown') {
    return {
      headline: 'Photo Not Recognized as a Trained Plant Part',
      interpretation:
        singleResult?.message ||
        'The unknown-photo energy gate rejected this image because it does not match trained leaf, fruit, stem, or flower patterns.',
      confidenceNote: singleResult
        ? `Energy score ${singleResult.energy} exceeded the OOD cutoff (-9.725).`
        : 'Awaiting a valid crop photo.',
      severityNotice: 'Confidence or energy rejection never implies the field is healthy or safe.',
      urgencyLevel: 'monitor',
      followUpQuestions: buildContextQuestions(context, singleResult, []),
      immediateActions: [
        'Place a single affected leaf or fruit against a plain background in bright indirect daylight.',
        'Fill 60–80% of the frame with the symptomatic area and keep the camera steady.',
      ],
      treatmentOptions: [],
      preventiveMeasures: [],
      safetyWarnings: ['Do not purchase or apply pesticides without confirming the crop condition.'],
      escalation: {
        required: true,
        reason: `If repeated clear photos still return Unknown, take a fresh sample to ${nearestKvk.name}.`,
        recommendedCenter: `${nearestKvk.name} (${nearestKvk.address})`,
      },
      supplierSearchTerms: [],
      recoveryPlan: ['Retake photo closer to symptoms and re-screen.'],
    };
  }

  // 4. Uncertain (< 80% calibrated probability) branch
  if (singleResult.status === 'uncertain') {
    const topAlt = singleResult.possibleConditions95[0] ?? singleResult.topPredictions[0];
    const conformalLabels = singleResult.possibleConditions95.map((c) => c.displayName);

    return {
      headline: 'Uncertain Visual Match — Verify Before Treating',
      interpretation: `Calibrated top confidence (${(singleResult.confidence * 100).toFixed(1)}%) is below the 80% safety abstention threshold. Possible 95% conformal conditions: ${
        conformalLabels.length > 0 ? conformalLabels.join(', ') : topAlt?.displayName || 'Mixed stress'
      }.`,
      confidenceNote: `Abstention protects against false sprays; conformal set contains ${singleResult.possibleConditions95.length} candidate(s).`,
      severityNotice:
        'Classification confidence measures visual ambiguity, NOT how severe the disease is in your field.',
      urgencyLevel: context.spread === 'widespread' ? 'expert_escalation' : 'monitor',
      followUpQuestions: buildContextQuestions(context, singleResult, []),
      immediateActions: [
        'Answer the field check questions below and retake a sharper close-up of a single lesion.',
        'Apply safe cultural hygiene first: remove badly damaged leaves and check field drainage.',
      ],
      treatmentOptions: [
        {
          category: 'cultural_ipm',
          title: 'Hold Chemical Sprays Until Verified',
          activeIngredient: 'Field sanitation + diagnostic confirmation',
          dosageNote: 'Do not apply targeted fungicides/bactericides while visual certainty is below 80%.',
          timingNote: 'Verify with KVK or re-screen a clearer photo today.',
          sourceRef: 'FasalRakshak Calibrated Abstention Guardrail',
        },
      ],
      preventiveMeasures: [
        'Avoid nitrogen excess and inspect nearby rows for symptom progression.',
      ],
      safetyWarnings: [
        'Spraying the wrong chemical wastes money and can worsen fungal or bacterial outbreaks.',
      ],
      escalation: {
        required: true,
        reason: `Calibrated confidence is below 80%; share this screening and conformal list with ${nearestKvk.name}.`,
        recommendedCenter: `${nearestKvk.name} (${nearestKvk.address})`,
      },
      supplierSearchTerms: [],
      recoveryPlan: [
        'Take a clearer close-up photo in 24 hours.',
        'Log whether spots are expanding before buying inputs.',
      ],
    };
  }

  // 5. Confident ("success") branch
  const predictedId = singleResult.predictedClass!;
  const isHealthy = Boolean(singleResult.isHealthy);
  const entry =
    BIHAR_AGRONOMY_REGISTRY[predictedId] ??
    genericSupportedFallback(
      singleResult.cropDisplay || context.selectedCrop,
      singleResult.conditionDisplay || singleResult.displayName || 'Detected condition',
      isHealthy,
    );

  const immediateActions = [...entry.immediateActions];
  const safetyWarnings = [...entry.safetyWarnings];
  let urgencyLevel: AssistantRecommendation['urgencyLevel'] = isHealthy
    ? 'routine'
    : context.spread === 'widespread'
      ? 'prompt_action'
      : 'monitor';

  // Contextual weather modifiers (Bihar Kharif humidity & Rabi winter fog)
  if (!isHealthy && context.weather === 'foggy_cold' && singleResult.crop === 'potato') {
    immediateActions.unshift(
      'Foggy winter alert: Potato blight spreads rapidly under cold fog. Inspect neighbouring rows daily and halt overhead watering.',
    );
    urgencyLevel = 'prompt_action';
  } else if (!isHealthy && context.weather === 'humid_rainy') {
    immediateActions.push(
      'Rainy/humid alert: Wait for dry leaf surfaces and a 4-hour rain-free window before any foliar spray.',
    );
  }

  // Pre-harvest safety guardrail
  if (context.growthStage === 'pre_harvest') {
    safetyWarnings.unshift(
      'PRE-HARVEST WARNING: Your crop is near harvest. Do NOT spray synthetic pesticides unless the product Pre-Harvest Interval (PHI) strictly fits your harvest date.',
    );
  }

  // Low-trust class or viral/wilt escalation
  const hasLowTrust = Boolean(singleResult.lowTrustReason);
  const escalateRequired =
    hasLowTrust ||
    Boolean(entry.isHighRiskOrViral) ||
    context.spread === 'widespread' ||
    (context.duration === 'over_week' && !isHealthy);

  if (hasLowTrust) {
    safetyWarnings.unshift(
      `MODEL DATA LIMITATION: "${singleResult.displayName}" has weak training data (${singleResult.lowTrustReason}). Treat this result only as a visual hint and verify at your KVK.`,
    );
    urgencyLevel = 'expert_escalation';
  } else if (entry.isHighRiskOrViral) {
    urgencyLevel = 'expert_escalation';
  }

  // Contextual follow-up adjustments
  if (context.followUpAnswers['neck_check'] === 'neck_yes') {
    urgencyLevel = 'expert_escalation';
    immediateActions.unshift(
      'Panicle neck darkening reported: prioritize immediate field check with KVK/dealer to prevent chaffy panicles.',
    );
  }

  return {
    headline: entry.conditionLabel,
    interpretation: entry.summary,
    confidenceNote: `Calibrated probability ${(singleResult.confidence * 100).toFixed(1)}% (95% conformal set size: ${singleResult.possibleConditions95.length}).`,
    severityNotice:
      'Note: Model confidence shows visual match certainty, NOT field severity. Severity depends on your reported spread and plant stage.',
    urgencyLevel,
    followUpQuestions: buildContextQuestions(context, singleResult, entry.followUpQuestions),
    immediateActions,
    treatmentOptions:
      context.growthStage === 'pre_harvest'
        ? entry.treatments.filter((t) => t.category !== 'chemical_safe')
        : entry.treatments,
    preventiveMeasures: entry.preventiveMeasures,
    safetyWarnings,
    escalation: {
      required: escalateRequired,
      reason: hasLowTrust
        ? `Low-trust training class (${singleResult.lowTrustReason}) requires expert verification at ${nearestKvk.name}.`
        : escalateRequired
          ? `Widespread/persistent or soil/viral risk detected; consult ${nearestKvk.name} before major input spend.`
          : `Optional expert backup available at ${nearestKvk.name}.`,
      recommendedCenter: `${nearestKvk.name} (${nearestKvk.address})`,
    },
    supplierSearchTerms: isHealthy ? [] : entry.supplierKeywords,
    recoveryPlan: isHealthy
      ? ['Re-check crop health in 7 days or after major weather shifts.']
      : [
          'Day 1: Apply sanitation / IPM actions and record baseline spread.',
          'Day 3–4: Inspect new upper leaves for fresh lesions (compare against today).',
          'Day 7: Run a follow-up FasalRakshak scan to track healthy probability recovery.',
        ],
  };
}
