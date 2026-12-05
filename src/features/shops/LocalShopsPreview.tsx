import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Buildings } from '@phosphor-icons/react';
import { BIHAR_DISTRICTS, BIHAR_KVK_CENTERS } from '../../data/biharDistricts';

export function LocalShopsPreview() {
  const [params] = useSearchParams();
  const [district, setDistrict] = useState(params.get('district') || 'Patna');

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#BBF7D0] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#14532D]">
              Bihar Krishi Vigyan Kendras (KVKs) & Dealer Directory
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Verified institutional plant clinics across Bihar. Interactive Leaflet map and
              shopkeeper inventory connect in Phase 4.
            </p>
          </div>
          <select
            aria-label="Filter Bihar district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-sm font-medium text-[#0F172A]"
          >
            {BIHAR_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {BIHAR_KVK_CENTERS.map((kvk) => {
          const isMatch = kvk.district.toLowerCase() === district.toLowerCase();
          return (
            <div
              key={kvk.id}
              className={`rounded-2xl border bg-white p-4 ${
                isMatch ? 'border-[#15803D] ring-1 ring-[#15803D]' : 'border-[#BBF7D0]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#14532D]">{kvk.name}</h2>
                  <p className="text-xs font-medium text-[#15803D]">{kvk.institution}</p>
                </div>
                {isMatch && (
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
                    District Match
                  </span>
                )}
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-[#475569]">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#15803D]" />
                <span>{kvk.address}</span>
              </p>
              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#0F172A]">
                <Buildings size={15} className="mt-0.5 shrink-0 text-[#15803D]" />
                <span>{kvk.helplineNote}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {kvk.focusCrops.map((crop) => (
                  <span
                    key={crop}
                    className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#14532D]"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
