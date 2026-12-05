import { openDB } from 'idb';
import type {
  AssistantRecommendation,
  FarmerFieldContext,
  PlantAssessmentResult,
  SingleScreeningResult,
} from '../../types/crop';

const DB_NAME = 'fasalrakshak-local-reports';
const STORE_NAME = 'guest_reports';

export interface LocalGuestReport {
  id: string;
  createdAt: string;
  mode: 'single' | 'whole_plant' | 'advisory_only';
  context: FarmerFieldContext;
  singleResult: SingleScreeningResult | null;
  plantResult: PlantAssessmentResult | null;
  recommendation: AssistantRecommendation;
}

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function saveGuestReport(report: LocalGuestReport): Promise<void> {
  const db = await getDb();
  await db.put(STORE_NAME, report);
}

export async function listGuestReports(): Promise<LocalGuestReport[]> {
  const db = await getDb();
  const all = (await db.getAll(STORE_NAME)) as LocalGuestReport[];
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
