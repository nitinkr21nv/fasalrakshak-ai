import modelMeta from './modelMeta.json';
import type { ModelClassInfo, PlantOrgan } from '../types/crop';

export interface CropOption {
  id: string;
  label: string;
  seasonNote: string;
  aiSupported: boolean;
  biharPriority: boolean;
  supportedOrgans: PlantOrgan[];
}

const CLASSES = modelMeta.classes as ModelClassInfo[];

const PRIORITY_BIHAR_AI_CROPS: Record<string, string> = {
  rice: 'Kharif staple (Dhan)',
  wheat: 'Rabi staple (Gehun)',
  maize: 'Kharif, Rabi & Spring (Makka)',
  potato: 'Rabi cash crop (Aalu)',
  tomato: 'Year-round vegetable',
  mango: 'Orchard fruit (Aam)',
  banana: 'Commercial fruit (Kela)',
  brinjal: 'Vegetable (Baingan)',
  chilli: 'Spice crop (Mirch)',
  sugarcane: 'Annual cash crop (Ganna)',
};

const SECONDARY_AI_CROPS = Array.from(
  new Set(CLASSES.map((c) => c.crop).filter((c) => !(c in PRIORITY_BIHAR_AI_CROPS))),
).sort();

function organsForCrop(cropId: string): PlantOrgan[] {
  const set = new Set<PlantOrgan>();
  for (const cls of CLASSES) {
    if (cls.crop === cropId) set.add(cls.organ);
  }
  return Array.from(set);
}

function formatCropDisplay(cropId: string): string {
  const found = CLASSES.find((c) => c.crop === cropId);
  return found ? found.crop_display : cropId;
}

export const AI_SUPPORTED_CROPS: CropOption[] = [
  ...Object.entries(PRIORITY_BIHAR_AI_CROPS).map(([id, seasonNote]) => ({
    id,
    label: formatCropDisplay(id),
    seasonNote,
    aiSupported: true,
    biharPriority: true,
    supportedOrgans: organsForCrop(id),
  })),
  ...SECONDARY_AI_CROPS.map((id) => ({
    id,
    label: formatCropDisplay(id),
    seasonNote: 'Trained secondary crop',
    aiSupported: true,
    biharPriority: false,
    supportedOrgans: organsForCrop(id),
  })),
];

export const UNSUPPORTED_BIHAR_CROPS: CropOption[] = [
  {
    id: 'litchi',
    label: 'Litchi (Muzaffarpur / North Bihar)',
    seasonNote: 'Advisory-only (outside AI training set)',
    aiSupported: false,
    biharPriority: true,
    supportedOrgans: ['leaf', 'fruit', 'flower', 'stem'],
  },
  {
    id: 'makhana',
    label: 'Makhana (Fox Nut)',
    seasonNote: 'Advisory-only (outside AI training set)',
    aiSupported: false,
    biharPriority: true,
    supportedOrgans: ['leaf', 'whole_plant'],
  },
  {
    id: 'pulses_gram_lentil',
    label: 'Pulses (Gram / Lentil / Arhar)',
    seasonNote: 'Advisory-only (outside AI training set)',
    aiSupported: false,
    biharPriority: true,
    supportedOrgans: ['leaf', 'stem', 'root', 'whole_plant'],
  },
  {
    id: 'mustard',
    label: 'Mustard (Rabi Oilseed)',
    seasonNote: 'Advisory-only (outside AI training set)',
    aiSupported: false,
    biharPriority: true,
    supportedOrgans: ['leaf', 'stem', 'flower'],
  },
];

export const ALL_CROP_OPTIONS: CropOption[] = [...AI_SUPPORTED_CROPS, ...UNSUPPORTED_BIHAR_CROPS];

export function getCropOption(cropId: string): CropOption | undefined {
  return ALL_CROP_OPTIONS.find((c) => c.id === cropId);
}
