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
- [x] Design System & Brand: Forest (`#183B29`), Olive (`#647D42`), Sage (`#DDE8C9`), Cream (`#F7F5EC`), Ink (`#202820`), Manrope + Inter + Geist Mono, leaf-and-shield `BrandMark`, CC-BY agricultural photography (`ATTRIBUTION.md`).
- [x] Editorial Homepage (`/`), 5-Step Guided Crop Doctor (`/diagnose`), Auth (`/login`, `/signup`), Farmer Dashboard (`/dashboard`), Recovery Tracker (`/recovery`), Shopkeeper Console (`/shopkeeper`), Local Agri-Shop Connect (`/shops`, `/shops/:id`), and Knowledge pages (`/crops`, `/experts`, `/learn`, `/about-ai`).
- [x] Supabase Auth & RLS hardening (`202612050002`, `202612050003`, `202612050004`): 0 security advisor lints, cross-account RLS denial verified, self-verification blocked.
- [x] Push Phase 3 checkpoint (`aafd37a`) to `main`.

---

## Phase 4 & 5 — Offline PWA, Voice Assistance, SEO, README & Vercel Production Deployment (Completed)
- [x] Configure `vite-plugin-pwa` (manifest, `sw.js`, Workbox caching for app shell + `/models/` + `/ort/`, `NetworkOnly` for Supabase API), Online/Offline status & Low-Data mode toggle.
- [x] Verify true offline PWA screening (`context.setOffline(true)` reload + real ONNX inference).
- [x] Add English Web Speech API voice readout, all 38 Bihar districts KVK/university coverage, SEO Open Graph / canonical / `robots.txt` / `sitemap.xml` / `WebApplication` JSON-LD, and competition `README.md`.
- [x] Deploy to Vercel (`https://fasalrakshak-ai-steel.vercel.app`) and verify live production routes, AI inference, and Supabase auth end-to-end.
