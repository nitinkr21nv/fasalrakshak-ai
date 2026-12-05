# FasalRakshak AI — Phase 1 Research Report

**Tagline:** Detect Early. Treat Smart. Save Your Harvest.  
**Vertical:** AgriTech Bihar | **Stage:** Growing | **Target Persona:** Bihar farmers & local agricultural input shopkeepers  
**Language:** English-only web application

---

## 1. Target Users & Bihar Agricultural Context

### Primary Persona: Bihar Smallholder & Medium Farmers
- **Cropping systems:** Bihar spans rice-wheat, maize-potato, and horticultural belts (mango, banana, litchi, vegetables). Major diseases strike rapidly during high-humidity monsoon (Kharif) and foggy winter spells (Rabi).
- **Core pain points:**
  1. **Delayed or misidentified diagnosis:** Farmers often rely on visual guesswork or informal advice, leading to late intervention or wrong fungicide/insecticide purchases.
  2. **Over-application & chemical mismatch:** Uncalibrated spraying increases input cost, damages soil health, and leaves unsafe residues before harvest.
  3. **Connectivity & bandwidth constraints:** Rural blocks experience intermittent 3G/4G coverage; cloud-heavy image-upload apps stall in the field.
  4. **Fragmented local supply:** Even after identifying a disease, farmers do not know which nearby licensed dealer or Primary Agricultural Credit Society (PACS) actually stocks the recommended active ingredient or bio-agent, or where their district Krishi Vigyan Kendra (KVK) is located.

### Secondary Persona: Local Agricultural Input Shopkeepers
- Licensed seed, fertilizer, and plant-protection dealers across Bihar districts (e.g., Patna, Bhagalpur, Muzaffarpur, Gaya, Samastipur, Nalanda, Purnia) who need a lightweight way to publish real-time stock availability and respond to structured farmer enquiries tied to verified crop screenings.

---

## 2. Pretrained Model Audit (`sarang-sketch/sarox-agriDetect`)

We inspected the live Hugging Face repository `sarang-sketch/sarox-agriDetect` (revision `de3c41680441e3a4ba2be7398a338a87fc976e16`), including `README.md`, `config.json`, `class_names.json`, `calibration.json`, `export_report.json`, `metrics.json`, `training_report.txt`, `inference.py`, and the actual `model.onnx` binary downloaded to local cache (`D:\Agent\Cache\sarox-agriDetect\model.onnx`).

### 2.1 Architecture, Weights & Runtime Verification
| Property | Verified Finding |
|---|---|
| **Model name / version** | Sarox Plangton 2.0 (`sarang-sketch/sarox-agriDetect`) |
| **Backbone** | `timm/repvit_m0_9.dist_450e_in1k` (RepViT-M0.9, 4.77M parameters) |
| **ONNX file & size** | `model.onnx` (FP32, ONNX opset 20, fused BatchNorm/branches): **19,540,893 bytes (19.54 MB)** |
| **SHA-256 prefix** | `6eb6858fecc1a35e` (matches HF `X-Linked-ETag`) |
| **INT8 variant** | `export_report.json` documents an INT8 build (`5.58 MB`), not uploaded; flips **4.38%** of top-1 answers vs FP32 and explicitly sets **`"int8_recommended": false`**. Therefore we **must use FP32 `model.onnx`** and cache it locally via IndexedDB/Cache API. |
| **Input tensor** | `input`: `['batch', 3, 224, 224]` (`tensor(float)`) |
| **Output tensor** | `logits`: `['batch', 133]` (`tensor(float)`) |
| **Verified runtime** | Loaded and inspected locally with ONNX Runtime; CPU inference benchmarked at ~24–27.5 ms/image in Python, suitable for client-side ONNX Runtime Web (WASM / WebGL). |

### 2.2 Licensing & Attribution Audit
- **Weights & inference code:** **Apache-2.0**.
- **Training datasets:** Built from 22 public Kaggle datasets (e.g., `paddy-doctor` CC0, `wheat-plant-diseases` CC0, `plantdoc-dataset` CC0, `potato-disease-leaf-datasetpld` ODbL, `mango-leaf-disease-dataset` CC BY 4.0, `banana-disease-recognition-dataset` CC BY 4.0, `bananalsd` CC BY-SA 4.0, `caltech-101` CC0, `soil-environment-analysis-dataset` MIT, `describable-textures-dataset-dtd` MIT, and `emmarex/plantdisease` PlantVillage whose Kaggle copy lists no explicit license).
- **Implication:** Safe for open-source hackathon/educational use with clear attribution and an explicit non-commercial/source-license notice in our documentation.

### 2.3 Class Coverage & Bihar Crop Relevance
The model covers **133 classes** across **26 crops** and **6 plant organs** (`leaf`, `fruit`, `flower`, `stem`, `root`, `whole_plant`). Overall held-out test metrics (`13,882` labelled images: `10,787` field + `3,095` lab, plus `664` unknown images):
- **Top-1 / Top-3 Accuracy:** `94.59%` / `99.04%` (Macro-F1: `92.77%`; Field Macro-F1: `91.22%`, Lab Macro-F1: `98.72%`).
- **Auxiliary Marginal Accuracy:** Crop `99.39%`, Organ `99.15%`, Healthy-vs-Unhealthy `98.83%`.

**Bihar Priority Crops Supported:**
| Crop | Test Photos | Accuracy | Macro-F1 | Covered Conditions (from `class_names.json`) |
|---|---:|---:|---:|---|
| **Rice** | 1,699 | 92.6% | 93.0% | `bacterial_leaf_blight`, `bacterial_leaf_streak`, `bacterial_panicle_blight`, `blast`, `neck_blast`, `brown_spot`, `stem_borer_damage`, `downy_mildew`, `hispa`, `tungro`, `healthy` |
| **Wheat** | 1,754 | 86.7% | 83.8% | `aphid`, `stem_rust`, `wheat_blast`, `leaf_rust`, `common_root_rot`, `fusarium_head_blight`, `leaf_blight`, `powdery_mildew`, `mite`, `septoria`, `smut`, `stem_fly`, `tan_spot`, `yellow_rust`, `healthy` |
| **Maize** | 1,290 | 93.4% | 93.7% | `common_rust`, `gray_leaf_spot`, `leaf_blight`, `fall_armyworm`, `grasshopper`, `leaf_beetle`, `leaf_spot`, `streak_virus`, `healthy` |
| **Potato** | 625 | 98.4% | 99.0% | `early_blight`, `late_blight`, `healthy` |
| **Tomato** | 2,743 | 96.4% | 93.1% | 19 leaf & fruit classes (`early_blight`, `late_blight`, `bacterial_spot`, `leaf_mold`, `septoria_leaf_spot`, `spider_mites`, `target_spot`, `yellow_leaf_curl_virus`, `mosaic_virus`, `verticillium_wilt`, `anthracnose`, `blossom_end_rot`, etc.) |
| **Mango** | 596 | 100.0% | 100.0% | `anthracnose`, `bacterial_canker`, `cutting_weevil`, `die_back`, `gall_midge`, `powdery_mildew`, `sooty_mould`, `healthy` |
| **Banana** | 117 | 94.9% | 92.8% | `cordana`, `pestalotiopsis`, `black_sigatoka`, `yellow_sigatoka`, `insect_pest`, `moko_wilt`, `panama_wilt`, `healthy` |
| **Brinjal** | 209 | 97.1% | 97.1% | `insect_pest`, `leaf_spot`, `mosaic_virus`, `little_leaf`, `white_mold`, `wilt`, `healthy` |
| **Sugarcane** | 392 | 96.4% | 96.7% | `mosaic`, `red_rot`, `rust`, `yellow_leaf`, `bacterial_blight`, `healthy` |
| **Chilli** | 73 | 100.0% | 100.0% | `anthracnose`, `healthy` (fruit) |

**Model Blind Spots & Caveats:**
1. **Unsupported Bihar crops:** Litchi, Makhana, Gram/Lentil (pulses), and Mustard are **not** in the 26 trained crops. UI must display supported crops clearly and trigger the unknown/OOD gate or manual crop-advisory fallback cleanly.
2. **Weak / noisy classes:**
   - Flagged with `low_trust_reason` in `config.json`: `wheat|root|common_root_rot` (noisy source images), `cotton|whole_plant|diseased` (unspecified disease), `banana|leaf|yellow_sigatoka` (only 17 training photos).
   - Weakest F1 scores in test set: `wheat|leaf|tan_spot` (52.9% F1), `wheat|leaf|leaf_blight` (68.3% F1), `wheat|stem|stem_rust` (71.8% F1).
   - Flower, stem, and root classes have **no healthy examples**, so the model cannot certify stems/flowers/roots as healthy.
3. **No treatment capability:** `inference.py` explicitly states *"The model reports which TRAINED class a photo resembles. It never gives treatment or pesticide advice."*

### 2.4 Preprocessing & Uncertainty Quantification Math (Exact Parity Spec)
From `config.json`, `calibration.json`, and `inference.py`:
1. **Image validation:** Reject empty images, `> 40,000,000` pixels, or aspect ratio `> 20:1`.
2. **Preprocessing:**
   - Apply EXIF orientation transpose.
   - Composite alpha transparency onto white `(255, 255, 255)` RGB.
   - Resize shorter side to `256` px (bilinear), preserving aspect ratio.
   - Center crop `224 x 224` (`top = round((nh - 224)/2)`, `left = round((nw - 224)/2)`).
   - Scale `[0, 255] -> [0, 1]`, normalize `(x - mean) / std` with `mean = [0.485, 0.456, 0.406]`, `std = [0.229, 0.224, 0.225]`, output `float32` NCHW `[1, 3, 224, 224]`.
3. **Temperature scaling:** $T = 1.4106022200092363$. Probabilities $p = \text{softmax}(z / T)$. Reduces Expected Calibration Error (ECE) from `0.0224` to `0.0061`.
4. **Energy-based unknown-photo gate:**
   $$E(z) = -T \cdot \log \sum_{k=1}^{133} \exp\left(\frac{z_k}{T}\right)$$
   If $E(z) > -9.7252836227417$, return `status = "unknown"` (rejects `99.70%` of unrelated test photos; turns away ~5% of genuine plant photos as a safety margin).
5. **Abstention rule:**
   If $\max_k p_k < 0.80$ (`abstain_threshold = 0.8`), return `status = "uncertain"`. On held-out test data, `89.42%` of photos were answered with only `1.76%` error (`error_upper_95 = 0.0192 <= 0.02` Clopper-Pearson bound).
6. **Split conformal prediction ($\alpha = 0.05$):**
   `possible_conditions_95` includes every trained class with $p_k \ge 0.27693629264831543$ (capped at 10). Achieves `95.87%` empirical coverage with `1.03` mean set size.
7. **Whole-plant multi-photo fusion (`assess_plant`):**
   Combines multiple photos of one plant (excluding `unknown` photos) via product-of-experts on crop marginal probabilities ($A = \sum_c \prod_i P(c|x_i)$; flags `inconsistent` if $A < 0.1$), noisy-OR over condition probabilities $1 - \prod_i (1 - P(d|x_i, \text{crop}))$, and joint healthy probability $\prod_i P(\text{healthy}|x_i, \text{crop})$.

---

## 3. Credible Bihar Agricultural Guidance & Dealer Ecosystem

### 3.1 Institutional Guidance Sources
- **ICAR & Bihar Agricultural University (BAU), Sabour (Bhagalpur):** Publishes Bihar-specific package of practices for Rice (e.g., *Sabour Deep*, *Sabour Shree*, *Bhagalpur Katarni*; Carbendazim seed treatment @ 2 g/kg, Zinc Sulphate $\text{ZnSO}_4$ @ 25 kg/ha, BLB/Blast/Sheath Blight management), Wheat (*Sabour Shreshtha*, *Sabour Nirjal*, *Sabour Samridhi*; Carboxin/Vitavax @ 2.5 g/kg for loose smut, zero-tillage), Maize (*Sabour Shankar Makka-1/2*, *DHM-117*; Thiram/Captan @ 3 g/kg), Potato (prophylactic Mancozeb @ 2.5 g/L, Metalaxyl for foggy Late Blight), Mango (Wettable Sulphur 0.2% for powdery mildew, Carbendazim/Mancozeb for anthracnose, pruning malformed panicles), and Banana (tissue-culture suckers, Carbendazim 0.1% soil drench for wilt, vector control for BBTV).
- **Dr. Rajendra Prasad Central Agricultural University (RPCAU), Pusa (Samastipur / Muzaffarpur):** Regional horticulture & field crop advisories across North Bihar.
- **Krishi Vigyan Kendras (KVKs):** District-level soil testing, seed distribution, and plant clinic verification (e.g., KVK Sabour in Bhagalpur, KVK Barh in Patna, KVK Manpur & KVK Amas in Gaya, KVK Saraiya/Turki in Muzaffarpur).
- **Bihar State Agriculture Portals:** Department of Agriculture Bihar (`biharkrishi.in`), **OFMAS** (`ofmas.bihar.gov.in`) for registered machinery/input dealer directories, **BADC** (Bihar State Seed Corporation), and **PACS** (Primary Agricultural Credit Societies) at block level.

### 3.2 Existing Platforms & Competitive Gap Analysis
| Platform | Strengths | Gaps for Bihar Farmers |
|---|---|---|
| **Plantix** | Broad global crop recognition, active community | Cloud-dependent image upload (weak in low-connectivity fields), opaque confidence without conformal sets/abstention, generic rather than Bihar KVK-linked dealer stock & enquiry workflow |
| **Kisan Suvidha / mKisan** | Weather, mandi prices, registered dealer lists | Static directory (no live product availability or crop-report-linked enquiry), no client-side visual screening or recovery tracking |
| **e-NAM** | Live mandi trade & arrival prices | Post-harvest marketing only; no field diagnosis or input guidance |
| **BAU Sabour / Bihar Krishi** | Authoritative local varieties & advisories | Fragmented portals; lacks instant offline camera screening tied to local shop enquiries and recovery logs |

### 3.3 Core Innovation in FasalRakshak AI
1. **Honest On-Device Conformal AI:** Runs full FP32 RepViT-M0.9 locally in the browser (zero image upload, works offline after first model cache), exposing calibrated confidence, energy-based OOD rejection, abstention, and 95% conformal candidate sets instead of reckless overconfident guesses.
2. **Deterministic Contextual Safety Engine (No LLM Hallucination):** Combines the ONNX prediction + conformal set + user context (crop stage, weather/fog/rain, symptom spread) into deterministic, ICAR/BAU-grounded IPM-first treatment steps, exact safety precautions, and explicit KVK escalation when `unknown`, `uncertain`, or `low_trust_reason` occurs.
3. **Closed-Loop Recovery & Local Bihar Shop Marketplace:** Connects a farmer's saved screening report directly to **Recovery Tracking** (follow-up scans over days 3–14) and **Local Shop Enquiries** (verified Bihar dealers & PACS-style shops on Leaflet map with live stock status).

---

## 4. Model Delivery & Repository Constraint Feasibility

- **GitHub constraint:** Public repository strictly `< 10 MB` (target `< 5 MB`), single `main` branch, **never commit model weights**.
- **Model CORS & delivery verification:**
  - Direct `curl` inspection showed Hugging Face `resolve/main/model.onnx` echoes `Access-Control-Allow-Origin` and redirects to Xet CDN (`Access-Control-Allow-Origin: *`).
  - **Recommended delivery:** Build-time download script (`scripts/fetch-model.mjs`) pulls pinned `model.onnx` (`de3c41680441e3a4ba2be7398a338a87fc976e16`) into gitignored `public/models/model.onnx` during local dev and Vercel build (`dist/models/model.onnx`), with fallback to the pinned HF URL. Browser caches the 19.54 MB file in IndexedDB / Cache API so returning farmers run **100% offline** at zero recurring server cost.
- **Technical risks & mitigations:**
  1. *Browser vs Python bilinear resize parity:* Canvas `drawImage` bilinear filtering differs slightly from Pillow `Image.BILINEAR`. Mitigation: Implement crisp multi-step or bilinear pixel resampling on `ImageData` and test Parity against Python `inference.py` logits on sample crop images.
  2. *Initial 19.5 MB model download on slow 3G:* Mitigation: Show a clear progress bar with resume/cache indicator, keep landing page & shop/KVK directories ultra-lightweight (`< 500 KB` JS/CSS initial load), and lazy-load `onnxruntime-web` + `model.onnx` when entering the Screener or clicking "Enable Offline AI".
  3. *Agronomic safety:* Mitigation: Display clear "Screening Assistant — Not a Substitute for KVK Agronomist" banner, prioritize cultural/mechanical IPM before chemical sprays, and block chemical dosage display when the model returns `unknown` or `uncertain`.
