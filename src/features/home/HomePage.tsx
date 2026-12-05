import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle,
  Compass,
  Heartbeat,
  LockKey,
  MapPin,
  Plant,
  ShieldCheck,
  Storefront,
  WifiSlash,
} from '@phosphor-icons/react';
import { useReveal } from '../../components/ui/Primitives';
import { usePageMeta } from '../../hooks/usePageMeta';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Detect',
    icon: Camera,
    detail:
      'Capture or upload a plant photo. Local ONNX vision screens 133 conditions across 26 crops directly inside your browser.',
  },
  {
    step: '02',
    title: 'Decide',
    icon: ShieldCheck,
    detail:
      'Energy OOD rejection, 80% calibrated abstention, and adaptive Bihar field questions prevent unsafe treatment guesses.',
  },
  {
    step: '03',
    title: 'Connect',
    icon: Storefront,
    detail:
      'Browse Bihar agricultural shops by district, inspect real stock availability, and send enquiries with optional diagnosis consent.',
  },
  {
    step: '04',
    title: 'Recover',
    icon: Heartbeat,
    detail:
      'Log Day 3 to Day 14 check-ins with optional follow-up leaf scans or escalate unresolved issues to your district KVK clinic.',
  },
];

const BIHAR_CROPS_PREVIEW = [
  { name: 'Rice (Dhan)', detail: 'BLB, Blast, Brown Spot, Stem Borer & Healthy', ai: true },
  { name: 'Wheat (Gehun)', detail: 'Yellow Rust, Leaf Rust, Loose Smut & Spot Blotch', ai: true },
  { name: 'Maize (Makka)', detail: 'Leaf Blight, Common Rust & Fall Armyworm', ai: true },
  { name: 'Potato (Aalu)', detail: 'Early Blight, Late Blight & Healthy', ai: true },
  { name: 'Mango & Banana', detail: 'Anthracnose, Powdery Mildew, Sigatoka & Wilt', ai: true },
  { name: 'Sugarcane & Chilli', detail: 'Red Rot, Rust & Fruit Anthracnose', ai: true },
  { name: 'Litchi & Makhana', detail: 'Bihar advisory checklists without visual guessing', ai: false },
  { name: 'Pulses & Mustard', detail: 'KVK-aligned cultural IPM guidance', ai: false },
];

export function HomePage() {
  usePageMeta(
    'Protect Your Crops. Empower Your Harvest.',
    'AI-powered crop screening, personalized care and local agricultural support. Built for Bihar farmers.',
  );

  const journeyReveal = useReveal<HTMLDivElement>();
  const showcaseReveal = useReveal<HTMLDivElement>();
  const cropsReveal = useReveal<HTMLDivElement>();

  return (
    <div>
      {/* 1. Full-Viewport Cinematic Hero */}
      <section className="relative flex min-h-[88vh] items-end overflow-hidden bg-[#101810] pt-28 pb-12 sm:min-h-[92vh] sm:pb-16">
        <img
          src="/images/hero-indian-farmers.webp"
          alt="Indian farmer inspecting and harvesting paddy crops in an agricultural field"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,24,16,0.45) 0%, rgba(16,24,16,0.35) 38%, rgba(16,24,16,0.88) 85%, rgba(16,24,16,0.96) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#101810]/70 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4F45B] backdrop-blur-sm">
              AgriTech Bihar · On-Device Crop Screening
            </p>
            <h1 className="mt-5 max-w-[740px] text-4xl font-bold leading-[1.04] text-white sm:text-6xl lg:text-[64px]">
              Protect Your Crops.
              <br />
              Empower Your Harvest.
            </h1>
            <p className="mt-5 max-w-[560px] text-base leading-relaxed text-[#F5F5ED]/90 sm:text-lg">
              AI-powered crop screening, personalized care and local agricultural support. Built
              for Bihar&apos;s farmers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/diagnose"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#D4F45B] px-6 py-3 text-base font-semibold text-[#101810] transition-transform fr-ease duration-200 hover:bg-[#c8eb43] active:scale-[0.98]"
              >
                <span>Scan Your Crop</span>
                <ArrowRight size={18} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-[#101810]/60 px-6 py-3 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <span>Explore How It Works</span>
              </a>
            </div>
          </div>

          {/* Factual Capability Callout Module */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-[#101810]/85 p-5 text-[#F5F5ED] backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D4F45B]">
                  Platform Facts
                </span>
                <span className="text-[11px] text-[#F5F5ED]/70">Guest Mode Open</span>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <dt className="text-[11px] text-[#F5F5ED]/70">Model Scope</dt>
                  <dd className="font-mono-data mt-0.5 text-lg font-bold text-white">133</dd>
                  <dd className="text-[11px] text-[#F5F5ED]/70">Classes</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#F5F5ED]/70">Coverage</dt>
                  <dd className="font-mono-data mt-0.5 text-lg font-bold text-[#D4F45B]">38</dd>
                  <dd className="text-[11px] text-[#F5F5ED]/70">Bihar Districts</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#F5F5ED]/70">Inference</dt>
                  <dd className="mt-0.5 text-sm font-bold text-white leading-tight">
                    On-Device AI
                  </dd>
                  <dd className="text-[11px] text-[#F5F5ED]/70">Zero Upload</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetrical Editorial Section (Off-White #F5F5ED) */}
      <section className="border-b border-[#D9DFCE] bg-[#F5F5ED] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#183B29]">
              Built For Rural Bihar Fields
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-[#101810] sm:text-4xl">
              From visual symptom confusion to verified local action.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#101810]/80 sm:text-base">
              Monsoon paddy blights, winter potato fog blight, and orchard mildews move fast.
              FasalRakshak AI keeps vision screening inside your phone browser, abstains honestly
              when uncertain, and routes farmers to safe IPM steps, district KVK clinics, and real
              registered dealers.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#D9DFCE] pt-5 text-xs">
              <div>
                <div className="font-semibold text-[#183B29]">Works Without Login</div>
                <p className="mt-1 text-[#101810]/70">
                  Run Crop Doctor screenings immediately as a guest with local IndexedDB history.
                </p>
              </div>
              <div>
                <div className="font-semibold text-[#183B29]">Safe Chemical Guardrails</div>
                <p className="mt-1 text-[#101810]/70">
                  Pre-harvest sprays are withheld automatically and uncertain results block dosing.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <figure className="overflow-hidden rounded-xl border border-[#D9DFCE] bg-white">
              <img
                src="/images/paddy-crop-rows.webp"
                alt="Healthy green rice paddy crop rows under daylight"
                loading="lazy"
                className="h-64 w-full object-cover"
              />
              <figcaption className="px-4 py-3 text-xs font-medium text-[#183B29]">
                Kharif Rice & Horticultural Screening
              </figcaption>
            </figure>
            <figure className="overflow-hidden rounded-xl border border-[#D9DFCE] bg-white">
              <img
                src="/images/wheat-field-green.webp"
                alt="Green Rabi wheat crop field across northern Indian plains"
                loading="lazy"
                className="h-64 w-full object-cover"
              />
              <figcaption className="px-4 py-3 text-xs font-medium text-[#183B29]">
                Rabi Wheat, Maize & Potato Care
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 3. Dark Forest Four-Stage Farmer Journey (#101810) */}
      <section id="how-it-works" className="bg-[#101810] py-16 text-[#F5F5ED] sm:py-20">
        <div
          ref={journeyReveal.ref}
          data-visible={journeyReveal.visible}
          className="fr-reveal mx-auto max-w-7xl px-4 sm:px-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4F45B]">
                Four-Stage Farmer Journey
              </p>
              <h2 className="mt-2.5 text-3xl font-bold text-white sm:text-4xl">
                Detect. Decide. Connect. Recover.
              </h2>
            </div>
            <Link
              to="/diagnose"
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[#D4F45B] px-5 py-2 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
            >
              <span>Start Step 1 Screening</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.step} className="bg-[#101810] p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-semibold text-[#D4F45B]">
                      {item.step}
                    </span>
                    <Icon size={22} className="text-[#D4F45B]" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F5F5ED]/75">{item.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. White Editorial AI Crop Doctor Showcase (#FFFFFF) */}
      <section className="border-b border-[#D9DFCE] bg-white py-16 sm:py-20">
        <div
          ref={showcaseReveal.ref}
          data-visible={showcaseReveal.visible}
          className="fr-reveal mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-2xl border border-[#D9DFCE] bg-[#F5F5ED]">
              <img
                src="/images/indian-farmer-paddy.webp"
                alt="Farmers tending paddy seedlings in flooded field"
                loading="lazy"
                className="h-80 w-full object-cover object-center sm:h-96"
              />
              <div className="grid grid-cols-2 divide-x divide-[#D9DFCE] border-t border-[#D9DFCE] bg-white">
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#183B29]">
                    <WifiSlash size={15} className="text-[#183B29]" />
                    <span>Offline PWA Ready</span>
                  </div>
                  <p className="mt-1 text-xs text-[#101810]/70">
                    One-time 19.5 MB cache works offline in fields.
                  </p>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#183B29]">
                    <LockKey size={15} className="text-[#183B29]" />
                    <span>Zero Photo Upload</span>
                  </div>
                  <p className="mt-1 text-xs text-[#101810]/70">
                    All ONNX inference executes locally on your device.
                  </p>
                </div>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#183B29]">
              AI Crop Doctor & Decision Engine
            </p>
            <h2 className="mt-2.5 text-3xl font-bold text-[#101810] sm:text-4xl">
              Calibrated screening backed by deterministic Bihar agronomy.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#101810]/80 sm:text-base">
              Unlike generic classifiers that guess blindly on soil or blurry photos, FasalRakshak
              AI enforces temperature scaling, energy out-of-distribution rejection, 80%
              abstention, and 95% conformal candidate sets before contextual rules build your next
              steps.
            </p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2 text-sm text-[#101810]">
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#183B29]" weight="fill" />
                <span>Single-photo or multi-organ whole-plant screening</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#183B29]" weight="fill" />
                <span>Adaptive follow-up questions per crop and weather</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#183B29]" weight="fill" />
                <span>English Web Speech audio readout of results</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#183B29]" weight="fill" />
                <span>Low-Data mode guard before first model download</span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/diagnose"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#101810]"
              >
                <span>Try Guided Crop Doctor</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/about-ai"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#D9DFCE] px-5 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#F5F5ED]"
              >
                Inspect Calibration Math
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Deep Green Local Agri-Shop Connect & Crop Coverage (#183B29) */}
      <section className="bg-[#183B29] py-16 text-[#F5F5ED] sm:py-20">
        <div
          ref={cropsReveal.ref}
          data-visible={cropsReveal.visible}
          className="fr-reveal mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4F45B]">
              Local Agri-Shop Connect
            </p>
            <h2 className="mt-2.5 text-3xl font-bold text-white sm:text-4xl">
              Verified local supply and KVK guidance across all 38 districts.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F5F5ED]/85 sm:text-base">
              Check real stock published by registered Bihar shopkeepers, share diagnosis notes
              only with explicit consent, or fall back to district KVK clinics under BAU Sabour and
              RPCAU Pusa.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shops"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4F45B] px-5 py-2.5 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
              >
                <Compass size={17} />
                <span>Explore Agri-Shop Connect</span>
              </Link>
              <Link
                to="/experts"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <MapPin size={17} />
                <span>38-District KVK Clinics</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D4F45B]">
                Bihar Crop Coverage
              </h3>
              <Link to="/crops" className="text-xs font-semibold text-white hover:text-[#D4F45B]">
                Full 26-crop catalog →
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {BIHAR_CROPS_PREVIEW.map((crop) => (
                <div
                  key={crop.name}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/15 bg-[#101810]/55 p-3.5"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{crop.name}</div>
                    <div className="mt-0.5 text-xs text-[#F5F5ED]/75">{crop.detail}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      crop.ai
                        ? 'bg-[#D4F45B] text-[#101810]'
                        : 'border border-white/25 text-[#F5F5ED]'
                    }`}
                  >
                    {crop.ai ? 'AI + Guide' : 'Guide Only'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Farmer & Shopkeeper Onboarding (#F5F5ED) */}
      <section className="bg-[#F5F5ED] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#101810] p-8 text-[#F5F5ED]">
            <Plant size={28} className="text-[#D4F45B]" />
            <h2 className="mt-4 text-2xl font-bold text-white">For Bihar Farmers</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F5ED]/80">
              Run instant screenings as a guest, or sign up free to save reports, track Day 3–14
              recovery check-ins, and send stock enquiries to nearby dealers.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/diagnose"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#D4F45B] px-5 py-2 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
              >
                Scan as Guest
              </Link>
              <Link
                to="/signup?role=farmer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/25 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10"
              >
                Farmer Signup
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D9DFCE] bg-white p-8">
            <Storefront size={28} className="text-[#183B29]" />
            <h2 className="mt-4 text-2xl font-bold text-[#101810]">For Local Agri-Shops</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#101810]/80">
              Publish your shop location in any Bihar district, manage real product stock and
              prices, and respond to farmer enquiries with clear pickup instructions.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/signup?role=shopkeeper"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#183B29] px-5 py-2 text-sm font-semibold text-white hover:bg-[#101810]"
              >
                Register Your Agricultural Shop
              </Link>
              <Link
                to="/shops"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#D9DFCE] px-5 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#F5F5ED]"
              >
                Open Shop Directory
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
