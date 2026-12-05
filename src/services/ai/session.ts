import type * as OrtTypes from 'onnxruntime-web';
import { openDB } from 'idb';
import {
  assessPlantFromLogits,
  formatPrediction,
  MODEL_VERSION,
} from './calibration';
import { preprocessBrowserImage } from './preprocess';
import type { PlantAssessmentResult, SingleScreeningResult } from '../../types/crop';

const MODEL_REVISION =
  import.meta.env.VITE_HF_MODEL_REVISION || 'de3c41680441e3a4ba2be7398a338a87fc976e16';
const LOCAL_MODEL_URL = '/models/model.onnx';
const FALLBACK_MODEL_URL = `https://huggingface.co/sarang-sketch/sarox-agriDetect/resolve/${MODEL_REVISION}/model.onnx`;
const EXPECTED_MODEL_BYTES = 19_540_893;
const MODEL_DB_NAME = 'fasalrakshak-ai-model-db';
const MODEL_STORE = 'weights';
const MODEL_KEY = `sarox-plangton-${MODEL_VERSION}-${MODEL_REVISION.slice(0, 8)}`;

export interface ModelLoadProgress {
  stage: 'checking_cache' | 'downloading' | 'initializing_runtime' | 'ready';
  loadedBytes: number;
  totalBytes: number;
  percent: number;
  fromCache: boolean;
}

let cachedSessionPromise: Promise<{ ort: typeof OrtTypes; session: OrtTypes.InferenceSession }> | null =
  null;

export async function isModelCachedLocally(): Promise<boolean> {
  const cached = await getCachedModelBytes();
  return cached !== null;
}

async function getCachedModelBytes(): Promise<ArrayBuffer | null> {
  try {
    const db = await openDB(MODEL_DB_NAME, 1, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(MODEL_STORE)) {
          database.createObjectStore(MODEL_STORE);
        }
      },
    });
    const stored = await db.get(MODEL_STORE, MODEL_KEY);
    if (stored instanceof ArrayBuffer && stored.byteLength === EXPECTED_MODEL_BYTES) {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveModelBytesToCache(buffer: ArrayBuffer): Promise<void> {
  try {
    if (buffer.byteLength !== EXPECTED_MODEL_BYTES) return;
    const db = await openDB(MODEL_DB_NAME, 1, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(MODEL_STORE)) {
          database.createObjectStore(MODEL_STORE);
        }
      },
    });
    await db.put(MODEL_STORE, buffer, MODEL_KEY);
  } catch {
    // Non-fatal: private browsing or quota limits still allow in-memory inference
  }
}

async function fetchWithProgress(
  url: string,
  onProgress?: (p: ModelLoadProgress) => void,
): Promise<ArrayBuffer> {
  const response = await fetch(url, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching model from ${url}`);
  }
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    throw new Error(`Unexpected HTML response when fetching model from ${url}`);
  }

  const headerLen = Number(response.headers.get('content-length') || 0);
  const totalBytes = headerLen > 0 ? headerLen : EXPECTED_MODEL_BYTES;

  if (!response.body) {
    const buf = await response.arrayBuffer();
    onProgress?.({
      stage: 'downloading',
      loadedBytes: buf.byteLength,
      totalBytes: buf.byteLength,
      percent: 100,
      fromCache: false,
    });
    return buf;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loadedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loadedBytes += value.byteLength;
      onProgress?.({
        stage: 'downloading',
        loadedBytes,
        totalBytes,
        percent: Math.min(99, Math.round((loadedBytes / totalBytes) * 100)),
        fromCache: false,
      });
    }
  }

  const merged = new Uint8Array(loadedBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}

async function loadModelBuffer(onProgress?: (p: ModelLoadProgress) => void): Promise<ArrayBuffer> {
  onProgress?.({
    stage: 'checking_cache',
    loadedBytes: 0,
    totalBytes: EXPECTED_MODEL_BYTES,
    percent: 0,
    fromCache: false,
  });

  const cached = await getCachedModelBytes();
  if (cached) {
    onProgress?.({
      stage: 'initializing_runtime',
      loadedBytes: cached.byteLength,
      totalBytes: cached.byteLength,
      percent: 100,
      fromCache: true,
    });
    return cached;
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await fetchWithProgress(LOCAL_MODEL_URL, onProgress);
    if (buffer.byteLength !== EXPECTED_MODEL_BYTES) {
      throw new Error(`Local model size mismatch (${buffer.byteLength} bytes)`);
    }
  } catch {
    buffer = await fetchWithProgress(FALLBACK_MODEL_URL, onProgress);
  }

  await saveModelBytesToCache(buffer);
  return buffer;
}

export async function getInferenceSession(
  onProgress?: (p: ModelLoadProgress) => void,
): Promise<{ ort: typeof OrtTypes; session: OrtTypes.InferenceSession }> {
  if (cachedSessionPromise) {
    const bundle = await cachedSessionPromise;
    onProgress?.({
      stage: 'ready',
      loadedBytes: EXPECTED_MODEL_BYTES,
      totalBytes: EXPECTED_MODEL_BYTES,
      percent: 100,
      fromCache: true,
    });
    return bundle;
  }

  cachedSessionPromise = (async () => {
    const ort = await import('onnxruntime-web');
    ort.env.wasm.wasmPaths = '/ort/';
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.simd = true;

    const buffer = await loadModelBuffer(onProgress);
    onProgress?.({
      stage: 'initializing_runtime',
      loadedBytes: buffer.byteLength,
      totalBytes: buffer.byteLength,
      percent: 100,
      fromCache: false,
    });

    const session = await ort.InferenceSession.create(new Uint8Array(buffer), {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });

    onProgress?.({
      stage: 'ready',
      loadedBytes: buffer.byteLength,
      totalBytes: buffer.byteLength,
      percent: 100,
      fromCache: false,
    });

    return { ort, session };
  })();

  try {
    return await cachedSessionPromise;
  } catch (err) {
    cachedSessionPromise = null;
    throw err;
  }
}

async function runLogitsForFile(
  ort: typeof OrtTypes,
  session: OrtTypes.InferenceSession,
  file: File,
): Promise<{ logits: Float32Array; inferenceMs: number }> {
  const t0 = performance.now();
  const { tensor } = await preprocessBrowserImage(file);
  const inputName = session.inputNames[0] || 'input';
  const outputName = session.outputNames[0] || 'logits';
  const inputTensor = new ort.Tensor('float32', tensor, [1, 3, 224, 224]);
  const results = await session.run({ [inputName]: inputTensor });
  const outputTensor = results[outputName];
  if (!outputTensor) {
    throw new Error('Model session did not return expected logits tensor.');
  }
  const logits = Float32Array.from(outputTensor.data as Float32Array);
  const inferenceMs = performance.now() - t0;
  return { logits, inferenceMs };
}

export async function screenSinglePhoto(
  file: File,
  onProgress?: (p: ModelLoadProgress) => void,
): Promise<SingleScreeningResult> {
  const { ort, session } = await getInferenceSession(onProgress);
  const { logits, inferenceMs } = await runLogitsForFile(ort, session, file);
  return formatPrediction(logits, inferenceMs);
}

export async function screenPlantPhotos(
  files: File[],
  onProgress?: (p: ModelLoadProgress) => void,
): Promise<PlantAssessmentResult> {
  const { ort, session } = await getInferenceSession(onProgress);
  const runs: Array<{ logits: Float32Array; inferenceMs: number }> = [];
  for (const file of files.slice(0, 6)) {
    runs.push(await runLogitsForFile(ort, session, file));
  }
  return assessPlantFromLogits(runs);
}
