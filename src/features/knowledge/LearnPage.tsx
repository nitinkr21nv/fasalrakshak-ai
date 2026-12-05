import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';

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
  usePageMeta(
    'Farmer Learning Centre — Safe Care & IPM',
    'Safe integrated pest management and pesticide handling principles for Bihar crops.',
  );
  const [speaking, setSpeaking] = useState(false);

  function toggleReadout() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = SAFE_PRINCIPLES.map((p) => `${p.title}. ${p.body}`).join(' ');
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'en-IN';
    utt.rate = 0.95;
    utt.onend = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utt);
  }

  return (
    <div>
      <PageBanner
        eyebrow="Farmer Learning Centre"
        title="Safe Care & Integrated Pest Management"
        description="Practical field precautions grounded in ICAR and BAU Sabour crop protection guidance."
        actions={
          typeof window !== 'undefined' && 'speechSynthesis' in window ? (
            <button
              type="button"
              onClick={toggleReadout}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#D4F45B] px-4 py-2 text-xs font-semibold text-[#101810] cursor-pointer"
            >
              {speaking ? <SpeakerSlash size={15} /> : <SpeakerHigh size={15} />}
              <span>{speaking ? 'Stop Audio Guide' : 'Listen to Guide (English)'}</span>
            </button>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {SAFE_PRINCIPLES.map((item) => (
            <article key={item.title} className="rounded-2xl border border-[#D9DFCE] bg-white p-6">
              <h2 className="text-lg font-bold text-[#101810]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#101810]/80">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-4 rounded-2xl bg-[#183B29] p-7 text-[#F5F5ED] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Ready to check a plant symptom?</h2>
            <p className="mt-1 text-xs text-[#F5F5ED]/80">
              Run local screening in your browser with adaptive field context.
            </p>
          </div>
          <Link
            to="/diagnose"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#D4F45B] px-5 py-2.5 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
          >
            Open Crop Doctor
          </Link>
        </div>
      </div>
    </div>
  );
}
