# FasalRakshak AI — Implementation Tasks & Milestones

## Phase 1 — Research & Architecture (Completed)
- [x] Verify environment, installed skills, Supabase project (`promptwars-hackathon`), and Git remote.
- [x] Configure `.gitignore` to exclude `node_modules/`, `dist/`, `.env*`, `public/models/`, `public/ort/`, `*.onnx`, and `*.tsbuildinfo`.
- [x] Audit `sarang-sketch/sarox-agriDetect` (FP32 `model.onnx` 19.54 MB, 133 classes, calibration constants, preprocessing, licensing).
- [x] Create `RESEARCH.md`, `ARCHITECTURE.md`, and `TASKS.md`.
- [x] Push Phase 1 commit (`ffca74a`) to `main`.

---

## Phase 2 — Project Scaffolding, Database & Real AI Engine (Completed)
- [x] Vite + React 19 + TypeScript + Tailwind CSS v4 scaffold on D drive.
- [x] Reproducible SHA-256 verified `model.onnx` fetch (`scripts/prepare-assets.mjs`) + local ONNX Runtime Web WASM inference + IndexedDB model caching.
- [x] Supabase initial schema + RLS policies (`202612050001_initial_schema.sql`).
- [x] Deterministic Bihar contextual agronomic decision engine (`src/features/assistant/decisionEngine.ts`) + unit tests (`14/14` Vitest passing).
- [x] Push Phase 2 checkpoint (`e7b102f`) to `main`.

---

## Phase 3 — Premium Product Experience, Auth & Agri-Shop Connect (Completed)
- [x] **Design System & Brand:** Applied Forest (`#183B29`), Olive (`#647D42`), Sage (`#DDE8C9`), Cream (`#F7F5EC`), Ink (`#202820`), Manrope headings, Inter body, Geist Mono metrics, leaf-and-shield `BrandMark`, and legally reusable CC0/CC-BY agricultural photography (`ATTRIBUTION.md`).
- [x] **Premium Homepage (`/`):** Editorial hero, problem/solution, 4-stage journey, AI Crop Doctor showcase, Local Agri-Shop Connect showcase, supported crop previews, and farmer/shopkeeper onboarding.
- [x] **5-Step Guided Crop Doctor (`/diagnose`):** Progressive Steps 1–5, verified sample photographs running real ONNX inference, expandable technical calibration details, severity disclaimer, and Save/Suppliers/Expert/Recovery actions.
- [x] **Supabase Auth & Security Hardening:** Applied `202612050002_auth_trigger_and_rls_hardening.sql` + `202612050003_advisor_security_fixes.sql` (0 security lints). Implemented `/login`, `/signup`, password reset, session persistence, and role-based `ProtectedRoute`.
- [x] **Farmer, Recovery, Shopkeeper & Agri-Shop Connect:** Implemented `/dashboard`, `/recovery`, `/shopkeeper` (profile + product CRUD + enquiry quote/collection instructions), `/shops` + `/shops/:id` (Leaflet map, geolocation, consent-gated enquiry, Google Maps fallback), plus `/crops`, `/learn`, `/experts`, `/about-ai`, and 404.
- [x] **Verification:** Passed `tsc -b --noEmit`, `eslint .`, `vitest run` (`14/14`), `vite build`, mobile (`390×844`) & desktop (`1440×900`) screenshot & overflow inspection, and live browser ONNX sample inference (`consoleErrors: []`).

---

## Phase 4 — Final PWA Offline Polish, Live Auth Demo & Vercel Deployment (Next)
- [ ] Disable email confirmation or configure custom SMTP in Supabase Dashboard so live Farmer & Shopkeeper signup sessions issue immediately without hitting built-in `429` email rate limits, then complete live E2E signup -> Shop CRUD -> Enquiry -> Reply -> Recovery test.
- [ ] Configure `vite-plugin-pwa` offline caching and deploy to Vercel with production URL verification.
