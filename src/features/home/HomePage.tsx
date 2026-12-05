import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle,
  Compass,
  Heartbeat,
  LockKey,
  Plant,
  ShieldCheck,
  Storefront,
  WifiSlash,
} from '@phosphor-icons/react';
import { usePageMeta } from '../../hooks/usePageMeta';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Detection',
    icon: Camera,
    detail:
      'Capture a clear photo of a leaf, fruit, stem, or panicle. Local ONNX vision screens 133 trained crop conditions directly in your browser without uploading field photos.',
  },
  {
    step: '02',
    title: 'Decision',
    icon: ShieldCheck,
    detail:
      'Calibrated confidence, energy-based out-of-distribution rejection, and adaptive Bihar field questions prevent guesswork when lighting or crop clues are unclear.',
  },
  {
    step: '03',
    title: 'Treatment Access',
    icon: Storefront,
    detail:
      'Follow cultural IPM steps first. When inputs are appropriate, connect directly with registered Bihar dealers and check real stock before travelling to town.',
  },
  {
    step: '04',
    title: 'Recovery',
    icon: Heartbeat,
    detail:
      'Log Day 3, Day 7, and Day 14 check-ins with optional follow-up scans to monitor leaf recovery or escalate persisting symptoms to your district Krishi Vigyan Kendra.',
  },
];

const BIHAR_PREVIEW_CROPS = [
  { name: 'Rice (Dhan)', note: 'Kharif staple · Leaf & panicle conditions', supported: true },
  { name: 'Wheat (Gehun)', note: 'Rabi staple · Rusts, blotch & smut', supported: true },
  { name: 'Maize (Makka)', note: 'Kharif & Rabi · Leaf blight & fall armyworm', supported: true },
  { name: 'Potato (Aalu)', note: 'Rabi cash crop · Early & late blight', supported: true },
  { name: 'Mango (Aam)', note: 'Orchard crop · Powdery mildew & anthracnose', supported: true },
  { name: 'Banana (Kela)', note: 'Commercial fruit · Sigatoka & wilt alerts', supported: true },
  { name: 'Sugarcane & Chilli', note: 'Red rot, rust & fruit anthracnose', supported: true },
  { name: 'Litchi & Makhana', note: 'Advisory-only Bihar checklists (no AI guess)', supported: false },
];

export function HomePage() {
  usePageMeta(
    'Your crops deserve a healthier future',
    'Identify crop diseases early, discover safe next steps and connect with local agricultural suppliers across Bihar.',
  );

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#D5DEC6] bg-[#F7F5EC]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              AgriTech Bihar · On-Device Crop Screening
            </p>
            <h1 className="mt-4 max-w-[680px] text-4xl font-bold leading-[1.08] text-[#183B29] sm:text-5xl lg:text-6xl">
              Your crops deserve a healthier future.
            </h1>
            <p className="mt-5 max-w-[580px] text-base leading-relaxed text-[#202820]/85 sm:text-lg">
              Identify crop diseases early, discover safe next steps and connect with local
              agricultural suppliers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/diagnose"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#183B29] px-6 py-3 text-base font-semibold text-[#F7F5EC] transition-colors fr-ease duration-200 hover:bg-[#23523A]"
              >
                <span>Scan Your Crop</span>
                <ArrowRight size={18} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-[#183B29]/30 bg-white px-5 py-3 text-base font-semibold text-[#183B29] transition-colors fr-ease duration-200 hover:bg-[#DDE8C9]/60"
              >
                <span>Explore How It Works</span>
              </a>
            </div>

            <div className="mt-8 grid max-w-xl grid-cols-1 gap-3 border-t border-[#D5DEC6] pt-6 sm:grid-cols-3">
              <div>
                <div className="text-sm font-semibold text-[#183B29]">Guest Screening</div>
                <div className="mt-0.5 text-xs text-[#202820]/75">
                  Run crop checks immediately without signing in
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#183B29]">Private & Offline</div>
                <div className="mt-0.5 text-xs text-[#202820]/75">
                  Photos stay inside your browser via local WASM inference
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#183B29]">Safe Escalation</div>
                <div className="mt-0.5 text-xs text-[#202820]/75">
                  Abstains on uncertain photos and links to Bihar KVKs
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-[#D5DEC6] bg-white">
              <img
                src="/images/indian-farmer-paddy.webp"
                alt="Indian farmers tending green paddy crops in the field"
                className="h-72 w-full object-cover object-bottom sm:h-88"
              />
              <figcaption className="flex items-center justify-between border-t border-[#D5DEC6] px-4 py-3 text-xs text-[#202820]/75">
                <span>Farmers inspecting paddy crops in the field</span>
                <span className="font-medium text-[#183B29]">38 Bihar Districts</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="border-b border-[#D5DEC6] bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              Why FasalRakshak AI Exists
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#183B29]">
              Field-level clarity before guesswork costs a harvest.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#202820]/80">
              Across Kharif paddy, Rabi wheat and potato, and North Bihar orchards, farmers lose
              valuable days waiting for distant advice or buying mismatched sprays on weak rural
              connections.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-xl border border-[#D5DEC6] bg-[#F7F5EC] p-5">
              <h3 className="text-base font-semibold text-[#183B29]">The Rural Bottleneck</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
                Cloud-heavy diagnosis apps stall when fields lack steady 4G, while uncalibrated AI
                tools guess aggressively even on blurry, dark, or out-of-scope photos.
              </p>
            </div>
            <div className="rounded-xl border border-[#D5DEC6] bg-[#F7F5EC] p-5">
              <h3 className="text-base font-semibold text-[#183B29]">Our Safeguarded Path</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
                FasalRakshak AI runs calibrated ONNX screening locally, abstains when uncertain,
                checks field context, and connects farmers to Bihar KVK clinics and local shops.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Detection -> Decision -> Treatment Access -> Recovery Journey */}
      <section id="how-it-works" className="border-b border-[#D5DEC6] bg-[#F7F5EC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              Complete Farmer Journey
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#183B29]">
              From a field photo to safe treatment and recovery tracking.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="flex flex-col justify-between rounded-xl border border-[#D5DEC6] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-xs font-semibold text-[#647D42]">
                        {item.step}
                      </span>
                      <Icon size={22} className="text-[#183B29]" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[#183B29]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">{item.detail}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Crop Doctor + Agri-Shop Connect Feature Showcases */}
      <section className="border-b border-[#D5DEC6] bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              AI Crop Doctor
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#183B29]">
              Honest uncertainty instead of reckless overconfidence.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#202820]/80">
              Powered by Sarox Plangton 2.0 running locally via ONNX Runtime Web, the screener
              evaluates temperature-scaled probabilities, rejects unrelated photos via energy
              scoring, and exposes a 95% conformal candidate set whenever symptoms overlap.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#202820]">
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#647D42]" weight="fill" />
                <span>Single-photo or multi-organ whole-plant assessment (up to 6 photos)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#647D42]" weight="fill" />
                <span>Adaptive follow-up checks tailored to crop, weather, and growth stage</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle size={18} className="mt-0.5 shrink-0 text-[#647D42]" weight="fill" />
                <span>Pre-harvest interval guardrails that block unsafe chemical advice</span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/diagnose"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A]"
              >
                <span>Open Crop Doctor</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/about-ai"
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#D5DEC6] px-4 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#F7F5EC]"
              >
                Inspect AI Safeguards
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#D5DEC6] bg-[#F7F5EC]">
            <img
              src="/images/paddy-crop-rows.webp"
              alt="Lush green paddy crop rows in an Indian agricultural field"
              className="h-72 w-full object-cover"
            />
            <div className="grid grid-cols-2 divide-x divide-[#D5DEC6] border-t border-[#D5DEC6] bg-white">
              <div className="p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#183B29]">
                  <WifiSlash size={16} className="text-[#647D42]" />
                  <span>Works Offline</span>
                </div>
                <p className="mt-1 text-xs text-[#202820]/75">
                  Model weights cache in IndexedDB after initial download.
                </p>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#183B29]">
                  <LockKey size={16} className="text-[#647D42]" />
                  <span>Zero Image Upload</span>
                </div>
                <p className="mt-1 text-xs text-[#202820]/75">
                  Screening executes in-browser; only consented reports sync.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Local Agri-Shop Connect + Supported Crops */}
      <section className="border-b border-[#D5DEC6] bg-[#F7F5EC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
                Local Agri-Shop Connect
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#183B29]">
                Check real local stock before you travel.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#202820]/80">
                Browse registered Bihar agricultural dealers by district, inspect product
                availability, send an enquiry with optional diagnosis context, and receive pickup
                instructions and pricing quotes directly from the shopkeeper.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/shops"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#647D42] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#526835]"
                >
                  <Compass size={18} />
                  <span>Find Local Suppliers</span>
                </Link>
                <Link
                  to="/experts"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[#D5DEC6] bg-white px-4 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/50"
                >
                  View Bihar KVK Clinics
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#183B29]">
                  Bihar Crops Covered
                </h3>
                <Link to="/crops" className="text-xs font-semibold text-[#647D42] hover:underline">
                  View all 26 AI crops →
                </Link>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {BIHAR_PREVIEW_CROPS.map((crop) => (
                  <div
                    key={crop.name}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[#D5DEC6] bg-white p-3.5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#183B29]">{crop.name}</div>
                      <div className="mt-0.5 text-xs text-[#202820]/75">{crop.note}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold ${
                        crop.supported
                          ? 'bg-[#DDE8C9] text-[#183B29]'
                          : 'bg-[#F7F5EC] text-[#647D42] border border-[#D5DEC6]'
                      }`}
                    >
                      {crop.supported ? 'AI + Guide' : 'Guide Only'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Farmer & Shopkeeper Onboarding */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#D5DEC6] bg-[#183B29] p-7 text-[#F7F5EC]">
              <Plant size={26} className="text-[#DDE8C9]" />
              <h2 className="mt-4 text-2xl font-bold">For Bihar Farmers</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#DDE8C9]">
                Screen field photos as a guest anytime, or create a free Farmer account to save
                diagnosis reports, track Day 3–14 recovery, and manage local shop enquiries.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/diagnose"
                  className="inline-flex min-h-[44px] items-center rounded-md bg-[#F7F5EC] px-4 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]"
                >
                  Scan as Guest
                </Link>
                <Link
                  to="/signup?role=farmer"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[#DDE8C9]/50 px-4 py-2 text-sm font-semibold text-[#F7F5EC] hover:bg-white/10"
                >
                  Farmer Signup
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#D5DEC6] bg-[#F7F5EC] p-7">
              <Storefront size={26} className="text-[#183B29]" />
              <h2 className="mt-4 text-2xl font-bold text-[#183B29]">For Local Agri-Shops</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
                Publish your shop location across Bihar, keep fungicides, bio-agents, and seeds
                updated with transparent stock status, and respond directly to farmer enquiries.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/signup?role=shopkeeper"
                  className="inline-flex min-h-[44px] items-center rounded-md bg-[#183B29] px-4 py-2 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A]"
                >
                  Register Your Shop
                </Link>
                <Link
                  to="/shops"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[#183B29]/25 bg-white px-4 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/50"
                >
                  Browse Directory
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
