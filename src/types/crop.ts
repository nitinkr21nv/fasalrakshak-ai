export type PlantOrgan = 'leaf' | 'fruit' | 'flower' | 'stem' | 'root' | 'whole_plant';

export type ScreeningStatus =
  | 'success'
  | 'uncertain'
  | 'unknown'
  | 'inconsistent'
  | 'unsupported_crop';

export type GrowthStage = 'seedling' | 'vegetative' | 'flowering_fruiting' | 'pre_harvest';

export type WeatherCondition = 'dry_sunny' | 'humid_rainy' | 'foggy_cold';

export type SymptomSpread = 'isolated' | 'patchy' | 'widespread';

export type SymptomDuration = '1_3_days' | '4_7_days' | 'over_week';

export interface ModelClassInfo {
  index: number;
  id: string;
  crop: string;
  crop_display: string;
  organ: PlantOrgan;
  condition: string;
  condition_display: string;
  is_healthy: boolean;
  display_name: string;
  trained: boolean;
  low_trust_reason?: string;
}

export interface ModelPredictionItem {
  classId: string;
  displayName: string;
  crop: string;
  organ: PlantOrgan;
  condition: string;
  isHealthy: boolean;
  confidence: number;
  lowTrustReason?: string;
}

export interface SingleScreeningResult {
  status: 'success' | 'uncertain' | 'unknown';
  predictedClass: string | null;
  displayName: string | null;
  crop: string | null;
  cropDisplay: string | null;
  organ: PlantOrgan | null;
  condition: string | null;
  conditionDisplay: string | null;
  isHealthy: boolean | null;
  lowTrustReason: string | null;
  confidence: number;
  healthyProbability: number;
  energy: number;
  topPredictions: ModelPredictionItem[];
  possibleConditions95: ModelPredictionItem[];
  cropProbabilities: Record<string, number>;
  organProbabilities: Record<string, number>;
  message: string | null;
  inferenceMs: number;
  modelVersion: string;
}

export interface MultiPhotoProblem {
  conditionKey: string;
  crop: string;
  condition: string;
  displayName: string;
  probability: number;
}

export interface PlantAssessmentResult {
  status: 'success' | 'inconsistent' | 'unknown';
  message: string | null;
  crop: string | null;
  cropDisplay: string | null;
  cropConfidence: number;
  photoAgreement: number;
  plantHealthyProbability: number;
  possibleProblems: MultiPhotoProblem[];
  photosUsed: number;
  photosRejectedAsUnknown: number;
  photos: SingleScreeningResult[];
}

export interface MismatchWarning {
  type: 'crop_mismatch' | 'organ_mismatch' | 'unsupported_crop';
  title: string;
  detail: string;
}

export interface FarmerFieldContext {
  selectedCrop: string;
  selectedOrgan: PlantOrgan;
  district: string;
  growthStage: GrowthStage;
  weather: WeatherCondition;
  spread: SymptomSpread;
  duration: SymptomDuration;
  followUpAnswers: Record<string, string>;
}

export interface ContextualQuestion {
  id: string;
  prompt: string;
  rationale: string;
  options: Array<{ value: string; label: string }>;
}

export interface TreatmentOption {
  category: 'cultural_ipm' | 'biological' | 'chemical_safe';
  title: string;
  activeIngredient: string;
  dosageNote: string;
  timingNote: string;
  sourceRef: string;
}

export interface AssistantRecommendation {
  headline: string;
  interpretation: string;
  confidenceNote: string;
  severityNotice: string;
  urgencyLevel: 'routine' | 'monitor' | 'prompt_action' | 'expert_escalation';
  followUpQuestions: ContextualQuestion[];
  immediateActions: string[];
  treatmentOptions: TreatmentOption[];
  preventiveMeasures: string[];
  safetyWarnings: string[];
  escalation: {
    required: boolean;
    reason: string;
    recommendedCenter: string;
  };
  supplierSearchTerms: string[];
  recoveryPlan: string[];
}

export interface KvkCenter {
  id: string;
  name: string;
  district: string;
  institution: string;
  address: string;
  lat: number;
  lng: number;
  focusCrops: string[];
  helplineNote: string;
}
