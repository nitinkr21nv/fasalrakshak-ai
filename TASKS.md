# FasalRakshak AI — Implementation Tasks & Milestones

## Phase 1 — Research & Architecture (Current)
- [x] Verify environment, installed skills, Supabase project (`promptwars-hackathon`), and Git remote.
- [x] Configure `.gitignore` to exclude `node_modules/`, `dist/`, `.env*`, `public/models/`, and `*.onnx`.
- [x] Audit `sarang-sketch/sarox-agriDetect` (FP32 `model.onnx` 19.54 MB, 133 classes, calibration constants, preprocessing, licensing).
- [x] Create `RESEARCH.md`, `ARCHITECTURE.md`, and `TASKS.md`.
- [ ] Verify repository size constraint (`< 5 MB`) and push Phase 1 commit to `main`.

---

## Phase 2 — Project Scaffolding & Database Setup (Milestone 1)
- [ ] **M1.1** Initialize Vite + React + TypeScript + Tailwind CSS project inside `d:\Hackathon\Competition\fasalrakshak-ai` (using `D:\Agent\Cache\npm` / D drive storage).
- [ ] **M1.2** Install core dependencies (`onnxruntime-web`, `@supabase/supabase-js`, `leaflet`, `react-leaflet`, `@types/leaflet`, `vite-plugin-pwa`, `idb`, `@phosphor-icons/react`, `react-router-dom`).
- [ ] **M1.3** Add `scripts/fetch-model.mjs` to download pinned `model.onnx` (`de3c41680441e3a4ba2be7398a338a87fc976e16`) and verify SHA-256 into gitignored `public/models/model.onnx`; wire into `prebuild` / `vercel-build`.
- [ ] **M1.4** Apply Supabase SQL migration on `promptwars-hackathon` creating `profiles`, `shops`, `shop_products`, `crop_reports`, `recovery_logs`, `shop_enquiries` with strict RLS policies and updated-at triggers.
- [ ] **M1.5** Seed curated Bihar KVK directory (`src/data/kvks.ts`) and sample verified Bihar shopkeepers/inventory for realistic discovery out-of-the-box.

---

## Phase 3 — On-Device AI & Deterministic Agronomy Engine (Milestone 2)
- [ ] **M2.1** Embed `class_names.json` metadata (`133` classes, `low_trust_reason`, crops, organs) and `calibration.json` constants in `src/data/modelMeta.ts`.
- [ ] **M2.2** Build `src/lib/ai/preprocess.ts` implementing EXIF-aware decoding, aspect/pixel guards, RGBA-on-white composite, shorter-side-256 bilinear resize, 224x224 center crop, and ImageNet normalization (`Float32Array` NCHW).
- [ ] **M2.3** Build `src/lib/ai/inference.ts` implementing ONNX Runtime Web session management, IndexedDB/CacheStorage model caching with download progress, temperature scaling ($T=1.4106$), energy OOD gate ($E > -9.7253$), abstention ($p < 0.80$), 95% conformal sets ($p \ge 0.2769$), and `assessPlant()` multi-photo fusion.
- [ ] **M2.4** Verify numeric parity between TypeScript preprocessing/calibration and Python `inference.py` on sample leaf/fruit images.
- [ ] **M2.5** Build `src/lib/agronomy/engine.ts` + Bihar crop knowledge base (`src/data/agronomy/`) covering Rice, Wheat, Maize, Potato, Tomato, Mango, Banana, Brinjal, Chilli, Sugarcane, and safe fallback guidance with weather/stage/severity modifiers and PHI warnings.

---

## Phase 4 — Core Frontend, Landing Page & Guest Screening (Milestone 3)
- [ ] **M3.1** Configure Tailwind theme tokens, Manrope + Geist Mono fonts, semantic CSS classes, and responsive shell (`Navbar` + mobile full-height drawer + footer + 404).
- [ ] **M3.2** Build Landing Page (`/`) following `landing-page-design`: Hero, Problem-to-Solution, Benefits, How It Works, Mandatory Scroll Tagline Reveal, Supported Bihar Crops & Honesty Guarantees, FAQ, Final CTA.
- [ ] **M3.3** Build AI Crop Screener (`/scan`):
  - Single-photo & Whole-plant (up to 6 photos) modes.
  - Camera capture / file upload + interactive sample crop test presets (for instant demo without leaving browser).
  - Context inputs (growth stage, recent weather, spread estimate).
  - Full visual output: Status badge (`Success` / `Uncertain` / `Unknown` / `Low-Trust Warning`), calibrated confidence meter, 95% conformal set chips, deterministic IPM & treatment cards, and nearby shop/KVK CTA.
  - Guest IndexedDB persistence (`guest_reports`) with offline indicator.

---

## Phase 5 — Farmer, Shopkeeper & Discovery Flows (Milestone 4)
- [ ] **M4.1** Build Supabase Auth flows (`/auth`) supporting Farmer and Shopkeeper signup/login, role selection, and optional migration of Guest IndexedDB reports on login.
- [ ] **M4.2** Build Bihar Dealer & KVK Discovery (`/shops`) with Leaflet interactive map, district/block/crop/input filters, stock status badges, and direct enquiry drawer.
- [ ] **M4.3** Build Farmer Dashboard (`/dashboard`), Saved Reports & Recovery Tracker (`/reports/:id`) with Day 3/7/14 check-ins, follow-up AI scan comparison, and Enquiry Tracker (`/enquiries`).
- [ ] **M4.4** Build Shopkeeper Console (`/shopkeeper`) with shop profile + Leaflet coordinate picker, product stock CRUD, and enquiry quote/status workflow.

---

## Phase 6 — PWA Offline Polish, Audit, Deployment & Verification (Milestone 5)
- [ ] **M5.1** Configure `vite-plugin-pwa` offline caching (excluding external OSM tile floods, caching app shell + model assets).
- [ ] **M5.2** Run `ui-audit` and `hackathon-evaluator` checks across 390px mobile, tablet, and desktop; verify zero console errors, keyboard accessibility, and no horizontal overflow.
- [ ] **M5.3** Verify GitHub repo size (`< 5 MB`, no `.onnx` tracked) and clean `npm run build`.
- [ ] **M5.4** Deploy to Vercel, run `deployment-check` against live production URL across Guest, Farmer, and Shopkeeper flows, and prepare `PITCH.md` if needed.
