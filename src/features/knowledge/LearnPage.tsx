import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';

const SAFE_PRINCIPLES = [
  {
    title: '1. Cultural & Mechanical IPM First',
    body: 'Drain standing Kharif water during bacterial streaks, prune infected mango panicles, hand-pick early Fall Armyworm egg masses, and keep bunds free of weed hosts before reaching for chemicals.',
  },
  {
    title: '2. Never Spray on Uncertain Predictions',
    body: 'When calibrated confidence is below 80% or the energy gate flags an unknown image, FasalRakshak AI withholds chemical options. Spraying the wrong fungicide wastes money and harms beneficial insects.',
  },
  {
    title: '3. Respect Pre-Harvest Intervals (PHI)',
    body: 'Before harvest, synthetic sprays can leave unsafe residues. Our contextual engine hides chemical suggestions when the growth stage is marked Pre-Harvest.',
  },
  {
    title: '4. Confirm Label Rates with Licensed Dealers or KVKs',
    body: 'Always read bottle concentration, water volume, and protective gear instructions. Buy sealed products with a clear batch number and bill from licensed dealers or PACS outlets.',
  },
];

export function LearnPage() {
  usePageMeta('Safe Care & IPM Guide', 'Safe integrated pest management and pesticide handling principles for Bihar crops.');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="border-b border-[#D5DEC6] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Safe Treatment Guidance
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183B29]">
          Safe Care & Integrated Pest Management
        </h1>
        <p className="mt-1.5 text-sm text-[#202820]/80">
          Practical field precautions grounded in ICAR and BAU Sabour crop protection guidance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SAFE_PRINCIPLES.map((item) => (
          <article key={item.title} className="rounded-xl border border-[#D5DEC6] bg-white p-6">
            <h2 className="text-lg font-bold text-[#183B29]">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">{item.body}</p>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-[#D5DEC6] bg-[#183B29] p-6 text-[#F7F5EC] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Ready to check a plant symptom?</h2>
          <p className="text-xs text-[#DDE8C9]">
            Run local screening in your browser with adaptive field context.
          </p>
        </div>
        <Link
          to="/diagnose"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[#F7F5EC] px-5 py-2.5 text-sm font-semibold text-[#183B29]"
        >
          Open Crop Doctor
        </Link>
      </div>
    </div>
  );
}
