import { Link } from 'react-router-dom';
import { AI_SUPPORTED_CROPS, UNSUPPORTED_BIHAR_CROPS } from '../../data/crops';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';

export function CropsPage() {
  usePageMeta('Supported Crops', '26 AI-trained crops and Bihar advisory-only crops in FasalRakshak AI.');

  return (
    <div>
      <PageBanner
        eyebrow="Crop Coverage & Guardrails"
        title="Supported Crops & Visual Boundaries"
        description="Sarox Plangton 2.0 screens 133 conditions across 26 crops. Bihar staples outside the training set route safely to verified agronomic checklists instead of guessing."
        actions={
          <Link
            to="/diagnose"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#D4F45B] px-5 py-2 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
          >
            Open Crop Doctor
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#D9DFCE] bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-[#101810]">
              AI-Supported Crops ({AI_SUPPORTED_CROPS.length})
            </h2>
            <div className="mt-4 space-y-2">
              {AI_SUPPORTED_CROPS.map((crop) => (
                <div
                  key={crop.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9DFCE] bg-[#F5F5ED] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-bold text-[#183B29]">{crop.label}</span>
                    <span className="ml-2 text-[#101810]/75">{crop.seasonNote}</span>
                  </div>
                  <span className="font-mono-data text-[#183B29]">
                    {crop.supportedOrgans.join(', ')}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#D9DFCE] bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-[#101810]">
              Bihar Advisory-Only Crops ({UNSUPPORTED_BIHAR_CROPS.length})
            </h2>
            <p className="mt-1 text-xs text-[#101810]/75">
              Visual AI classification is disabled for these crops so unrelated predictions are never
              returned.
            </p>
            <div className="mt-4 space-y-2.5">
              {UNSUPPORTED_BIHAR_CROPS.map((crop) => (
                <div
                  key={crop.id}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs"
                >
                  <div className="font-bold text-amber-950">{crop.label}</div>
                  <div className="mt-0.5 text-amber-900">{crop.seasonNote}</div>
                </div>
              ))}
            </div>
            <Link
              to="/diagnose"
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#101810]"
            >
              Open Guided Crop Doctor
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
