import { Link } from 'react-router-dom';
import { AI_SUPPORTED_CROPS, UNSUPPORTED_BIHAR_CROPS } from '../../data/crops';
import { usePageMeta } from '../../hooks/usePageMeta';

export function CropsPage() {
  usePageMeta('Supported Crops', '26 AI-trained crops and Bihar advisory-only crops in FasalRakshak AI.');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="border-b border-[#D5DEC6] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Crop Coverage & Guardrails
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183B29]">
          Supported Crops & Visual Boundaries
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#202820]/80">
          Sarox Plangton 2.0 screens 133 conditions across 26 crops. Important Bihar crops outside
          the model training set route safely to verified agronomic checklists instead of guessing.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-[#183B29]">
            AI-Supported Crops ({AI_SUPPORTED_CROPS.length})
          </h2>
          <div className="mt-4 space-y-2">
            {AI_SUPPORTED_CROPS.map((crop) => (
              <div
                key={crop.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-bold text-[#183B29]">{crop.label}</span>
                  <span className="ml-2 text-[#202820]/75">{crop.seasonNote}</span>
                </div>
                <span className="font-mono-data text-[#647D42]">
                  {crop.supportedOrgans.join(', ')}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#183B29]">
            Bihar Advisory-Only Crops ({UNSUPPORTED_BIHAR_CROPS.length})
          </h2>
          <p className="mt-1 text-xs text-[#202820]/75">
            Visual AI classification is disabled for these crops so unrelated predictions are never
            returned.
          </p>
          <div className="mt-4 space-y-2.5">
            {UNSUPPORTED_BIHAR_CROPS.map((crop) => (
              <div
                key={crop.id}
                className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs"
              >
                <div className="font-bold text-amber-950">{crop.label}</div>
                <div className="mt-0.5 text-amber-900">{crop.seasonNote}</div>
              </div>
            ))}
          </div>
          <Link
            to="/diagnose"
            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#183B29] px-4 py-2 text-sm font-semibold text-[#F7F5EC]"
          >
            Open Guided Crop Doctor
          </Link>
        </section>
      </div>
    </div>
  );
}
