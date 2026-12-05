# FasalRakshak AI — System Architecture

## 1. Architectural Principles & Constraints

1. **Zero Paid APIs & Zero External LLMs:** All computer vision inference runs client-side via ONNX Runtime Web (`onnxruntime-web`); all agronomic recommendations run through a deterministic TypeScript contextual decision engine.
2. **Thin Git Repository (< 5 MB):** Model weights (`model.onnx`, 19.54 MB) and WASM binaries stay out of Git via `.gitignore`. A build/setup script downloads `model.onnx` from the pinned Hugging Face revision (`de3c41680441e3a4ba2be7398a338a87fc976e16`) into gitignored `public/models/model.onnx` (and Vercel serves it from same-origin CDN, with HF CDN fallback).
3. **Offline-First & Low-Bandwidth:** First-load landing bundle stays minimal; `model.onnx` downloads on demand with progress feedback and persists in IndexedDB / Cache API. Guest screenings, saved drafts, and pending mutations queue locally in IndexedDB.
4. **English-Only UI:** Crisp, plain-language English copy tailored for Bihar farmers, KVK staff, and shopkeepers.

---

## 2. Technology Stack

| Layer | Choice | Purpose |
|---|---|---|
| **Frontend** | React 19, Vite, TypeScript, Tailwind CSS | Fast SPA, strict type safety, mobile-first field UI |
| **On-Device AI** | `onnxruntime-web` (WASM + WebGL fallback) | Local RepViT-M0.9 FP32 inference (`1x3x224x224` -> `1x133`) |
| **Decision Engine** | Pure TypeScript rule/context engine | Calibration, OOD energy gate, conformal sets, Bihar IPM guidance |
| **Offline & PWA** | `vite-plugin-pwa` (Workbox) + IndexedDB (`idb`) | App-shell offline caching, local model cache, guest report store |
| **Auth & Database** | Supabase Auth + PostgreSQL + RLS (`promptwars-hackathon`) | Farmer & Shopkeeper accounts, cloud reports, recovery logs, enquiries |
| **Maps** | `leaflet` + `react-leaflet` + OpenStreetMap | Interactive Bihar dealer & KVK discovery map |
| **Hosting** | Vercel (Static + SPA routing) | Global edge CDN, automatic build-time model fetch |

---

## 3. On-Device AI & Uncertainty Pipeline

```
[Camera / Gallery Image(s)]
        │
        ▼
[Validation & Preprocessing] (src/lib/ai/preprocess.ts)
  - Reject > 40 MP or aspect ratio > 20:1
  - EXIF orientation + RGBA-over-white RGB composite
  - Resize shorter side -> 256 (bilinear), center crop 224x224
  - ImageNet normalize (mean [0.485,0.456,0.406], std [0.229,0.224,0.225])
  - Float32 NCHW Tensor [1, 3, 224, 224]
        │
        ▼
[ONNX Runtime Web Session] (src/lib/ai/session.ts)
  - Model: public/models/model.onnx (cached in IndexedDB/CacheStorage)
  - Execution providers: ['wasm'] (reliable cross-browser) / optional ['webgl', 'wasm']
  - Output: raw logits z ∈ R^133
        │
        ▼
[Calibration & Decision Gate] (src/lib/ai/calibration.ts)
  - Temperature scaling: T = 1.4106022200092363 -> p = softmax(z / T)
  - Energy OOD score: E = -T * log(sum(exp(z / T)))
    ├─ E > -9.7252836227417  ──► status: "unknown" (ask to retake plant photo)
    ├─ max(p) < 0.80         ──► status: "uncertain" (show 95% conformal set + KVK)
    └─ max(p) >= 0.80        ──► status: "success" (+ check low_trust_reason flag)
  - Conformal set (α=0.05): all trained classes with p >= 0.27693629264831543
  - Multi-photo mode (assessPlant): crop product-of-experts + noisy-OR conditions
        │
        ▼
[Deterministic Contextual Decision Engine] (src/lib/agronomy/engine.ts)
  Inputs: AI result + farmer context (growth stage, weather/fog/rain, spread %)
  Outputs:
    1. Plain-English Diagnosis Summary & Confidence Tier
    2. Immediate Cultural / Mechanical IPM Actions (zero-cost first)
    3. Safe Treatment Options (active ingredient, BAU Sabour dosage, PHI warning)
    4. Prevention & Resistant Bihar Varieties (e.g., Sabour Shree, DHM-117)
    5. Escalation Flag (mandatory KVK referral if unknown/uncertain/low_trust/viral)
```

### Deterministic Engine Design
- **Knowledge base (`src/data/agronomy/*.ts`):** Structured JSON/TS registry keyed by `class_id` (all Bihar priority diseases across Rice, Wheat, Maize, Potato, Tomato, Mango, Banana, Brinjal, Chilli, Sugarcane, plus generic safe-fallback templates for secondary crops).
- **Contextual modifiers:**
  - *Severity / spread (`low` < 10%, `moderate` 10–30%, `high` > 30%):* Adjusts action urgency from roguing/sanitation to targeted foliar spray + shop visit.
  - *Weather context (`dry`, `humid_rainy`, `foggy_winter`):* Adjusts fungal/oomycete warnings (e.g., Potato Late Blight escalation under foggy Bihar winter spells; Rice Blast risk during humid flowering).
  - *Growth stage (`seedling`, `vegetative`, `flowering_fruiting`, `pre_harvest`):* Enforces Pre-Harvest Interval (PHI) warnings to prevent spraying right before harvest.
  - *Conformal ambiguity handling:* When `status === "uncertain"` and `possible_conditions_95` contains 2+ diseases (e.g., Potato Early vs Late Blight), the engine outputs differential field checks ("Check underside of leaves for white downy rings") and withholds specific chemical dosing until verified.

---

## 4. Three User Experiences & Navigation

### 4.1 Guest Experience (Zero-Login Required)
- **Routes:** `/` (Landing), `/scan` (AI Crop Screener), `/shops` (Bihar Shops & KVK Map), `/guide` (Supported Crops & Safe Spray Guide).
- Can run single-photo and multi-photo (up to 6 organs) AI screenings immediately.
- Receives full calibrated confidence breakdown, 95% conformal alternatives, deterministic treatment plan, and nearby shop/KVK matches.
- Screenings are saved locally in **IndexedDB** (`guest_reports`) so farmers do not lose results if offline; signing in offers one-click sync of guest screenings to their account.

### 4.2 Farmer Experience (Authenticated: `role = 'farmer'`)
- **Additional Routes:** `/dashboard` (Farmer Overview), `/reports` & `/reports/:id` (Saved Reports + **Recovery Tracker**), `/enquiries` (My Shop Enquiries).
- **Recovery Tracking:** Each saved report supports follow-up check-ins (Day 3, Day 7, Day 14): farmer records whether treatment was applied, symptom trend (`improving`, `stable`, `worsening`), and optional follow-up AI scan comparing `healthy_probability` and lesion confidence over time.
- **Shop Enquiries:** From any report or shop card, farmer sends a structured enquiry containing crop, predicted condition, recommended active ingredient, quantity needed, and preferred pickup/call window.

### 4.3 Shopkeeper Experience (Authenticated: `role = 'shopkeeper'`)
- **Routes:** `/shopkeeper` (Shop Console), `/shopkeeper/profile`, `/shopkeeper/inventory`, `/shopkeeper/enquiries`.
- **Shop Profile:** Manage shop name, district/block in Bihar, address, phone, license/PACS tag, operating hours, and exact coordinates via interactive Leaflet pin picker.
- **Product Availability:** CRUD inventory of agro-inputs (fungicides, bactericides, bio-agents like *Trichoderma*, micronutrients like $\text{ZnSO}_4$, certified seeds) mapped to disease condition tags and real-time stock status (`in_stock`, `low_stock`, `out_of_stock`) + indicative price range.
- **Enquiry Management:** View incoming farmer enquiries (with attached screening summary), reply with availability/price quote, and transition status (`pending` -> `quoted` -> `ready_for_pickup` -> `completed` / `unavailable`).

---

## 5. Supabase Database Schema & RLS (`promptwars-hackathon`)

All tables live in `public` schema with **Row Level Security (RLS) enabled** on every table:

1. **`profiles`**
   - `id uuid primary key references auth.users(id) on delete cascade`
   - `role text not null check (role in ('farmer', 'shopkeeper'))`
   - `full_name text not null`
   - `phone text`
   - `district text not null default 'Patna'`
   - `block text`
   - `created_at timestamptz default now()`
   - *RLS:* Users can read/update only their own profile; shopkeeper display names for active shops are exposed via `shops` view/columns.

2. **`shops`**
   - `id uuid primary key default gen_random_uuid()`
   - `owner_id uuid not null unique references public.profiles(id) on delete cascade`
   - `shop_name text not null`
   - `shop_type text not null check (shop_type in ('licensed_dealer', 'pacs_outlet', 'seed_center', 'bio_input_store'))`
   - `license_number text`
   - `district text not null`
   - `block text not null`
   - `address text not null`
   - `phone text not null`
   - `lat double precision not null`
   - `lng double precision not null`
   - `is_verified boolean not null default false`
   - `is_active boolean not null default true`
   - `created_at timestamptz default now()`
   - *RLS:* Public `SELECT` where `is_active = true`; `INSERT/UPDATE/DELETE` restricted to `auth.uid() = owner_id`.

3. **`shop_products`**
   - `id uuid primary key default gen_random_uuid()`
   - `shop_id uuid not null references public.shops(id) on delete cascade`
   - `product_name text not null`
   - `active_ingredient text not null`
   - `category text not null check (category in ('fungicide', 'bactericide', 'insecticide', 'bio_agent', 'micronutrient', 'seed'))`
   - `target_crops text[] not null default '{}'`
   - `target_conditions text[] not null default '{}'`
   - `stock_status text not null check (stock_status in ('in_stock', 'low_stock', 'out_of_stock'))`
   - `unit_label text not null` (e.g., `'100 g pack'`, `'500 ml bottle'`)
   - `price_inr numeric(10,2)`
   - `updated_at timestamptz default now()`
   - *RLS:* Public `SELECT` for active shops; `INSERT/UPDATE/DELETE` only if `exists (select 1 from shops where id = shop_id and owner_id = auth.uid())`.

4. **`crop_reports`**
   - `id uuid primary key default gen_random_uuid()`
   - `farmer_id uuid not null references public.profiles(id) on delete cascade`
   - `mode text not null check (mode in ('single', 'whole_plant'))`
   - `status text not null check (status in ('success', 'uncertain', 'unknown', 'inconsistent'))`
   - `predicted_class text`
   - `crop text`
   - `organ text`
   - `condition text`
   - `confidence double precision`
   - `healthy_probability double precision`
   - `energy double precision`
   - `conformal_set jsonb not null default '[]'`
   - `field_context jsonb not null default '{}'` (growth stage, weather, severity)
   - `guidance_snapshot jsonb not null default '{}'`
   - `recovery_status text not null default 'active' check (recovery_status in ('active', 'improving', 'recovered', 'escalated'))`
   - `district text`
   - `created_at timestamptz default now()`
   - *RLS:* Farmer can `SELECT/INSERT/UPDATE/DELETE` only rows where `auth.uid() = farmer_id`.

5. **`recovery_logs`**
   - `id uuid primary key default gen_random_uuid()`
   - `report_id uuid not null references public.crop_reports(id) on delete cascade`
   - `farmer_id uuid not null references public.profiles(id) on delete cascade`
   - `day_number integer not null default 1`
   - `trend text not null check (trend in ('improving', 'stable', 'worsening'))`
   - `treatment_applied text`
   - `notes text`
   - `followup_healthy_prob double precision`
   - `followup_confidence double precision`
   - `followup_status text`
   - `created_at timestamptz default now()`
   - *RLS:* `auth.uid() = farmer_id` AND `report_id` belongs to `auth.uid()`.

6. **`shop_enquiries`**
   - `id uuid primary key default gen_random_uuid()`
   - `farmer_id uuid not null references public.profiles(id) on delete cascade`
   - `shop_id uuid not null references public.shops(id) on delete cascade`
   - `report_id uuid references public.crop_reports(id) on delete set null`
   - `crop text not null`
   - `condition_label text not null`
   - `requested_input text not null`
   - `farmer_note text`
   - `farmer_phone text`
   - `status text not null default 'pending' check (status in ('pending', 'quoted', 'ready_for_pickup', 'completed', 'unavailable'))`
   - `shop_reply text`
   - `quoted_price_inr numeric(10,2)`
   - `created_at timestamptz default now()`
   - `updated_at timestamptz default now()`
   - *RLS:* Farmer can `INSERT` (own `farmer_id`) and `SELECT` own enquiries; Shopkeeper can `SELECT` and `UPDATE` status/reply/price for enquiries targeting their shop.

*Note on verified Bihar KVKs & initial seed shops:* Curated static directory of verified Bihar KVKs (Sabour Bhagalpur, Barh Patna, Manpur Gaya, Pusa/Saraiya Muzaffarpur, etc.) ships in lightweight TypeScript JSON (`< 20 KB`) so guest/offline users always have verified institutional contacts even before network or demo shop data loads.

---

## 6. UI/UX & Design System Specification

Synthesizing `ui-ux-pro-max`, `landing-page-design`, and `frontend-design`:
- **Visual Direction:** *Field-Ready Biophilic Agritech* — high-contrast outdoor readability on mobile phones, earthy agricultural clarity without generic SaaS neon gradients.
- **Color Palette (Flat surfaces, zero background gradients):**
  - Background: `#F0FDF4` (soft field mint) / Surface cards: `#FFFFFF` / Muted surface: `#E8F0F1`
  - Foreground text: `#14532D` (deep forest) & `#0F172A` (slate ink) / Muted text: `#475569`
  - Primary brand: `#15803D` (healthy leaf green, white text contrast > 5.1:1)
  - Primary CTA accent: `#A16207` (harvest gold, white text contrast > 4.8:1)
  - Borders: `#BBF7D0` (all four sides, never single-sided card borders)
  - Semantic status: Healthy `#15803D`, Uncertain/Caution `#B45309`, Danger/Disease `#DC2626`
- **Typography:** Single primary typeface **Manrope** (plus **Geist Mono** strictly for confidence percentages, energy scores, and dosage measurements). No italics, no weight `900`, strict Tailwind type scale (`text-xs` through `text-6xl`), `text-wrap: balance` on headings, no hyphens in UI copy.
- **Spacing & Radii:** Strict spacing steps (`4, 8, 12, 16, 24, 32, 48, 64, 80, 96 px`), minimum `44x44px` touch targets, nested corner radius formula (`inner = outer - gap`).
- **Icons & Motion:** Phosphor Icons (`@phosphor-icons/react`), `cubic-bezier(0.22, 1, 0.36, 1)` transitions (`transform` / `opacity` only), `prefers-reduced-motion` support, and a dedicated word-by-word **Tagline Reveal Section** on the landing page (*"Detect Early. Treat Smart. Save Your Harvest."*).
