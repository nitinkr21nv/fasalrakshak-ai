import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CloudArrowUp,
  Heartbeat,
  Storefront,
  UserCircle,
} from '@phosphor-icons/react';
import { useAuth } from '../auth/AuthContext';
import {
  fetchFarmerEnquiries,
  fetchMyCropReports,
  saveCropReport,
} from '../../services/database/records';
import { listGuestReports, type LocalGuestReport } from '../../services/storage/localReports';
import { usePageMeta } from '../../hooks/usePageMeta';
import type { CropReportRecord, ShopEnquiryRecord } from '../../types/database';

export function FarmerDashboardPage() {
  usePageMeta('Farmer Dashboard', 'Manage saved crop screening reports, recovery logs, and shop enquiries.');
  const { user, profile } = useAuth();

  const [reports, setReports] = useState<CropReportRecord[]>([]);
  const [enquiries, setEnquiries] = useState<ShopEnquiryRecord[]>([]);
  const [localDrafts, setLocalDrafts] = useState<LocalGuestReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [cloudReports, myEnquiries, guest] = await Promise.all([
        fetchMyCropReports(user.id),
        fetchFarmerEnquiries(user.id),
        listGuestReports().catch(() => []),
      ]);
      setReports(cloudReports);
      setEnquiries(myEnquiries);
      setLocalDrafts(guest);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleSyncLocalReports() {
    if (!user || localDrafts.length === 0) return;
    setSyncing(true);
    try {
      for (const draft of localDrafts.slice(0, 5)) {
        await saveCropReport(user.id, {
          mode: draft.mode,
          context: draft.context,
          singleResult: draft.singleResult,
          plantResult: draft.plantResult,
          recommendation: draft.recommendation,
        });
      }
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sync browser screenings.');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Welcome Header */}
      <section className="flex flex-col gap-4 rounded-xl border border-[#D5DEC6] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <UserCircle size={40} className="shrink-0 text-[#183B29]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              Farmer Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#183B29]">
              Welcome, {profile?.full_name || user?.email}
            </h1>
            <p className="mt-0.5 text-sm text-[#202820]/75">
              District: {profile?.district || 'Patna'}
              {profile?.block ? ` · Block: ${profile.block}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/diagnose"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#183B29] px-4 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A]"
          >
            <Camera size={18} />
            <span>Quick Crop Scan</span>
          </Link>
          <Link
            to="/recovery"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-4 py-2.5 text-sm font-semibold text-[#183B29]"
          >
            <Heartbeat size={18} />
            <span>Recovery Tracker</span>
          </Link>
          <Link
            to="/shops"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#D5DEC6] bg-white px-4 py-2.5 text-sm font-semibold text-[#183B29]"
          >
            <Storefront size={18} />
            <span>Find Shops</span>
          </Link>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {/* Optional Sync Banner for Local Browser Reports */}
      {localDrafts.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#D5DEC6] bg-[#DDE8C9]/45 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#183B29]">
            <strong>{localDrafts.length} offline browser screening(s)</strong> found in local
            storage. Save them to your cloud account for recovery tracking.
          </div>
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncLocalReports}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#183B29] px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EC] cursor-pointer"
          >
            <CloudArrowUp size={15} />
            <span>{syncing ? 'Syncing...' : 'Sync Recent Screenings'}</span>
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Saved Diagnosis Reports */}
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#183B29]">
              Saved Diagnosis Reports ({reports.length})
            </h2>
            <Link to="/diagnose" className="text-xs font-semibold text-[#647D42] hover:underline">
              + New Scan
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 h-32 animate-pulse rounded-lg bg-[#F7F5EC]" />
          ) : reports.length === 0 ? (
            <div className="mt-4 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-6 text-center text-sm text-[#202820]/75">
              No saved cloud reports yet. Run a screening in Crop Doctor and click{' '}
              <strong>Save Report</strong>.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {reports.map((rep) => (
                <article
                  key={rep.id}
                  className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#183B29]">
                        {rep.guidance_snapshot?.headline || rep.condition || rep.crop}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#202820]/75">
                        Crop: {rep.crop} · Status: {rep.status} · District: {rep.district}
                      </p>
                    </div>
                    <span className="rounded bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#183B29] border border-[#D5DEC6]">
                      Recovery: {rep.recovery_status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D5DEC6] pt-2.5 text-xs">
                    <span className="font-mono-data text-[#202820]/65">
                      {new Date(rep.created_at).toLocaleDateString()}
                      {rep.confidence !== null
                        ? ` · ${(rep.confidence * 100).toFixed(1)}% match`
                        : ''}
                    </span>
                    <div className="flex gap-3">
                      <Link
                        to={`/recovery?reportId=${encodeURIComponent(rep.id)}`}
                        className="font-semibold text-[#183B29] hover:underline"
                      >
                        Track Recovery →
                      </Link>
                      <Link
                        to={`/shops?district=${encodeURIComponent(rep.district)}&crop=${encodeURIComponent(rep.crop)}`}
                        className="font-semibold text-[#647D42] hover:underline"
                      >
                        Find Suppliers
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Sent Shop Enquiries */}
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#183B29]">
              Sent Shop Enquiries ({enquiries.length})
            </h2>
            <Link to="/shops" className="text-xs font-semibold text-[#647D42] hover:underline">
              Browse Shops
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 h-32 animate-pulse rounded-lg bg-[#F7F5EC]" />
          ) : enquiries.length === 0 ? (
            <div className="mt-4 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-6 text-center text-sm text-[#202820]/75">
              No shop enquiries sent yet. Open Agri-Shop Connect to ask local dealers about stock.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {enquiries.map((enq) => (
                <article
                  key={enq.id}
                  className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-4 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#183B29]">{enq.requested_input}</div>
                      <div className="text-[#202820]/75">
                        {enq.shops?.shop_name || 'Local Shop'} · {enq.crop}
                      </div>
                    </div>
                    <span className="rounded bg-[#DDE8C9] px-2 py-0.5 text-[11px] font-semibold text-[#183B29]">
                      {enq.status.replace('_', ' ')}
                    </span>
                  </div>

                  {enq.quoted_price_inr !== null && (
                    <div className="mt-2 font-mono-data font-semibold text-[#183B29]">
                      Quoted Price: ₹{enq.quoted_price_inr}
                    </div>
                  )}
                  {enq.shop_reply && (
                    <p className="mt-1.5 text-[#202820]">
                      <strong>Shop Reply:</strong> {enq.shop_reply}
                    </p>
                  )}
                  {enq.collection_instructions && (
                    <p className="mt-1 rounded bg-white p-2 text-[#183B29] border border-[#D5DEC6]">
                      <strong>Pickup Instructions:</strong> {enq.collection_instructions}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
