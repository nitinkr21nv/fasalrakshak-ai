import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Buildings, MapPin } from '@phosphor-icons/react';
import { BIHAR_DISTRICTS, BIHAR_KVK_CENTERS } from '../../data/biharDistricts';
import { usePageMeta } from '../../hooks/usePageMeta';

export function ExpertsPage() {
  usePageMeta('Bihar KVK Clinics', 'Locate district Krishi Vigyan Kendras (KVKs) under BAU Sabour and RPCAU Pusa across Bihar.');
  const [params] = useSearchParams();
  const [district, setDistrict] = useState(params.get('district') || 'Patna');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#D5DEC6] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
            Institutional Plant Clinics
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#183B29]">
            Bihar Krishi Vigyan Kendras (KVKs)
          </h1>
          <p className="mt-1 text-sm text-[#202820]/80">
            Verify uncertain AI screenings, soil health cards, and viral/wilt symptoms directly
            with BAU Sabour and RPCAU Pusa scientists.
          </p>
        </div>

        <select
          aria-label="Filter Bihar district"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="min-h-[44px] rounded-md border border-[#D5DEC6] bg-white px-3 py-2 text-sm font-medium text-[#202820]"
        >
          {BIHAR_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {BIHAR_KVK_CENTERS.map((kvk) => {
          const isMatch = kvk.district.toLowerCase() === district.toLowerCase();
          return (
            <article
              key={kvk.id}
              className={`rounded-xl border bg-white p-5 ${
                isMatch ? 'border-[#183B29] ring-1 ring-[#183B29]' : 'border-[#D5DEC6]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#183B29]">{kvk.name}</h2>
                  <p className="text-xs font-semibold text-[#647D42]">{kvk.institution}</p>
                </div>
                {isMatch && (
                  <span className="rounded bg-[#DDE8C9] px-2.5 py-0.5 text-xs font-semibold text-[#183B29]">
                    Selected District
                  </span>
                )}
              </div>

              <p className="mt-3 flex items-start gap-2 text-xs text-[#202820]/80">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#647D42]" />
                <span>{kvk.address}</span>
              </p>
              <p className="mt-1.5 flex items-start gap-2 text-xs text-[#202820]">
                <Buildings size={16} className="mt-0.5 shrink-0 text-[#647D42]" />
                <span>{kvk.helplineNote}</span>
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {kvk.focusCrops.map((crop) => (
                  <span
                    key={crop}
                    className="rounded border border-[#D5DEC6] bg-[#F7F5EC] px-2 py-0.5 text-[11px] font-medium text-[#183B29]"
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
  );
}
