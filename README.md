# FasalRakshak AI

**Protect Your Crops. Empower Your Harvest.**  
*Detect Early. Treat Smart. Save Your Harvest.*

- **Live Production URL:** https://fasalrakshak-ai-steel.vercel.app
- **GitHub Repository:** https://github.com/nitinkr21nv/fasalrakshak-ai

FasalRakshak AI is an English-only, offline-capable crop health assistant built for **AgriTech Bihar (Growing Stage)**, connecting private browser-local AI disease screening, context-aware Bihar agronomic guidance, recovery tracking, and local agricultural supplier connectivity.

---

## Challenge Vertical, Persona & Problem

- **Vertical:** AgriTech Bihar — Growing Stage
- **Target Persona:** Bihar smallholder and medium farmers cultivating Kharif rice, Rabi wheat, maize, potato, mango, banana, sugarcane, vegetables, and regional crops (`litchi`, `makhana`, `pulses_gram_lentil`, `mustard`), alongside local Bihar agricultural input shopkeepers.
- **Real-World Problem:** Field diseases spread rapidly during humid Bihar monsoons and foggy winter spells. Cloud-only diagnosis tools fail in low-connectivity rural areas, uncalibrated classifiers mislead farmers on blurry or non-crop photos, and farmers lack visibility into local dealer stock and district Krishi Vigyan Kendra (KVK) escalation paths.

---

## Complete Farmer Journey

1. **Crop & Field Context (`/diagnose`):** Farmer selects crop, affected plant part, Bihar district, growth stage, weather, spread, and duration.
2. **Private Local Screening:** Browser-local ONNX Runtime Web runs FP32 RepViT-M0.9 (`19.54 MB`) inside WebAssembly—field photos never leave the device.
3. **Calibrated Uncertainty & Follow-Up Questions:** Energy OOD rejection, temperature scaling, 80% abstention, and 95% conformal candidate sets gate predictions; adaptive follow-up questions modify guidance in real time.
4. **Safe Crop-Care Guidance:** Cultural and mechanical Integrated Pest Management (IPM) steps appear first, with Pre-Harvest Interval (PHI) spray blocks and KVK escalation across all 38 Bihar districts.
5. **Local Agri-Shop Connect (`/shops`, `/shops/:id`):** Farmers browse registered dealers by district or geolocation, share screening context only with explicit checkbox consent, and receive price quotes and counter pickup instructions.
6. **Recovery Monitoring (`/dashboard`, `/recovery`):** Farmers save diagnosis reports and log Day 3–14 check-ins with optional follow-up ONNX leaf scans.

---

## Judging Criteria Evidence Matrix

| Criterion | Implemented Evidence | Key Files | Verification |
|---|---|---|---|
| **Code Quality** (High) | Strict TypeScript, route-level `React.lazy`, modular UI/AI/assistant/DB layers, shared `PageBanner` & `computeNextRecoveryStatus` | [App.tsx](./src/app/App.tsx), [Primitives.tsx](./src/components/ui/Primitives.tsx), [records.ts](./src/services/database/records.ts), [recoveryHelpers.ts](./src/services/database/recoveryHelpers.ts) | `npm run typecheck`, `npm run lint` |
| **Problem Statement Alignment** (High) | Complete Bihar workflow (Detect → Decide → Connect → Recover), 38-district BAU/RPCAU KVK mapping, context-modifying follow-ups, PHI safety, honest unsupported-crop routing | [decisionEngine.ts](./src/features/assistant/decisionEngine.ts), [biharGuidance.ts](./src/data/agronomy/biharGuidance.ts), [biharDistricts.ts](./src/data/biharDistricts.ts), [DiagnosePage.tsx](./src/features/diagnosis/DiagnosePage.tsx) | `npm test`, live `/diagnose` |
| **Security** (Medium) | PostgreSQL RLS on all 6 tables, `SECURITY INVOKER` `enforce_shop_verification_integrity()` blocking self-verification, consent-gated enquiries, HTTP security headers, `NetworkOnly` SW exclusion for Supabase, `0` prod vulnerabilities | [supabase/migrations/](./supabase/migrations/), [vercel.json](./vercel.json), [ShopDetailPage.tsx](./src/features/shops/ShopDetailPage.tsx) | `npm audit --omit=dev`, cross-account RLS checks |
| **Efficiency** (Medium) | Lazy-loaded `onnxruntime-web` + singleton session reuse, route code-splitting, IndexedDB/Workbox model caching, Low-Data mode guard, compressed WebP assets | [session.ts](./src/services/ai/session.ts), [vite.config.ts](./vite.config.ts), [useNetworkAndData.ts](./src/hooks/useNetworkAndData.ts) | `npm run build`, Chrome offline test |
| **Testing** (Low) | 17 unit/regression tests covering preprocessing, calibration/OOD/conformal math, adaptive follow-ups, recovery transitions, and validation guards + live Chrome E2E & offline tests | [aiPipeline.test.ts](./src/tests/aiPipeline.test.ts), [decisionEngine.test.ts](./src/tests/decisionEngine.test.ts), [recoveryAndValidation.test.ts](./src/tests/recoveryAndValidation.test.ts) | `npm test` |
| **Accessibility** (Low) | Semantic landmarks, skip link, `<label htmlFor>`, `aria-live="polite"` screening announcer, `44px+` touch targets, `prefers-reduced-motion`, English Web Speech API readout, `0` horizontal overflow | [Shell.tsx](./src/components/layout/Shell.tsx), [DiagnosePage.tsx](./src/features/diagnosis/DiagnosePage.tsx), [LearnPage.tsx](./src/features/knowledge/LearnPage.tsx) | `1440×900` & `390×844` Chrome checks |

---

## Architecture & Source Structure

```text
fasalrakshak-ai/
├── public/
│   ├── images/                # Verified CC0 / CC-BY agricultural photography (WebP)
│   ├── samples/               # Verified CC0 crop sample photographs
│   ├── models/                # Gitignored model.onnx (fetched reproducibly at build)
│   ├── ort/                   # Gitignored ONNX Runtime Web WASM/MJS binaries
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── prepare-assets.mjs     # Pinned HF revision download + SHA-256 check + ORT sync
├── src/
│   ├── app/                   # Lazy-loaded React Router + ProtectedRoute
│   ├── components/            # Shell, BrandMark, PageBanner/StatusPill, NotFoundPage
│   ├── data/                  # 38 Bihar districts/KVKs, 26+4 crop catalog, modelMeta.json, agronomy registry
│   ├── features/              # assistant, auth, diagnosis, farmer, home, knowledge, recovery, shopkeeper, shops
│   ├── hooks/                 # usePageMeta (canonical/OG), useNetworkAndData
│   ├── services/              # ai (preprocess, calibration, session), database (Supabase + helpers), storage (IndexedDB)
│   └── tests/                 # Vitest unit & regression suites
└── supabase/migrations/       # 4 version-controlled PostgreSQL + RLS migrations
```

---

## AI Model, Calibration & Security Details

- **Model:** [`sarang-sketch/sarox-agriDetect`](https://huggingface.co/sarang-sketch/sarox-agriDetect) (Sarox Plangton 2.0, `timm/repvit_m0_9.dist_450e_in1k`, FP32 ONNX opset 20, `19,540,893` bytes, 133 classes across 26 crops and 6 organs).
- **Preprocessing (`src/services/ai/preprocess.ts`):** EXIF orientation without double rotation (`createImageBitmap` `from-image`), RGBA-over-white compositing, shorter-side `256` bilinear resize, `224×224` center crop, ImageNet normalization, `Float32Array` NCHW `[1,3,224,224]`.
- **Calibration (`src/services/ai/calibration.ts`):** Temperature scaling `T = 1.4106022200092363`, Energy OOD threshold `-9.7252836227417`, Abstention `< 0.80`, 95% conformal probability threshold `0.27693629264831543`.
- **Supabase Security & Auth Note:** RLS is enabled on `profiles`, `shops`, `shop_products`, `crop_reports`, `recovery_logs`, and `shop_enquiries`. Email confirmation is temporarily disabled in the hackathon Supabase project (`promptwars-hackathon`) to unblock live testing; production launch must re-enable email confirmation with custom SMTP and add `https://fasalrakshak-ai-steel.vercel.app/**` to Supabase Auth Redirect URLs.

---

## Setup, Tests & Deployment

### Environment Variables (`.env.example`)
```env
VITE_SUPABASE_URL=https://ldngtlexkqaavbncvwat.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
VITE_HF_MODEL_REVISION=de3c41680441e3a4ba2be7398a338a87fc976e16
```

### Commands
```bash
npm install
npm run fetch-model   # Downloads pinned model.onnx, verifies SHA-256, syncs ORT WASM to public/ort/
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Assumptions, Limitations & Attribution

- Visual AI covers 26 crops; Bihar crops outside the model (`litchi`, `makhana`, `pulses_gram_lentil`, `mustard`) disable AI classification and return verified Bihar agronomic checklists.
- Root, flower, and stem classes lack healthy training examples; 3 weak classes surface explicit `low_trust_reason` warnings.
- Classification confidence is never interpreted as disease severity.
- Model weights & reference inference code are Apache-2.0; Kaggle training datasets carry individual licenses ([ATTRIBUTION.md](./ATTRIBUTION.md)). Field photography sourced under CC BY-SA 4.0, CC BY 4.0, and CC0 from Wikimedia Commons.
