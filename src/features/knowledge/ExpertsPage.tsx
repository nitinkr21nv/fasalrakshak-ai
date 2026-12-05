import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowSquareOut, Buildings, MapPin } from '@phosphor-icons/react';
import {
  BIHAR_DISTRICTS,
  BIHAR_KVK_CENTERS,
  findNearestKvk,
  getDistrictUniversityInfo,
} from '../../data/biharDistricts';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';

export function ExpertsPage() {
  usePageMeta(
    'Bihar KVK Clinics',
    'Locate district Krishi Vigyan Kendras (KVKs) across all 38 Bihar districts under BAU Sabour and RPCAU Pusa.',
  );
  const [params] = useSearchParams();
  const [district, setDistrict] = useState(params.get('district') || 'Patna');
  const nearestHub = findNearestKvk(district);
  const uniInfo = getDistrictUniversityInfo(district);

  return (
    <div>
      <PageBanner
        eyebrow="Institutional Plant Clinics · All 38 Bihar Districts"
        title="Bihar Krishi Vigyan Kendras (KVKs)"
        description="Verify uncertain AI screenings, soil health cards, and viral or wilt symptoms directly with BAU Sabour, RPCAU Pusa, and ICAR district KVK scientists."
        actions={
          <select
            aria-label="Filter Bihar district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="min-h-[44px] rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white focus:outline-none"
          >
            {BIHAR_DISTRICTS.map((d) => (
              <option key={d} value={d} className="text-[#101810]">
                {d}
              </option>
            ))}
          </select>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <section className="rounded-2xl bg-[#183B29] p-6 text-[#F5F5ED]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#D4F45B]">
                {district} District Advisory Jurisdiction
              </div>
              <h2 className="mt-1 text-xl font-bold text-white">{uniInfo.university}</h2>
              <p className="mt-1 text-xs text-[#F5F5ED]/85">
                Nearest regional hub: <strong>{nearestHub.name}</strong> ({nearestHub.address})
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={uniInfo.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#D4F45B] px-4 py-2 text-xs font-semibold text-[#101810] hover:bg-[#c8eb43]"
              >
                <span>University Portal</span>
                <ArrowSquareOut size={14} />
              </a>
              <a
                href={uniInfo.kvkPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <span>Official ICAR KVK Portal</span>
                <ArrowSquareOut size={14} />
              </a>
            </div>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          {BIHAR_KVK_CENTERS.map((kvk) => {
            const isMatch =
              kvk.district.toLowerCase() === district.toLowerCase() || kvk.id === nearestHub.id;
            return (
              <article
                key={kvk.id}
                className={`rounded-2xl border bg-white p-5 ${
                  isMatch ? 'border-[#183B29] ring-1 ring-[#183B29]' : 'border-[#D9DFCE]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#101810]">{kvk.name}</h2>
                    <p className="text-xs font-semibold text-[#183B29]">{kvk.institution}</p>
                  </div>
                  {isMatch && (
                    <span className="rounded-full bg-[#D4F45B] px-2.5 py-0.5 text-xs font-semibold text-[#101810]">
                      Recommended Hub
                    </span>
                  )}
                </div>

                <p className="mt-3 flex items-start gap-2 text-xs text-[#101810]/80">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-[#183B29]" />
                  <span>{kvk.address}</span>
                </p>
                <p className="mt-1.5 flex items-start gap-2 text-xs text-[#101810]">
                  <Buildings size={16} className="mt-0.5 shrink-0 text-[#183B29]" />
                  <span>{kvk.helplineNote}</span>
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {kvk.focusCrops.map((crop) => (
                    <span
                      key={crop}
                      className="rounded-full border border-[#D9DFCE] bg-[#F5F5ED] px-2.5 py-0.5 text-[11px] font-medium text-[#183B29]"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
