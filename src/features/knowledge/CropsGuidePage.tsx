import { AI_SUPPORTED_CROPS, UNSUPPORTED_BIHAR_CROPS } from '../../data/crops';

export function CropsGuidePage() {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
        <h1 className="text-xl font-bold text-[#14532D]">
          Supported Crops & Honest AI Boundaries
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Sarox Plangton 2.0 covers 133 conditions across 26 crops. Important Bihar crops outside
          the model training set route safely to verified agronomic guidance rather than guessing.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
          <h2 className="text-base font-semibold text-[#14532D]">
            AI-Supported Crops ({AI_SUPPORTED_CROPS.length})
          </h2>
          <div className="mt-3 space-y-2">
            {AI_SUPPORTED_CROPS.map((crop) => (
              <div
                key={crop.id}
                className="flex items-center justify-between rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#14532D]">{crop.label}</span>
                  <span className="ml-2 text-[#475569]">{crop.seasonNote}</span>
                </div>
                <span className="font-mono-data text-[#15803D]">
                  {crop.supportedOrgans.join(', ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
          <h2 className="text-base font-semibold text-[#14532D]">
            Bihar Advisory-Only Crops ({UNSUPPORTED_BIHAR_CROPS.length})
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Visual AI inference is intentionally disabled for these crops to prevent false diagnoses.
          </p>
          <div className="mt-3 space-y-2">
            {UNSUPPORTED_BIHAR_CROPS.map((crop) => (
              <div
                key={crop.id}
                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs"
              >
                <div className="font-semibold text-amber-950">{crop.label}</div>
                <div className="text-amber-900">{crop.seasonNote}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
