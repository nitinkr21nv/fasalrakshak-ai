import type { ContextualQuestion, TreatmentOption } from '../../types/crop';

export interface AgronomicEntry {
  key: string;
  crop: string;
  conditionLabel: string;
  pathogenType: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutrient' | 'healthy' | 'advisory';
  isHighRiskOrViral?: boolean;
  summary: string;
  immediateActions: string[];
  treatments: TreatmentOption[];
  preventiveMeasures: string[];
  safetyWarnings: string[];
  supplierKeywords: string[];
  followUpQuestions: ContextualQuestion[];
}

export const BIHAR_AGRONOMY_REGISTRY: Record<string, AgronomicEntry> = {
  'rice|leaf|bacterial_leaf_blight': {
    key: 'rice|leaf|bacterial_leaf_blight',
    crop: 'rice',
    conditionLabel: 'Bacterial Leaf Blight (BLB)',
    pathogenType: 'bacterial',
    summary:
      'Water-soaked yellow-to-white stripes spreading downward from leaf tips indicate possible Bacterial Leaf Blight, common in standing Kharif paddy.',
    immediateActions: [
      'Drain excess standing water from the paddy field and allow intermittent drying for 2 to 3 days.',
      'Hold off any nitrogen (urea) top-dressing immediately, as excess nitrogen accelerates bacterial spread.',
      'Prevent irrigation water from flowing directly from affected plots into healthy neighbouring plots.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Water & Nitrogen Regulation',
        activeIngredient: 'Intermittent field drainage + balanced potash',
        dosageNote: 'Stop urea top-dressing until leaf symptoms stabilize.',
        timingNote: 'Apply immediately upon spotting water-soaked tip streaks.',
        sourceRef: 'ICAR / BAU Sabour Paddy Package of Practices',
      },
      {
        category: 'chemical_safe',
        title: 'Copper-Based Bactericide (Consult KVK / Dealer)',
        activeIngredient: 'Copper Oxychloride or Streptocycline (verified label rate only)',
        dosageNote: 'Confirm exact formulation label dose with your district KVK or licensed dealer before spraying.',
        timingNote: 'Spray in cool morning or late afternoon hours; avoid spraying right before rain.',
        sourceRef: 'ICAR Plant Protection Advisory',
      },
    ],
    preventiveMeasures: [
      'Prefer BLB-tolerant varieties recommended for Bihar (e.g., Sabour Shree, IR-64, Ajaya) in the next Kharif cycle.',
      'Treat paddy seeds before nursery sowing with Carbendazim @ 2 g/kg seed and apply Zinc Sulphate @ 25 kg/ha if zinc deficiency appears.',
    ],
    safetyWarnings: [
      'Avoid indiscriminate antibiotic sprays; use only licensed agricultural formulations.',
      'Wear gloves and mask during spraying and keep livestock away from freshly sprayed bunds.',
    ],
    supplierKeywords: ['Copper Oxychloride', 'Zinc Sulphate', 'Potash', 'Sabour Shree seed'],
    followUpQuestions: [
      {
        id: 'ooze_check',
        prompt: 'If you cut a fresh leaf tip and dip it in clean water in a glass, do you see milky bacterial ooze streaming out?',
        rationale: 'Bacterial ooze distinguishes BLB from nitrogen burn or physiological tip drying.',
        options: [
          { value: 'yes_ooze', label: 'Yes, milky streaks appear in water' },
          { value: 'no_ooze', label: 'No ooze, tips look dry or papery' },
          { value: 'not_checked', label: 'Have not checked yet' },
        ],
      },
      {
        id: 'urea_recent',
        prompt: 'Did you apply urea top-dressing within the past 10 days?',
        rationale: 'Recent heavy nitrogen application strongly fuels bacterial leaf blight outbreaks.',
        options: [
          { value: 'yes_urea', label: 'Yes, applied recently' },
          { value: 'no_urea', label: 'No recent urea' },
        ],
      },
    ],
  },

  'rice|leaf|blast': {
    key: 'rice|leaf|blast',
    crop: 'rice',
    conditionLabel: 'Rice Blast',
    pathogenType: 'fungal',
    summary:
      'Diamond or spindle-shaped spots with grey centers and brown margins indicate possible Rice Blast, favored by humid nights and heavy dew.',
    immediateActions: [
      'Avoid draining the field completely if the crop is at panicle initiation, but avoid excessive nitrogen.',
      'Remove heavily infected weed hosts along field bunds.',
      'Inspect panicle necks carefully so neck blast does not develop unnoticed.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Sanitation & Nitrogen Moderation',
        activeIngredient: 'Split nitrogen management + bund weed removal',
        dosageNote: 'Pause nitrogen top-dressing until lesions dry out.',
        timingNote: 'Immediate field sanitation.',
        sourceRef: 'BAU Sabour Rice Advisory',
      },
      {
        category: 'chemical_safe',
        title: 'Targeted Blast Fungicide',
        activeIngredient: 'Tricyclazole or Azoxystrobin-based fungicide',
        dosageNote: 'Verify exact brand concentration and water volume with licensed dealer or KVK.',
        timingNote: 'Critical if crop is approaching booting/flowering to protect panicle necks.',
        sourceRef: 'ICAR Rice Protection Guidelines',
      },
    ],
    preventiveMeasures: [
      'Treat seeds before nursery sowing with Carbendazim @ 2 g/kg of seed.',
      'Avoid dense planting and maintain clean bunds across seasons.',
    ],
    safetyWarnings: [
      'Observe the Pre-Harvest Interval (PHI) on the fungicide label if the crop is nearing maturity.',
    ],
    supplierKeywords: ['Tricyclazole', 'Carbendazim', 'Sabour Deep seed'],
    followUpQuestions: [
      {
        id: 'neck_check',
        prompt: 'Do you also see dark brown or black lesions on the stem neck just below the panicle (earhead)?',
        rationale: 'Neck blast causes severe chaffy grain loss and requires urgent protection.',
        options: [
          { value: 'neck_yes', label: 'Yes, panicle neck is darkening' },
          { value: 'leaf_only', label: 'Only on leaves so far' },
        ],
      },
    ],
  },

  'rice|leaf|brown_spot': {
    key: 'rice|leaf|brown_spot',
    crop: 'rice',
    conditionLabel: 'Rice Brown Spot',
    pathogenType: 'fungal',
    summary:
      'Oval dark-brown lesions with a yellow halo often signal Brown Spot, frequently linked to potassium or zinc nutrient stress in Bihar soils.',
    immediateActions: [
      'Check soil moisture and nutrient balance, especially potassium and zinc availability.',
      'Remove severely blighted lower leaves near bunds if practical.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Micronutrient & Balanced Fertilizer Correction',
        activeIngredient: 'Zinc Sulphate (ZnSO4) + Potash correction',
        dosageNote: 'BAU Sabour recommends Zinc Sulphate @ 25 kg/ha in zinc-deficient Bihar paddy soils.',
        timingNote: 'Apply based on soil health card or KVK soil test.',
        sourceRef: 'ICAR / BAU Sabour Paddy Advisory',
      },
      {
        category: 'chemical_safe',
        title: 'Contact / Systemic Fungicide',
        activeIngredient: 'Mancozeb or Propiconazole (label-verified dose)',
        dosageNote: 'Confirm exact label dosage at your local licensed dealer.',
        timingNote: 'Only if spread exceeds patchy spots during humid weather.',
        sourceRef: 'ICAR Crop Protection Guide',
      },
    ],
    preventiveMeasures: [
      'Adopt seed treatment with Carbendazim @ 2 g/kg seed before next sowing.',
      'Maintain balanced NPK + Zinc fertilization.',
    ],
    safetyWarnings: ['Do not mix incompatible foliar nutrients and pesticides without label confirmation.'],
    supplierKeywords: ['Zinc Sulphate', 'Mancozeb', 'MOP Potash'],
    followUpQuestions: [
      {
        id: 'soil_zinc',
        prompt: 'Have you applied Zinc Sulphate (ZnSO4) in this plot this season?',
        rationale: 'Brown spot flares up severely in zinc-deficient and moisture-stressed paddy.',
        options: [
          { value: 'zinc_no', label: 'No zinc applied this season' },
          { value: 'zinc_yes', label: 'Yes, applied basal zinc' },
        ],
      },
    ],
  },

  'wheat|leaf|yellow_rust': {
    key: 'wheat|leaf|yellow_rust',
    crop: 'wheat',
    conditionLabel: 'Wheat Yellow Rust (Stripe Rust)',
    pathogenType: 'fungal',
    summary:
      'Yellow-orange powdery pustules arranged in narrow stripes along leaf veins indicate possible Yellow Rust, which spreads rapidly in cool, misty Rabi weather.',
    immediateActions: [
      'Inspect neighbouring rows early in the morning to see if yellow powder rubs onto fingers.',
      'Avoid unnecessary irrigation during active rust spread if soil moisture is adequate.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Triazole Fungicide (Verify with KVK)',
        activeIngredient: 'Propiconazole or Tebuconazole formulation',
        dosageNote: 'Use strictly the label-approved dilution confirmed by your nearest KVK or licensed dealer.',
        timingNote: 'Spot-treat early infection pockets before pustules spread across the entire plot.',
        sourceRef: 'ICAR-IIWBR / BAU Sabour Wheat Advisory',
      },
    ],
    preventiveMeasures: [
      'Sow BAU Sabour recommended varieties (Sabour Shreshtha, Sabour Samridhi, Sabour Nirjal) in timely mid-November windows.',
      'Adopt zero-tillage wheat sowing post-rice to strengthen crop vigor.',
    ],
    safetyWarnings: ['Do not spray close to grain hardening/harvest; respect label Pre-Harvest Interval.'],
    supplierKeywords: ['Propiconazole', 'Tebuconazole', 'Sabour Samridhi wheat seed'],
    followUpQuestions: [
      {
        id: 'powder_rub',
        prompt: 'When you gently wipe the yellow stripes with a white tissue or finger, does yellow-orange dust come off?',
        rationale: 'Powdery spore dust confirms rust pustules vs frost or nutrient yellowing.',
        options: [
          { value: 'yes_dust', label: 'Yes, yellow-orange dust rubs off' },
          { value: 'no_dust', label: 'No dust, leaf is just pale yellow' },
        ],
      },
    ],
  },

  'wheat|leaf|leaf_rust': {
    key: 'wheat|leaf|leaf_rust',
    crop: 'wheat',
    conditionLabel: 'Wheat Brown / Leaf Rust',
    pathogenType: 'fungal',
    summary:
      'Scattered round orange-brown pustules on upper leaf surfaces indicate possible Wheat Leaf Rust.',
    immediateActions: [
      'Scout shaded lower and middle leaves across 4 to 5 spots in the field.',
      'Avoid excessive late nitrogen applications.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Targeted Rust Fungicide',
        activeIngredient: 'Propiconazole or Mancozeb (per label)',
        dosageNote: 'Consult KVK or licensed dealer for exact foliar spray dilution.',
        timingNote: 'Prioritize protection of the flag leaf during earhead emergence.',
        sourceRef: 'ICAR / BAU Sabour Wheat Advisory',
      },
    ],
    preventiveMeasures: [
      'Treat seed with Carboxin / Vitavax @ 2.5 g/kg seed against seed-borne smuts and select rust-tolerant Bihar varieties.',
    ],
    safetyWarnings: ['Respect pre-harvest waiting periods during grain filling.'],
    supplierKeywords: ['Propiconazole', 'Mancozeb', 'Carboxin seed treatment'],
    followUpQuestions: [
      {
        id: 'flag_leaf',
        prompt: 'Has the rust reached the topmost flag leaf yet?',
        rationale: 'Protecting the flag leaf is critical because it drives grain filling.',
        options: [
          { value: 'flag_yes', label: 'Yes, top flag leaf has spots' },
          { value: 'lower_only', label: 'Still on lower leaves only' },
        ],
      },
    ],
  },

  'maize|leaf|leaf_blight': {
    key: 'maize|leaf|leaf_blight',
    crop: 'maize',
    conditionLabel: 'Maize Leaf Blight (MLB / Turcicum)',
    pathogenType: 'fungal',
    summary:
      'Long cigar-shaped tan or grey-green lesions along maize leaves point toward Maize Leaf Blight.',
    immediateActions: [
      'Ensure field drainage channels are clear to prevent waterlogging during Kharif showers.',
      'Remove heavily blighted lower leaves near soil level if feasible.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Drainage & Residue Hygiene',
        activeIngredient: 'Field drainage + crop debris removal',
        dosageNote: 'Prevent standing water around lower stalks.',
        timingNote: 'Immediate.',
        sourceRef: 'BAU Sabour Maize Package of Practices',
      },
      {
        category: 'chemical_safe',
        title: 'Protectant / Systemic Fungicide',
        activeIngredient: 'Mancozeb or Azoxystrobin + Difenoconazole (label rate)',
        dosageNote: 'Confirm exact spray volume per acre with KVK or licensed agro-dealer.',
        timingNote: 'Most effective before lesions reach the cob leaf.',
        sourceRef: 'ICAR Maize Advisory',
      },
    ],
    preventiveMeasures: [
      'Use BAU Sabour hybrids (Sabour Shankar Makka-1, Sabour Shankar Makka-2, DHM-117) and treat seeds with Thiram or Captan @ 3 g/kg.',
    ],
    safetyWarnings: ['Wear eye protection and long sleeves when spraying tall maize canopies.'],
    supplierKeywords: ['Mancozeb', 'Thiram seed treatment', 'DHM-117 maize seed'],
    followUpQuestions: [
      {
        id: 'cob_leaf',
        prompt: 'Are lesions already present on the leaves next to the developing cob?',
        rationale: 'Cob-level blight directly reduces grain weight.',
        options: [
          { value: 'cob_yes', label: 'Yes, near cob level' },
          { value: 'lower_only', label: 'Only on lower leaves' },
        ],
      },
    ],
  },

  'maize|leaf|fall_armyworm': {
    key: 'maize|leaf|fall_armyworm',
    crop: 'maize',
    conditionLabel: 'Maize Fall Armyworm (FAW)',
    pathogenType: 'pest',
    summary:
      'Ragged window-pane feeding holes and sawdust-like frass inside the central whorl indicate possible Fall Armyworm infestation.',
    immediateActions: [
      'Inspect the central whorl of 20 plants across the plot during early morning or dusk.',
      'Hand-crush visible egg masses and small larvae on early-stage plants; apply dry sand or ash into whorls in small plots as an immediate mechanical barrier.',
    ],
    treatments: [
      {
        category: 'biological',
        title: 'Neem / Bio-Pesticide Whorl Application',
        activeIngredient: 'Azadirachtin (Neem oil) or Metarhizium / Bacillus thuringiensis',
        dosageNote: 'Direct spray nozzle into the central leaf whorl per label instructions.',
        timingNote: 'Best for early larval stages (1st to 3rd instar).',
        sourceRef: 'ICAR-IIMR Fall Armyworm IPM Advisory',
      },
      {
        category: 'chemical_safe',
        title: 'Targeted Whorl Larvicide (If threshold exceeded)',
        activeIngredient: 'Emamectin Benzoate or Spinetoram (confirm with KVK)',
        dosageNote: 'Verify exact dose and safety gear with your KVK or licensed dealer.',
        timingNote: 'Spray only into whorls when >10% plants show fresh damage.',
        sourceRef: 'ICAR-IIMR / Bihar Agriculture Advisory',
      },
    ],
    preventiveMeasures: [
      'Install pheromone traps (4–5 per acre) after sowing to catch early male moths.',
      'Intercrop maize with pulses where feasible and keep fields weed-free.',
    ],
    safetyWarnings: ['Avoid broad-spectrum pyrethroids that kill natural parasitic wasps.'],
    supplierKeywords: ['Neem Azadirachtin', 'Emamectin Benzoate', 'FAW pheromone trap'],
    followUpQuestions: [
      {
        id: 'whorl_frass',
        prompt: 'Do you see wet sawdust-like excreta (frass) inside the central maize whorl?',
        rationale: 'Whorl frass confirms active larval feeding rather than old grasshopper damage.',
        options: [
          { value: 'yes_frass', label: 'Yes, fresh frass inside whorl' },
          { value: 'no_frass', label: 'No frass, only dry edge bites' },
        ],
      },
    ],
  },

  'potato|leaf|late_blight': {
    key: 'potato|leaf|late_blight',
    crop: 'potato',
    conditionLabel: 'Potato Late Blight',
    pathogenType: 'fungal',
    summary:
      'Dark water-soaked black-brown lesions on leaves/stems (often with white downy growth underneath in foggy weather) strongly warn of Potato Late Blight.',
    immediateActions: [
      'Act quickly: in foggy, humid Bihar winter spells, Late Blight can collapse foliage within days.',
      'Stop overhead or excess irrigation immediately and ensure ridges are well-earthed up to shield tubers.',
      'Uproot and bury isolated severely blighted haulms away from the field.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Prophylactic / Systemic Blight Protection',
        activeIngredient: 'Mancozeb (prophylactic @ 2.5 g/L) or Metalaxyl-M formulation (if active)',
        dosageNote: 'BAU Sabour cites Mancozeb @ 2.5 g/L prophylactically; confirm systemic Metalaxyl brand dose with KVK/dealer.',
        timingNote: 'Urgent during foggy winter mornings; repeat only at label intervals.',
        sourceRef: 'BAU Sabour / CPRI Potato Advisory',
      },
    ],
    preventiveMeasures: [
      'Use certified disease-free seed tubers and rotate potato with non-solanaceous crops.',
      'Cut haulms 10 to 14 days before digging if blight appears late, preventing tuber rot.',
    ],
    safetyWarnings: [
      'Never leave infected foliage piled near irrigation channels or next season seed lots.',
    ],
    supplierKeywords: ['Mancozeb', 'Metalaxyl Mancozeb', 'Cymoxanil'],
    followUpQuestions: [
      {
        id: 'white_fuzz',
        prompt: 'Early in the morning, is there a faint white powdery ring on the underside of the dark leaf spots?',
        rationale: 'Underside white sporulation separates Late Blight from Early Blight.',
        options: [
          { value: 'yes_white', label: 'Yes, white growth underneath' },
          { value: 'concentric', label: 'No, dry concentric target rings' },
        ],
      },
    ],
  },

  'potato|leaf|early_blight': {
    key: 'potato|leaf|early_blight',
    crop: 'potato',
    conditionLabel: 'Potato Early Blight',
    pathogenType: 'fungal',
    summary:
      'Dry dark spots with concentric target-board rings on older lower potato leaves indicate possible Early Blight.',
    immediateActions: [
      'Remove heavily yellowed lower leaves touching wet soil.',
      'Maintain steady balanced nutrition, as nitrogen/potassium stress worsens Early Blight.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Protectant Foliar Fungicide',
        activeIngredient: 'Mancozeb (@ 2.5 g/L water) or Chlorothalonil (label rate)',
        dosageNote: 'BAU Sabour standard prophylactic rate for Mancozeb is 2.5 g/L; verify tank mix with dealer.',
        timingNote: 'Apply if lesions begin moving above lower canopy.',
        sourceRef: 'BAU Sabour Potato Package of Practices',
      },
    ],
    preventiveMeasures: [
      'Rotate out of potato/tomato for at least 2 seasons and clear crop residue after harvest.',
    ],
    safetyWarnings: ['Respect pre-harvest intervals before tuber digging.'],
    supplierKeywords: ['Mancozeb', 'Potash fertilizer'],
    followUpQuestions: [],
  },

  'mango|leaf|powdery_mildew': {
    key: 'mango|leaf|powdery_mildew',
    crop: 'mango',
    conditionLabel: 'Mango Powdery Mildew',
    pathogenType: 'fungal',
    summary:
      'White powdery fungal coating on young mango leaves and flower panicles causes blossom and young fruit drop.',
    immediateActions: [
      'Inspect flowering panicles immediately, as mildew spreads rapidly during cloudy February–March mornings.',
      'Prune overcrowded shaded twigs after harvest to improve orchard airflow.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Wettable Sulphur Application',
        activeIngredient: 'Wettable Sulphur (0.2% spray concentration)',
        dosageNote: 'BAU Sabour recommends Wettable Sulphur 0.2% (2 g/L water) at pre-flowering / early panicle stage.',
        timingNote: 'Avoid spraying Wettable Sulphur during peak midday heat (>35°C) to prevent leaf scorch.',
        sourceRef: 'BAU Sabour Mango Advisory',
      },
    ],
    preventiveMeasures: [
      'Schedule orchard sanitation and dead-twig pruning before winter flowering.',
    ],
    safetyWarnings: ['Do not mix sulphur with oil-based sprays within 14 days.'],
    supplierKeywords: ['Wettable Sulphur 80% WP', 'Hexaconazole'],
    followUpQuestions: [],
  },

  'mango|leaf|anthracnose': {
    key: 'mango|leaf|anthracnose',
    crop: 'mango',
    conditionLabel: 'Mango Anthracnose',
    pathogenType: 'fungal',
    summary:
      'Dark sunken irregular spots on leaves, twigs, and young fruits indicate possible Mango Anthracnose, common during humid rains.',
    immediateActions: [
      'Prune and burn dead or die-back twigs below the orchard canopy.',
      'Collect fallen infected blossoms and fruitlets from orchard soil.',
    ],
    treatments: [
      {
        category: 'chemical_safe',
        title: 'Orchard Fungicide Spray',
        activeIngredient: 'Carbendazim or Mancozeb (confirm label concentration)',
        dosageNote: 'Verify exact orchard tree volume and label dose with KVK Sabour or licensed dealer.',
        timingNote: 'During rainy spells or early fruit set.',
        sourceRef: 'BAU Sabour Mango Management',
      },
    ],
    preventiveMeasures: [
      'Keep tree canopies open through annual post-harvest pruning.',
    ],
    safetyWarnings: ['Do not spray close to mango harvest; follow Pre-Harvest Interval strictly.'],
    supplierKeywords: ['Carbendazim', 'Mancozeb', 'Copper Oxychloride'],
    followUpQuestions: [],
  },

  'banana|whole_plant|panama_wilt': {
    key: 'banana|whole_plant|panama_wilt',
    crop: 'banana',
    conditionLabel: 'Banana Panama Wilt (Fusarium Wilt)',
    pathogenType: 'fungal',
    isHighRiskOrViral: true,
    summary:
      'Yellowing of older outer leaves and splitting at the pseudostem base indicate possible Panama Wilt, a soil-borne fungal vascular disease.',
    immediateActions: [
      'Isolate the affected clump immediately: do not move soil, irrigation water, or tools from this clump to healthy plants.',
      'Never take suckers from an infected mat for replanting.',
      'Contact your district KVK plant clinic to confirm vascular browning before replanting.',
    ],
    treatments: [
      {
        category: 'biological',
        title: 'Soil Bio-Suppression (Early / Neighbouring Mats)',
        activeIngredient: 'Trichoderma viride / Pseudomonas fluorescens enriched compost',
        dosageNote: 'Apply around healthy neighbouring plants to protect root zones.',
        timingNote: 'Immediate preventive drenching for adjacent healthy mats.',
        sourceRef: 'ICAR-NRCB / BAU Sabour Banana Advisory',
      },
      {
        category: 'chemical_safe',
        title: 'Targeted Root-Zone Drench (Early Symptom Only)',
        activeIngredient: 'Carbendazim (0.1% soil drench)',
        dosageNote: 'BAU Sabour cites Carbendazim 0.1% (1 g/L water) soil drench upon early observation; severely wilted mats must be uprooted and destroyed.',
        timingNote: 'Early observation only; verify with KVK.',
        sourceRef: 'BAU Sabour Banana Package of Practices',
      },
    ],
    preventiveMeasures: [
      'Plant only certified tissue-culture disease-free suckers.',
      'Improve field drainage and disinfect cutting tools between mats.',
    ],
    safetyWarnings: ['Soil remains infested for years; do not replant susceptible banana varieties in the same pit without KVK guidance.'],
    supplierKeywords: ['Trichoderma viride', 'Carbendazim', 'Tissue culture banana'],
    followUpQuestions: [],
  },
};

export const UNSUPPORTED_CROP_GUIDANCE: Record<string, AgronomicEntry> = {
  litchi: {
    key: 'unsupported|litchi',
    crop: 'litchi',
    conditionLabel: 'Litchi Advisory (Muzaffarpur / North Bihar)',
    pathogenType: 'advisory',
    summary:
      'Litchi is outside the 26-crop visual AI training set. Use this verified North Bihar agronomic checklist and consult KVK Saraiya (Muzaffarpur) / NRC Litchi for photo verification.',
    immediateActions: [
      'Check young flushes for velvety brown-rusty patches on leaf undersides (Litchi Erinose Mite) and check developing fruits for pinhole entry near the stalk (Litchi Fruit Borer).',
      'Prune and burn infested curled shoots immediately after harvest.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Post-Harvest Pruning & Orchard Hygiene',
        activeIngredient: 'Mechanical pruning + orchard floor sanitation',
        dosageNote: 'Remove infested terminal shoots in June–July to break mite and borer cycles.',
        timingNote: 'Immediate sanitation if isolated; full pruning post-harvest.',
        sourceRef: 'RPCAU Pusa / ICAR-NRC Litchi Advisory',
      },
    ],
    preventiveMeasures: [
      'Keep orchard basins weeded and maintain light irrigation during dry fruit-filling weeks to reduce fruit cracking.',
    ],
    safetyWarnings: ['Never spray unverified pesticides on ripening litchi panicles due to pollinator (honeybee) safety and residue limits.'],
    supplierKeywords: ['Neem oil', 'Wettable Sulphur', 'Boron micronutrient'],
    followUpQuestions: [
      {
        id: 'litchi_symptom',
        prompt: 'Which symptom best matches your litchi tree?',
        rationale: 'Helps separate Erinose Mite from Fruit Borer or physiological fruit cracking.',
        options: [
          { value: 'velvet_leaves', label: 'Curling leaves with brown velvety growth underneath' },
          { value: 'fruit_borer', label: 'Small hole or worm near fruit stalk' },
          { value: 'fruit_crack', label: 'Fruits splitting/cracking on tree' },
        ],
      },
    ],
  },
  makhana: {
    key: 'unsupported|makhana',
    crop: 'makhana',
    conditionLabel: 'Makhana (Fox Nut) Advisory',
    pathogenType: 'advisory',
    summary:
      'Makhana is not in the visual AI model. Because makhana grows in aquatic ponds and shallow fields across Mithila/Kosi, chemical sprays can harm aquatic life.',
    immediateActions: [
      'Inspect floating circular leaves for brown spot lesions or aphid colonies.',
      'Maintain clean pond water exchange and avoid excessive urea broadcasting into standing water.',
    ],
    treatments: [
      {
        category: 'biological',
        title: 'Aquatic-Safe Neem / Cultural Management',
        activeIngredient: 'Neem-based botanical (only when explicitly cleared by KVK for pond/field system)',
        dosageNote: 'Consult KVK Purnia / Darbhanga before applying any plant protection agent in water.',
        timingNote: 'Avoid spraying before heavy rain.',
        sourceRef: 'ICAR-RCER / RPCAU Pusa Makhana Advisory',
      },
    ],
    preventiveMeasures: ['Use healthy selected seed stock (e.g., Swarna Vaidehi / Sabour Makhana-1).'],
    safetyWarnings: ['Never dump synthetic insecticides directly into fish-integrated makhana ponds.'],
    supplierKeywords: ['Sabour Makhana-1 seed', 'Neem formulation'],
    followUpQuestions: [],
  },
  pulses_gram_lentil: {
    key: 'unsupported|pulses_gram_lentil',
    crop: 'pulses_gram_lentil',
    conditionLabel: 'Bihar Pulses (Gram / Lentil / Arhar) Advisory',
    pathogenType: 'advisory',
    summary:
      'Gram, lentil, and pigeonpea (arhar) are outside the visual AI model. Common Bihar pulse issues include Fusarium wilt, root rot, and pod borer.',
    immediateActions: [
      'Uproot wilting plants and slice the lower stem lengthwise: brown vascular streaks indicate Fusarium Wilt.',
      'Ensure fields have zero waterlogging, especially in Tal and Diara belts.',
    ],
    treatments: [
      {
        category: 'biological',
        title: 'Trichoderma Soil & Seed Protection',
        activeIngredient: 'Trichoderma viride bio-agent',
        dosageNote: 'Use for seed treatment or soil enrichment before next sowing.',
        timingNote: 'Preventive protection for neighbouring rows.',
        sourceRef: 'BAU Sabour Pulses Advisory',
      },
    ],
    preventiveMeasures: ['Install pheromone traps and bird perches for gram pod borer (Helicoverpa) at flowering.'],
    safetyWarnings: ['Avoid spraying during peak bee foraging hours in flowering pulse fields.'],
    supplierKeywords: ['Trichoderma viride', 'Rhizobium culture', 'Pheromone trap'],
    followUpQuestions: [],
  },
  mustard: {
    key: 'unsupported|mustard',
    crop: 'mustard',
    conditionLabel: 'Mustard (Rabi Oilseed) Advisory',
    pathogenType: 'advisory',
    summary:
      'Mustard is outside the visual AI model. Major Bihar Rabi risks are Mustard Aphid (Laha) and Alternaria Blight.',
    immediateActions: [
      'Check top flower stalks for dense sticky aphid clusters; clip and destroy early heavily infested shoots.',
      'Install yellow sticky traps (4–6 per acre) to monitor winged aphids.',
    ],
    treatments: [
      {
        category: 'cultural_ipm',
        title: 'Early Clipping & Yellow Sticky Traps',
        activeIngredient: 'Mechanical twig removal + yellow sticky traps',
        dosageNote: 'Reduces early aphid colony buildup without harming honeybees.',
        timingNote: 'At initial border infestation.',
        sourceRef: 'ICAR / BAU Sabour Oilseed Advisory',
      },
    ],
    preventiveMeasures: ['Timely October sowing helps mustard escape peak February aphid pressure.'],
    safetyWarnings: ['If chemical control is ever needed, spray only late afternoon after honeybees leave flowers and consult KVK first.'],
    supplierKeywords: ['Yellow sticky trap', 'Neem oil', 'Mancozeb'],
    followUpQuestions: [],
  },
};
