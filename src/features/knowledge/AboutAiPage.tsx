import { Link } from 'react-router-dom';
import {
  ABSTAIN_THRESHOLD,
  CONFORMAL_PROB_THRESHOLD,
  ENERGY_THRESHOLD,
  TEMPERATURE,
} from '../../services/ai/calibration';
import { usePageMeta } from '../../hooks/usePageMeta';

export function AboutAiPage() {
  usePageMeta('About the AI & Calibration', 'How FasalRakshak AI runs private on-device ONNX inference with temperature scaling, energy OOD rejection, and conformal sets.');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="border-b border-[#D5DEC6] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Transparent On-Device AI
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183B29]">
          Honest Uncertainty & Local Privacy
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#202820]/80">
          FasalRakshak AI uses the open-source Sarox Plangton 2.0 (RepViT-M0.9, Apache 2.0) ONNX
          model executing directly inside your browser via WebAssembly—never uploading field
          photographs to an external AI server.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#D5DEC6] bg-white p-5">
          <div className="font-mono-data text-xs font-semibold text-[#647D42]">
            T = {TEMPERATURE.toFixed(4)}
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#183B29]">Temperature Scaling</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
            Raw logits are divided by calibrated temperature before softmax so probability scores
            better reflect real uncertainty rather than overconfident spikes.
          </p>
        </div>

        <div className="rounded-xl border border-[#D5DEC6] bg-white p-5">
          <div className="font-mono-data text-xs font-semibold text-[#647D42]">
            Energy &gt; {ENERGY_THRESHOLD.toFixed(3)}
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#183B29]">Energy Out-of-Distribution Gate</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
            Unrelated images (soil, people, documents, random objects) trigger the energy gate and
            return Unknown before any disease label is ever shown.
          </p>
        </div>

        <div className="rounded-xl border border-[#D5DEC6] bg-white p-5">
          <div className="font-mono-data text-xs font-semibold text-[#647D42]">
            Abstain &lt; {(ABSTAIN_THRESHOLD * 100).toFixed(0)}%
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#183B29]">Calibrated Abstention</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
            When top calibrated confidence sits below 80%, the screener abstains instead of guessing
            a single disease and advises safe sanitation plus KVK verification.
          </p>
        </div>

        <div className="rounded-xl border border-[#D5DEC6] bg-white p-5">
          <div className="font-mono-data text-xs font-semibold text-[#647D42]">
            α = 0.05 (p ≥ {(CONFORMAL_PROB_THRESHOLD * 100).toFixed(1)}%)
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#183B29]">95% Conformal Prediction Set</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#202820]/80">
            Alongside top predictions, the screener displays all trained classes exceeding the
            conformal probability cutoff so ambiguous visual overlaps remain transparent.
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 text-sm text-[#202820]/85 space-y-2">
        <h2 className="text-lg font-bold text-[#183B29]">Important Limitations & Attribution</h2>
        <p>
          Classification confidence measures how closely an image matches trained classes—it is{' '}
          <strong>never</strong> a measurement of field disease severity. Root, flower, and stem
          classes lack healthy reference samples, and three classes carry explicit low-trust
          warnings due to limited training images.
        </p>
        <p>
          Weights and inference code are licensed under Apache-2.0 (`sarang-sketch/sarox-agriDetect`),
          while underlying Kaggle training datasets carry their respective individual licenses.
        </p>
        <div className="pt-2">
          <Link
            to="/diagnose"
            className="inline-flex min-h-[44px] items-center rounded-md bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-[#F7F5EC]"
          >
            Try Guided Crop Doctor
          </Link>
        </div>
      </section>
    </div>
  );
}
