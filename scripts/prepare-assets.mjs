import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const MODEL_REVISION = process.env.VITE_HF_MODEL_REVISION || 'de3c41680441e3a4ba2be7398a338a87fc976e16';
const MODEL_FILENAME = 'model.onnx';
const EXPECTED_BYTES = 19540893;
const EXPECTED_SHA256 = '6eb6858fecc1a35ebf42702b9a1bd74e47bec8384f97b4e12a173b87b14d3c75';
const MODEL_URL = `https://huggingface.co/sarang-sketch/sarox-agriDetect/resolve/${MODEL_REVISION}/${MODEL_FILENAME}`;

const D_DRIVE_CACHE = 'D:\\Agent\\Cache\\sarox-agriDetect\\model.onnx';
const TARGET_MODEL_DIR = join(ROOT, 'public', 'models');
const TARGET_MODEL_PATH = join(TARGET_MODEL_DIR, MODEL_FILENAME);

const ORT_DIST_DIR = join(ROOT, 'node_modules', 'onnxruntime-web', 'dist');
const TARGET_ORT_DIR = join(ROOT, 'public', 'ort');

async function sha256File(filePath) {
  const hash = createHash('sha256');
  await new Promise((resolvePromise, reject) => {
    const stream = createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', resolvePromise);
    stream.on('error', reject);
  });
  return hash.digest('hex');
}

async function verifyModel(filePath) {
  if (!existsSync(filePath)) return false;
  const st = statSync(filePath);
  if (st.size !== EXPECTED_BYTES) return false;
  const digest = await sha256File(filePath);
  return digest === EXPECTED_SHA256;
}

async function downloadModel(destPath) {
  console.log(`[fetch-model] Downloading ${MODEL_FILENAME} from pinned revision ${MODEL_REVISION}...`);
  const res = await fetch(MODEL_URL, { redirect: 'follow' });
  if (!res.ok || !res.body) {
    throw new Error(`Failed to fetch model from ${MODEL_URL}: HTTP ${res.status}`);
  }
  const tmpPath = `${destPath}.download`;
  await pipeline(res.body, createWriteStream(tmpPath));
  const ok = await verifyModel(tmpPath);
  if (!ok) {
    throw new Error(`SHA-256 verification failed for downloaded ${MODEL_FILENAME}. Expected ${EXPECTED_SHA256}`);
  }
  copyFileSync(tmpPath, destPath);
  const { unlinkSync } = await import('node:fs');
  unlinkSync(tmpPath);
  console.log(`[fetch-model] Verified SHA-256 (${EXPECTED_SHA256.slice(0, 16)}...) -> ${destPath}`);
}

async function ensureModel() {
  mkdirSync(TARGET_MODEL_DIR, { recursive: true });
  if (await verifyModel(TARGET_MODEL_PATH)) {
    console.log(`[fetch-model] Model already verified at ${TARGET_MODEL_PATH}`);
    return;
  }
  if (await verifyModel(D_DRIVE_CACHE)) {
    console.log(`[fetch-model] Reusing verified D-drive cached model from ${D_DRIVE_CACHE}`);
    copyFileSync(D_DRIVE_CACHE, TARGET_MODEL_PATH);
    return;
  }
  await downloadModel(TARGET_MODEL_PATH);
}

function copyOrtWasm() {
  if (!existsSync(ORT_DIST_DIR)) {
    console.warn('[fetch-model] onnxruntime-web/dist not found yet; skipping WASM copy.');
    return;
  }
  mkdirSync(TARGET_ORT_DIR, { recursive: true });
  const files = readdirSync(ORT_DIST_DIR).filter(
    (name) => name.startsWith('ort-wasm') && (name.endsWith('.wasm') || name.endsWith('.mjs')),
  );
  for (const name of files) {
    copyFileSync(join(ORT_DIST_DIR, name), join(TARGET_ORT_DIR, name));
  }
  console.log(`[fetch-model] Synced ${files.length} ONNX Runtime Web WASM/MJS assets to public/ort/`);
}

async function main() {
  await ensureModel();
  copyOrtWasm();
}

main().catch((err) => {
  console.error('[fetch-model] Error:', err);
  process.exit(1);
});
