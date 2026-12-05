import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import {
  ArrowSquareOut,
  CheckCircle,
  Compass,
  MapPin,
  Package,
  Phone,
  Storefront,
} from '@phosphor-icons/react';
import {
  BIHAR_DISTRICTS,
  BIHAR_KVK_CENTERS,
  findNearestKvk,
  getDistrictUniversityInfo,
} from '../../data/biharDistricts';
import { fetchActiveShops } from '../../services/database/records';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';
import type { Shop } from '../../types/database';

const DISTRICT_COORDS: Record<string, [number, number]> = {
  Patna: [25.5941, 85.1376],
  Bhagalpur: [25.2425, 86.9842],
  Muzaffarpur: [26.1197, 85.391],
  Gaya: [24.7914, 85.0002],
  Nalanda: [25.136, 85.4439],
  Samastipur: [25.8629, 85.781],
  Purnia: [25.7771, 87.4753],
};

function createPinIcon(color: string) {
  return L.divIcon({
    className: 'fr-map-pin',
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${color};border:2.5px solid #F5F5ED;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const SHOP_PIN = createPinIcon('#101810');
const KVK_PIN = createPinIcon('#183B29');

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function ShopsPage() {
  usePageMeta(
    'Local Agri-Shop Connect',
    'Discover registered agricultural input shops and Bihar KVK clinics by district and real stock availability.',
  );
  const [params] = useSearchParams();
  const initialDistrict = params.get('district') || 'All';
  const diagnosisCrop = params.get('crop') || '';
  const diagnosisCondition = params.get('condition') || '';
  const suggestedInputs = (params.get('inputs') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const [district, setDistrict] = useState<string>(initialDistrict);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [locNotice, setLocNotice] = useState<string | null>(null);
  const [showDemoPreview, setShowDemoPreview] = useState<boolean>(false);

  const activeDistrictName = district === 'All' ? 'Patna' : district;
  const nearestKvk = findNearestKvk(activeDistrictName);
  const uniInfo = getDistrictUniversityInfo(activeDistrictName);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchActiveShops(district)
      .then((list) => {
        if (active) setShops(list);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load shops.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [district]);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setLocNotice('Location services are not available in this browser.');
      return;
    }
    setLocNotice('Requesting optional location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
        setLocNotice('Sorted available shops by distance from your location.');
      },
      () => {
        setLocNotice('Location permission declined. Filter by Bihar district instead.');
      },
      { timeout: 8000 },
    );
  }

  const sortedShops = useMemo(() => {
    if (!userCoords) return shops;
    return [...shops].sort(
      (a, b) =>
        haversineKm(userCoords[0], userCoords[1], a.lat, a.lng) -
        haversineKm(userCoords[0], userCoords[1], b.lat, b.lng),
    );
  }, [shops, userCoords]);

  const mapCenter: [number, number] = userCoords
    ? userCoords
    : DISTRICT_COORDS[district] || [25.6, 85.4];

  const mapsFallbackUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `agricultural seed fertilizer pesticide dealer ${district === 'All' ? 'Bihar' : `${district} Bihar`}`,
  )}`;

  const shopDetailQuery = useMemo(() => {
    const sp = new URLSearchParams();
    if (diagnosisCrop) sp.set('crop', diagnosisCrop);
    if (diagnosisCondition) sp.set('condition', diagnosisCondition);
    if (suggestedInputs.length > 0) sp.set('inputs', suggestedInputs.join(','));
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
  }, [diagnosisCrop, diagnosisCondition, suggestedInputs]);

  return (
    <div>
      <PageBanner
        eyebrow="Local Agri-Shop Connect"
        title="Agricultural Suppliers & KVK Clinics in Bihar"
        description="Browse registered agricultural dealers by district, verify real stock availability, and send pickup enquiries before travelling."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by Bihar district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="min-h-[44px] rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white focus:outline-none"
            >
              <option value="All" className="text-[#101810]">
                All Bihar Districts
              </option>
              {BIHAR_DISTRICTS.map((d) => (
                <option key={d} value={d} className="text-[#101810]">
                  {d}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLocateMe}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <Compass size={16} />
              <span>Use My Location</span>
            </button>

            <a
              href={mapsFallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#D4F45B] px-4 py-2 text-xs font-semibold text-[#101810] hover:bg-[#c8eb43]"
            >
              <span>Search Google Maps</span>
              <ArrowSquareOut size={15} />
            </a>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {locNotice && <p className="text-xs font-semibold text-[#183B29]">{locNotice}</p>}

        {suggestedInputs.length > 0 && (
          <div className="rounded-xl border border-[#D9DFCE] bg-white p-4 text-xs text-[#101810]">
            <span className="font-semibold text-[#183B29]">
              Suggested inputs from your Crop Doctor screening ({diagnosisCrop} · {diagnosisCondition}):
            </span>{' '}
            {suggestedInputs.join(', ')}
          </div>
        )}

        {/* Interactive OpenStreetMap via Leaflet */}
        <section className="overflow-hidden rounded-2xl border border-[#D9DFCE] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9DFCE] px-4 py-3 text-xs">
            <span className="font-semibold text-[#183B29]">
              OpenStreetMap Discovery (Dark pins: Registered shops · Deep green: Bihar KVK clinics)
            </span>
            <span className="font-mono-data text-[#101810]/70">
              {sortedShops.length} shop(s) · {BIHAR_KVK_CENTERS.length} KVKs
            </span>
          </div>
          <div className="h-72 w-full sm:h-80">
            <MapContainer
              key={`${mapCenter[0]}-${mapCenter[1]}-${district}`}
              center={mapCenter}
              zoom={district === 'All' && !userCoords ? 7 : 10}
              scrollWheelZoom={false}
              className="h-full w-full z-10"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {sortedShops.map((shop) => (
                <Marker key={shop.id} position={[shop.lat, shop.lng]} icon={SHOP_PIN}>
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{shop.shop_name}</div>
                      <div>
                        {shop.block}, {shop.district}
                      </div>
                      <Link
                        to={`/shops/${shop.id}${shopDetailQuery}`}
                        className="mt-1 inline-block font-semibold text-[#183B29] underline"
                      >
                        View stock & send enquiry
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
              {BIHAR_KVK_CENTERS.map((kvk) => (
                <Marker key={kvk.id} position={[kvk.lat, kvk.lng]} icon={KVK_PIN}>
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{kvk.name}</div>
                      <div>{kvk.institution}</div>
                      <div>{kvk.address}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </section>

        {/* Registered Shops List or Premium Honest Empty State */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-[#101810]">Registered Agricultural Shops</h2>
            <Link
              to="/signup?role=shopkeeper"
              className="text-xs font-semibold text-[#183B29] hover:underline"
            >
              Dealer onboarding →
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="h-44 animate-pulse rounded-2xl border border-[#D9DFCE] bg-white" />
              <div className="h-44 animate-pulse rounded-2xl border border-[#D9DFCE] bg-white" />
            </div>
          ) : error ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              {error}
            </div>
          ) : sortedShops.length === 0 ? (
            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              {/* Primary Empty State & Shop Registration CTA */}
              <div className="rounded-2xl border border-[#D9DFCE] bg-white p-7 lg:col-span-7">
                <Storefront size={32} className="text-[#183B29]" />
                <h3 className="mt-3 text-xl font-bold text-[#101810]">
                  No registered dealers in {district === 'All' ? 'Bihar' : district} yet
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#101810]/75">
                  FasalRakshak AI never invents dealer names, phone numbers, stock availability, or
                  prices. When local agricultural input shops register, their verified district
                  location, product stock, and enquiry inbox appear here automatically.
                </p>

                <div className="mt-5 grid gap-3 border-t border-[#D9DFCE] pt-5 sm:grid-cols-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#183B29]">1. Dealer Registers</div>
                    <p className="mt-0.5 text-[#101810]/70">
                      Shopkeeper lists block, address, and live stock status.
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#183B29]">2. Farmer Enquires</div>
                    <p className="mt-0.5 text-[#101810]/70">
                      Share crop or diagnosis note only with explicit consent.
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#183B29]">3. Pickup Quote</div>
                    <p className="mt-0.5 text-[#101810]/70">
                      Shopkeeper confirms price and pickup instructions.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/signup?role=shopkeeper"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#D4F45B] px-5 py-2.5 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
                  >
                    Register Your Agricultural Shop
                  </Link>
                  <a
                    href={mapsFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D9DFCE] px-5 py-2.5 text-sm font-semibold text-[#183B29] hover:bg-[#F5F5ED]"
                  >
                    <span>Search Google Maps</span>
                    <ArrowSquareOut size={15} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowDemoPreview((prev) => !prev)}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                  >
                    {showDemoPreview ? 'Hide Fictional Demo Walkthrough' : 'Preview Fictional Demo Workflow'}
                  </button>
                </div>

                {showDemoPreview && (
                  <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs text-[#101810]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-950">
                        Fictional Demo Walkthrough — Not a Real Business
                      </span>
                      <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                        Sample Only
                      </span>
                    </div>
                    <p className="mt-1.5 text-[#101810]/80">
                      Illustrates how registered dealers and farmers interact once onboarded:
                    </p>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-[#101810]/85">
                      <li>
                        <strong>Fictional Dealer Card:</strong> Sample Agro Store (Block Demo,
                        {` ${activeDistrictName}`}) lists sample stock status without verified badge.
                      </li>
                      <li>
                        <strong>Consent-Gated Enquiry:</strong> Farmer selects an item and opts in
                        to attach crop screening context.
                      </li>
                      <li>
                        <strong>Shopkeeper Quote & Pickup:</strong> Dealer replies with availability,
                        indicative price, and counter collection hours.
                      </li>
                    </ol>
                  </div>
                )}
              </div>

              {/* District-based Expert/KVK Fallback */}
              <div className="rounded-2xl bg-[#183B29] p-7 text-[#F5F5ED] lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D4F45B]">
                  Verified District KVK Fallback ({activeDistrictName})
                </p>
                <h3 className="mt-2 text-xl font-bold text-white">{nearestKvk.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#D4F45B]">{uniInfo.university}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#F5F5ED]/85">
                  {nearestKvk.address}
                </p>
                <p className="mt-2 text-xs text-[#F5F5ED]/80">{nearestKvk.helplineNote}</p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link
                    to={`/experts?district=${encodeURIComponent(activeDistrictName)}`}
                    className="inline-flex min-h-[40px] items-center rounded-full bg-[#D4F45B] px-4 py-2 text-xs font-semibold text-[#101810]"
                  >
                    Open KVK Directory
                  </Link>
                  <a
                    href={uniInfo.kvkPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <span>ICAR KVK Portal</span>
                    <ArrowSquareOut size={13} />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {sortedShops.map((shop) => {
                const products = shop.shop_products ?? [];
                const inStockCount = products.filter((p) => p.stock_status !== 'out_of_stock').length;
                const distanceKm = userCoords
                  ? haversineKm(userCoords[0], userCoords[1], shop.lat, shop.lng)
                  : null;

                return (
                  <article
                    key={shop.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#D9DFCE] bg-white p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold text-[#101810]">{shop.shop_name}</h3>
                          <p className="text-xs font-medium text-[#183B29]">
                            {shop.shop_type.replace('_', ' ')} · {shop.block}, {shop.district}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {shop.is_demo && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-950">
                              Fictional Demo
                            </span>
                          )}
                          {shop.is_verified ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D4F45B] px-2.5 py-0.5 text-[11px] font-semibold text-[#101810]">
                              <CheckCircle size={12} weight="fill" />
                              Verified
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#D9DFCE] bg-[#F5F5ED] px-2.5 py-0.5 text-[11px] font-medium text-[#101810]/75">
                              Self-registered
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 flex items-start gap-1.5 text-xs text-[#101810]/80">
                        <MapPin size={15} className="mt-0.5 shrink-0 text-[#183B29]" />
                        <span>
                          {shop.address}
                          {distanceKm !== null && ` (${distanceKm.toFixed(1)} km away)`}
                        </span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#101810]/80">
                        <Phone size={15} className="shrink-0 text-[#183B29]" />
                        <span>{shop.phone}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#183B29]">
                        <Package size={15} className="shrink-0" />
                        <span>{inStockCount} listed product(s) currently available</span>
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#D9DFCE] pt-3">
                      <Link
                        to={`/shops/${shop.id}${shopDetailQuery}`}
                        className="inline-flex min-h-[40px] items-center rounded-full bg-[#183B29] px-4 py-2 text-xs font-semibold text-white hover:bg-[#101810]"
                      >
                        View Stock & Send Enquiry
                      </Link>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#D9DFCE] px-3.5 py-2 text-xs font-semibold text-[#183B29] hover:bg-[#F5F5ED]"
                      >
                        <span>Directions</span>
                        <ArrowSquareOut size={14} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
