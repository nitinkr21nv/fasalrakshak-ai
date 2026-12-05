# FasalRakshak AI — Implementation Tasks & Milestones

## Phase 1 — Research & Architecture (Completed)
- [x] Verify environment, installed skills, Supabase project (`promptwars-hackathon`), and Git remote.
- [x] Configure `.gitignore` to exclude `node_modules/`, `dist/`, `.env*`, `public/models/`, `public/ort/`, and `*.onnx`.
- [x] Audit `sarang-sketch/sarox-agriDetect` (FP32 `model.onnx` 19.54 MB, 133 classes, calibration constants, preprocessing, licensing).
- [x] Create `RESEARCH.md`, `ARCHITECTURE.md`, and `TASKS.md`.
- [x] Verify repository size constraint (`< 5 MB`) and push Phase 1 commit to `main` (`ffca74a`).

---

## Phase 2 — Project Scaffolding, Database & Real AI Engine (Completed)
- [x] **M1.1** Initialize Vite + React 19 + TypeScript + Tailwind CSS v4 project inside `d:\Hackathon\Competition\fasalrakshak-ai`.
- [x] **M1.2** Install Phase 2 dependencies (`onnxruntime-web`, `@supabase/supabase-js`, `idb`, `@phosphor-icons/react`, `react-router-dom`) using `D:\Agent\Cache\npm`.
- [x] **M1.3** Add `scripts/prepare-assets.mjs` to reuse D-drive cached `model.onnx` or download from pinned HF revision `de3c41680441e3a4ba2be7398a338a87fc976e16` with full SHA-256 verification into gitignored `public/models/model.onnx` and sync ORT WASM assets into `public/ort/`.
- [x] **M1.4** Apply version-controlled Supabase SQL migration (`supabase/migrations/202612050001_initial_schema.sql`) on `promptwars-hackathon` creating `profiles`, `shops`, `shop_products`, `crop_reports`, `recovery_logs`, and `shop_enquiries` with constraints, indexes, and RLS policies.
- [x] **M1.5** Add curated Bihar 38-district & KVK directory (`src/data/biharDistricts.ts`) and Apache-2.0/training-data disclosure (`ATTRIBUTION.md`).
- [x] **M2.1–M2.4** Implement browser-local ONNX Runtime Web WASM engine (`src/services/ai/preprocess.ts`, `src/services/ai/calibration.ts`, `src/services/ai/session.ts`) with EXIF-safe decoding, white alpha compositing, bilinear 256 resize, 224x224 crop, ImageNet normalization, temperature scaling (`T=1.4106`), energy OOD gate (`-9.7253`), abstention (`0.80`), 95% conformal sets (`0.2769`), multi-photo fusion, and IndexedDB model caching.
- [x] **M2.5** Implement deterministic contextual agronomic decision engine (`src/features/assistant/decisionEngine.ts` + `src/data/agronomy/biharGuidance.ts`) with adaptive follow-up questions, Bihar IPM guidance, PHI pre-harvest guardrails, unsupported crop routing, and KVK escalation.
- [x] **M3.3 (Initial)** Build functional Crop Doctor UI (`src/features/diagnosis/CropDoctorPage.tsx`), local KVK directory (`/shops`), supported crops guide (`/guide`), and guest IndexedDB report storage.
- [x] **Verify Phase 2** Pass `tsc -b --noEmit`, `eslint .`, `vitest run` (14/14 tests), `vite build`, and live headless Chrome ONNX browser verification across diseased, healthy, mismatch/pre-harvest, unknown OOD, invalid image, and unsupported crop cases with zero console errors.

---

## Phase 3 — Visual Refinement & Landing Experience (Next)
- [ ] **M3.1** Apply full `ui-ux-pro-max` + `landing-page-design` + `frontend-design` design tokens, navigation drawer, and custom 404.
- [ ] **M3.2** Build dedicated Landing Page (`/`) with Hero, Benefits, How It Works, Mandatory Scroll Tagline Reveal, FAQ, and Final CTA.

---

## Phase 4 — Farmer, Shopkeeper & Discovery Flows
- [ ] **M4.1** Build Supabase Auth flows (`/auth`) supporting Farmer and Shopkeeper signup/login, role selection, and guest IndexedDB sync.
- [ ] **M4.2** Build Bihar Dealer & KVK Discovery (`/shops`) with Leaflet interactive map, filters, stock status badges, and direct enquiry drawer.
- [ ] **M4.3** Build Farmer Dashboard (`/dashboard`), Saved Reports & Recovery Tracker (`/reports/:id`), and Enquiry Tracker (`/enquiries`).
- [ ] **M4.4** Build Shopkeeper Console (`/shopkeeper`) with shop profile + Leaflet coordinate picker, product stock CRUD, and enquiry management.

---

## Phase 5 — PWA Offline Polish, Audit, Deployment & Verification
- [ ] **M5.1** Configure `vite-plugin-pwa` offline caching.
- [ ] **M5.2** Run `ui-audit` and `hackathon-evaluator` checks across mobile/tablet/desktop.
- [ ] **M5.3** Verify GitHub repo size (`< 5 MB`) and deploy to Vercel with live production tests.
