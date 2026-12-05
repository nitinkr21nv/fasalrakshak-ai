# FasalRakshak AI

**Detect Early. Treat Smart. Save Your Harvest.**

- **Live Production URL:** https://fasalrakshak-ai-steel.vercel.app
- **GitHub Repository:** https://github.com/nitinkr21nv/fasalrakshak-ai

FasalRakshak AI is an English-only, offline-capable crop health assistant built for **AgriTech Bihar (Growing Stage)**, connecting private on-device AI disease screening, safe Bihar agronomic guidance, recovery tracking, and local agricultural input dealer discovery.

---

## Challenge Vertical & Target Persona

- **Vertical:** AgriTech Bihar — Growing Stage
- **Primary Persona:** Bihar smallholder and medium farmers cultivating Kharif paddy, Rabi wheat, maize, potato, mango, banana, sugarcane, vegetables, and regional crops (litchi, makhana, pulses, mustard).
- **Secondary Persona:** Local Bihar agricultural input shopkeepers (licensed dealers, PACS outlets, seed centers, and bio-input stores).

---

## Problem Statement

Bihar farmers face rapid crop loss from fungal, bacterial, and pest outbreaks during humid monsoon and foggy winter spells. Existing diagnostic tools either rely on cloud uploads that stall on weak rural 3G/4G connections, emit overconfident predictions without calibration or abstention, or leave farmers stranded without knowing which nearby licensed shop actually stocks the recommended input.

## Proposed Solution & Complete Farmer Journey

FasalRakshak AI integrates four connected stages in a single web application:

1. **Detection:** Private browser-local ONNX inference (no image uploads to external servers) with single-photo and multi-organ whole-plant screening.
2. **Decision:** Temperature-scaled confidence, energy-based out-of-distribution rejection, 80% abstention, 95% conformal candidate sets, and a deterministic Bihar contextual engine that adapts follow-up questions to crop, weather, growth stage, and spread.
3. **Treatment Access:** Cultural and mechanical Integrated Pest Management (IPM) steps first, Pre-Harvest Interval (PHI) chemical blocks, KVK clinic escalation across all 38 Bihar districts, and **Local Agri-Shop Connect** with interactive Leaflet discovery and real-time shopkeeper stock enquiries.
4. **Recovery:** Logged Day 3, Day 7, and Day 14 check-ins with optional follow-up ONNX scans to track field improvement or escalate persistent issues.

---

## Core Features

- **Guest Crop Doctor (`/diagnose`):** 5-step guided screening with camera/file upload, verified CC0 sample images, English Web Speech API audio readout, low-data download guard, and offline IndexedDB history without login.
- **Honest AI Safeguards (`/about-ai`, `/crops`):** Distinguishes healthy, possible disease, uncertain, unknown/OOD, low-trust classes, and advisory-only Bihar crops (`litchi`, `makhana`, `pulses_gram_lentil`, `mustard`). Never equates classification confidence with disease severity.
- **Offline PWA:** Web app manifest, Workbox app-shell caching, IndexedDB + Cache Storage caching for the 19.54 MB FP32 ONNX model and ORT WASM files, and `NetworkOnly` exclusion for Supabase Auth/REST requests.
- **Farmer Account (`/dashboard`, `/recovery`):** Cloud-synced diagnosis reports, offline-to-cloud sync, recovery check-ins, and shop enquiry tracking with collection instructions.
- **Shopkeeper Console (`/shopkeeper`):** Shop profile management (self-registered shops never auto-receive verification badges), full product stock CRUD, and farmer enquiry quotes/pickup instructions.
- **Local Agri-Shop Connect (`/shops`, `/shops/:id`, `/experts`):** District filtering, optional geolocation, OpenStreetMap + Leaflet discovery, Google Maps search fallback, consent-gated enquiry sharing, and BAU Sabour / RPCAU Pusa / ICAR KVK links covering all 38 Bihar districts.

---

## Architecture & Directory Structure

```text
fasalrakshak-ai/
├── public/
│   ├── images/                # Verified CC-BY agricultural field photography
│   ├── samples/               # Verified CC0 crop sample photographs
│   ├── models/                # Gitignored model.onnx (fetched reproducibly at build)
│   ├── ort/                   # Gitignored ONNX Runtime Web WASM/MJS binaries
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── prepare-assets.mjs     # Pinned HF revision download + SHA-256 verification + ORT sync
├── src/
│   ├── app/                   # Router and protected role routes
│   ├── components/            # Layout shell, brand mark, 404
│   ├── data/                  # Bihar 38-district KVKs, crops, modelMeta.json, agronomy registry
│   ├── features/
│   │   ├── assistant/         # Deterministic contextual decision engine
│   │   ├── auth/              # Supabase Auth context, login, signup, password reset
│   │   ├── diagnosis/         # 5-step guided Crop Doctor
│   │   ├── farmer/            # Farmer dashboard
│   │   ├── home/              # Editorial landing page
│   │   ├── knowledge/         # Crops, Experts, Safe Care, About AI
│   │   ├── recovery/          # Recovery check-ins & follow-up scans
│   │   ├── shopkeeper/        # Shop profile, product CRUD, enquiry replies
│   │   └── shops/             # Leaflet Agri-Shop Connect & consent-gated enquiry
│   ├── hooks/                 # Page meta/canonical & online/low-data state
│   ├── services/
│   │   ├── ai/                # Preprocessing, calibration math, ONNX WASM session
│   │   ├── database/          # Supabase client & typed CRUD
│   │   └── storage/           # IndexedDB guest screening history
│   └── tests/                 # Vitest unit suites
└── supabase/migrations/       # Version-controlled PostgreSQL schema & RLS policies
```

---

## AI Model, Calibration & Decision Engine

- **Model:** [`sarang-sketch/sarox-agriDetect`](https://huggingface.co/sarang-sketch/sarox-agriDetect) (Sarox Plangton 2.0, `timm/repvit_m0_9.dist_450e_in1k`, FP32 ONNX opset 20, `19,540,893` bytes, 133 classes across 26 crops and 6 organs).
- **Preprocessing (`src/services/ai/preprocess.ts`):** EXIF-safe decoding (`createImageBitmap` `from-image`), RGBA-over-white compositing, shorter-side `256` bilinear resize, `224×224` center crop, ImageNet normalization (`mean [0.485,0.456,0.406]`, `std [0.229,0.224,0.225]`), `Float32Array` NCHW `[1,3,224,224]`.
- **Calibration & Uncertainty (`src/services/ai/calibration.ts`):**
  - Temperature scaling: `T = 1.4106022200092363`
  - Energy OOD threshold: `E > -9.7252836227417` → `unknown`
  - Abstention threshold: `max(p) < 0.80` → `uncertain`
  - 95% split conformal prediction ($\alpha = 0.05$): all trained classes with `p >= 0.27693629264831543`
- **Contextual Decision Engine (`src/features/assistant/decisionEngine.ts`):** Deterministic TypeScript engine (no external LLM) combining AI output, field spread, weather, growth stage, and district KVK mapping into adaptive follow-up questions and ICAR / BAU Sabour guidance.

---

## Supabase Schema & Security

Version-controlled migrations in `supabase/migrations/`:
- `profiles`, `shops`, `shop_products`, `crop_reports`, `recovery_logs`, `shop_enquiries`
- Row-Level Security (`RLS`) enabled on every table (`auth.uid()` ownership policies; zero security advisor lints).
- `enforce_shop_verification_integrity()` trigger prevents self-registered shops from setting `is_verified = true`.
- `handle_new_user()` trigger creates `profiles` safely on signup (`SECURITY DEFINER`, locked `search_path`, public RPC execute revoked).
- **Auth Testing Note:** Email confirmation is temporarily disabled in the hackathon Supabase project (`promptwars-hackathon`) to unblock automated and live judge testing without hitting built-in SMTP rate limits; production deployment must re-enable email confirmation with custom SMTP.

---

## Setup, Verification & Deployment

### Environment Variables (`.env.example`)
```env
VITE_SUPABASE_URL=https://ldngtlexkqaavbncvwat.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
VITE_HF_MODEL_REVISION=de3c41680441e3a4ba2be7398a338a87fc976e16
```

### Local Installation & Reproducible Model Setup
```bash
npm install
npm run fetch-model   # Downloads pinned model.onnx, verifies SHA-256, syncs ORT WASM to public/ort/
npm run dev
```

### Verification Commands & Results
- `npm run typecheck` (`tsc -b --noEmit`): Passed (0 errors)
- `npm run lint` (`eslint .`): Passed (0 errors)
- `npm test` (`vitest run`): 14 / 14 unit tests passed across `src/tests/aiPipeline.test.ts` and `src/tests/decisionEngine.test.ts`
- `npm run build`: Builds `dist/` cleanly including reproducible model fetch and PWA service worker generation.

### Vercel Deployment
Configured via `vercel.json` (Vite framework, `npm run build`, `dist` output, SPA rewrites, and immutable cache headers for `/models/*` and `/ort/*`). Model weights are fetched during `npm run build` and never committed to Git.

---

## Assumptions, Limitations & Attribution

- Visual AI screening covers 26 crops; Bihar crops outside the training set (`litchi`, `makhana`, `pulses_gram_lentil`, `mustard`) intentionally disable image inference and return knowledge-based guidance.
- Root, flower, and stem classes lack healthy training examples; three weak classes carry explicit `low_trust_reason` warnings.
- Model weights and reference inference code (`sarang-sketch/sarox-agriDetect`) are Apache-2.0 licensed; underlying Kaggle training datasets carry individual licenses (see [ATTRIBUTION.md](./ATTRIBUTION.md)).
- Field photography (`indian-farmer-paddy.webp`, `paddy-crop-rows.webp`) sourced under CC BY 4.0 from Wikimedia Commons; sample crop photos sourced from CC0 datasets via the Apache-2.0 Sarox AgriDetector Space.
