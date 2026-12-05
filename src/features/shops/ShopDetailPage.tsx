import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowSquareOut,
  CheckCircle,
  MapPin,
  Phone,
  ShieldCheck,
} from '@phosphor-icons/react';
import { createShopEnquiry, fetchShopById } from '../../services/database/records';
import { useAuth } from '../auth/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';
import type { Shop } from '../../types/database';

export function ShopDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const prefilledCrop = params.get('crop') || '';
  const prefilledCondition = params.get('condition') || '';
  const prefilledInputs = params.get('inputs') || '';

  const [crop, setCrop] = useState(prefilledCrop || 'Rice');
  const [requestedInput, setRequestedInput] = useState(
    prefilledInputs.split(',')[0]?.trim() || '',
  );
  const [shareDiagnosisConsent, setShareDiagnosisConsent] = useState(false);
  const [farmerNote, setFarmerNote] = useState('');
  const [farmerPhone, setFarmerPhone] = useState(profile?.phone || '');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  usePageMeta(shop ? shop.shop_name : 'Shop Details');

  useEffect(() => {
    if (profile?.phone) setFarmerPhone(profile.phone);
  }, [profile?.phone]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchShopById(id)
      .then(setShop)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load shop.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSendEnquiry(e: FormEvent) {
    e.preventDefault();
    if (!shop) return;
    if (!user) {
      navigate('/login', { state: { from: `/shops/${shop.id}` } });
      return;
    }
    if (profile?.role === 'shopkeeper') {
      setSubmitError('Please log in with a Farmer account to send product enquiries.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await createShopEnquiry({
        farmer_id: user.id,
        shop_id: shop.id,
        crop: crop.trim() || 'Crop enquiry',
        condition_label:
          shareDiagnosisConsent && prefilledCondition
            ? prefilledCondition
            : 'General availability check',
        requested_input: requestedInput.trim(),
        farmer_note: farmerNote.trim() || undefined,
        farmer_phone: farmerPhone.trim() || undefined,
      });
      setSubmitSuccess(true);
      setFarmerNote('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-48 animate-pulse rounded-xl border border-[#D5DEC6] bg-white" />
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-[#D5DEC6] bg-white p-6">
          <p className="text-sm text-[#202820]">{error || 'Shop not found.'}</p>
          <Link to="/shops" className="mt-3 inline-block text-sm font-semibold text-[#183B29] underline">
            ← Back to Shops Directory
          </Link>
        </div>
      </div>
    );
  }

  const products = shop.shop_products ?? [];

  return (
    <div>
      <PageBanner
        eyebrow="Local Agri-Shop Connect"
        title={shop.shop_name}
        description={`${shop.shop_type.replace('_', ' ')} · ${shop.block}, ${shop.district}`}
        actions={
          <Link
            to="/shops"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft size={15} />
            <span>Back to Bihar Shops</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        {/* Shop Header */}
        <section className="rounded-2xl border border-[#D9DFCE] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#101810]">{shop.shop_name}</h2>
              <p className="mt-1 text-sm text-[#183B29]">
                {shop.shop_type.replace('_', ' ')} · {shop.block}, {shop.district}
              </p>
            </div>
          <div className="flex flex-wrap gap-2">
            {shop.is_demo && (
              <span className="rounded bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950">
                Demo record
              </span>
            )}
            {shop.is_verified ? (
              <span className="inline-flex items-center gap-1 rounded bg-[#DDE8C9] px-2.5 py-1 text-xs font-semibold text-[#183B29]">
                <CheckCircle size={14} weight="fill" />
                Verified Dealer
              </span>
            ) : (
              <span className="rounded border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-1 text-xs font-medium text-[#202820]/80">
                Self-registered (Unverified)
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#D5DEC6] pt-4 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[#647D42]" />
            <span>{shop.address}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Phone size={18} className="text-[#647D42]" />
              <span>{shop.phone}</span>
            </span>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-[#D5DEC6] px-3 py-1.5 text-xs font-semibold text-[#183B29] hover:bg-[#F7F5EC]"
            >
              <span>Directions</span>
              <ArrowSquareOut size={14} />
            </a>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Product Availability Table */}
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-[#183B29]">
            Available Agricultural Products ({products.length})
          </h2>

          {products.length === 0 ? (
            <p className="mt-4 text-sm text-[#202820]/75">
              This shopkeeper has not listed stock items yet. You can still send an enquiry below.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#183B29]">{prod.product_name}</div>
                    <div className="text-xs text-[#202820]/75">
                      {prod.active_ingredient} · {prod.unit_label}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {prod.price_inr !== null && (
                      <span className="font-mono-data text-sm font-semibold text-[#183B29]">
                        ₹{prod.price_inr}
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        prod.stock_status === 'in_stock'
                          ? 'bg-[#DDE8C9] text-[#183B29]'
                          : prod.stock_status === 'low_stock'
                            ? 'bg-amber-100 text-amber-950'
                            : 'bg-red-100 text-red-900'
                      }`}
                    >
                      {prod.stock_status.replace('_', ' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRequestedInput(prod.product_name)}
                      className="rounded border border-[#183B29]/25 bg-white px-2.5 py-1 text-xs font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60 cursor-pointer"
                    >
                      Select
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Send Enquiry Form */}
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#183B29]">Send Availability Enquiry</h2>
          <p className="mt-1 text-xs text-[#202820]/75">
            No online payment required. Confirm stock and pickup instructions directly with the
            shop.
          </p>

          {submitSuccess ? (
            <div className="mt-4 rounded-lg border border-[#D5DEC6] bg-[#DDE8C9]/50 p-4 text-sm text-[#183B29]">
              <div className="font-bold">Enquiry sent to {shop.shop_name}</div>
              <p className="mt-1 text-xs text-[#202820]">
                Track price quotes and pickup instructions from your Farmer Dashboard.
              </p>
              <Link
                to="/dashboard"
                className="mt-3 inline-flex min-h-[40px] items-center rounded-md bg-[#183B29] px-4 py-2 text-xs font-semibold text-[#F7F5EC]"
              >
                View in Farmer Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSendEnquiry} className="mt-4 space-y-3.5">
              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  {submitError}
                </div>
              )}

              <div>
                <label htmlFor="enq-crop" className="block text-xs font-semibold text-[#183B29]">
                  Crop
                </label>
                <input
                  id="enq-crop"
                  type="text"
                  required
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="enq-input" className="block text-xs font-semibold text-[#183B29]">
                  Requested Product or Active Ingredient
                </label>
                <input
                  id="enq-input"
                  type="text"
                  required
                  value={requestedInput}
                  onChange={(e) => setRequestedInput(e.target.value)}
                  placeholder="e.g. Mancozeb 75% WP / Trichoderma"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              {prefilledCondition && (
                <label className="flex items-start gap-2 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-3 text-xs text-[#202820]">
                  <input
                    type="checkbox"
                    checked={shareDiagnosisConsent}
                    onChange={(e) => setShareDiagnosisConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <ShieldCheck size={14} className="mr-1 inline text-[#647D42]" />
                    I consent to share my screening note (<strong>{prefilledCondition}</strong>)
                    with this shopkeeper.
                  </span>
                </label>
              )}

              <div>
                <label htmlFor="enq-phone" className="block text-xs font-semibold text-[#183B29]">
                  Your Mobile Number (Optional)
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={farmerPhone}
                  onChange={(e) => setFarmerPhone(e.target.value)}
                  placeholder="10-digit number for callback"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="enq-note" className="block text-xs font-semibold text-[#183B29]">
                  Message / Quantity Needed
                </label>
                <textarea
                  id="enq-note"
                  rows={2}
                  value={farmerNote}
                  onChange={(e) => setFarmerNote(e.target.value)}
                  placeholder="e.g. Need 500g pack for 2 acres, visiting tomorrow morning"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full rounded-md bg-[#183B29] px-4 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Sending Enquiry...'
                  : user
                    ? 'Send Enquiry to Shop'
                    : 'Log in to Send Enquiry'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
    </div>
  );
}
