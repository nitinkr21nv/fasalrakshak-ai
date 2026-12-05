import { useEffect, useState, type FormEvent } from 'react';
import { PencilSimple, Plus, Storefront, Trash } from '@phosphor-icons/react';
import { BIHAR_DISTRICTS } from '../../data/biharDistricts';
import {
  createShopProduct,
  deleteShopProduct,
  fetchMyShop,
  fetchShopEnquiries,
  respondToShopEnquiry,
  updateShopProduct,
  upsertMyShop,
} from '../../services/database/records';
import { useAuth } from '../auth/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import type {
  EnquiryStatus,
  ProductCategory,
  Shop,
  ShopEnquiryRecord,
  ShopProduct,
  ShopType,
  StockStatus,
} from '../../types/database';

const DISTRICT_DEFAULTS: Record<string, [number, number]> = {
  Patna: [25.5941, 85.1376],
  Bhagalpur: [25.2425, 86.9842],
  Muzaffarpur: [26.1197, 85.391],
  Gaya: [24.7914, 85.0002],
  Nalanda: [25.136, 85.4439],
  Samastipur: [25.8629, 85.781],
  Purnia: [25.7771, 87.4753],
};

export function ShopkeeperDashboardPage() {
  usePageMeta('Shopkeeper Console', 'Manage your Bihar agri-shop profile, product stock, and farmer enquiries.');
  const { user, profile } = useAuth();

  const [shop, setShop] = useState<Shop | null>(null);
  const [enquiries, setEnquiries] = useState<ShopEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Shop Profile Form
  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState<ShopType>('licensed_dealer');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [district, setDistrict] = useState(profile?.district || 'Patna');
  const [block, setBlock] = useState(profile?.block || '');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [lat, setLat] = useState(25.5941);
  const [lng, setLng] = useState(85.1376);
  const [savingShop, setSavingShop] = useState(false);

  // Product Form
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [activeIngredient, setActiveIngredient] = useState('');
  const [category, setCategory] = useState<ProductCategory>('fungicide');
  const [targetCropsText, setTargetCropsText] = useState('rice, wheat, potato');
  const [stockStatus, setStockStatus] = useState<StockStatus>('in_stock');
  const [unitLabel, setUnitLabel] = useState('500 g pack');
  const [priceInr, setPriceInr] = useState('280');
  const [savingProduct, setSavingProduct] = useState(false);

  // Enquiry Reply Drafts
  const [replyDrafts, setReplyDrafts] = useState<
    Record<string, { status: EnquiryStatus; reply: string; price: string; collection: string }>
  >({});

  async function loadShopData() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const myShop = await fetchMyShop(user.id);
      setShop(myShop);
      if (myShop) {
        setShopName(myShop.shop_name);
        setShopType(myShop.shop_type);
        setLicenseNumber(myShop.license_number || '');
        setDistrict(myShop.district);
        setBlock(myShop.block);
        setAddress(myShop.address);
        setPhone(myShop.phone);
        setLat(myShop.lat);
        setLng(myShop.lng);

        const list = await fetchShopEnquiries(myShop.id);
        setEnquiries(list);
        const draftMap: typeof replyDrafts = {};
        for (const e of list) {
          draftMap[e.id] = {
            status: e.status,
            reply: e.shop_reply || '',
            price: e.quoted_price_inr !== null ? String(e.quoted_price_inr) : '',
            collection: e.collection_instructions || '',
          };
        }
        setReplyDrafts(draftMap);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load shopkeeper console.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShopData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleSaveShop(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingShop(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await upsertMyShop(user.id, {
        shop_name: shopName.trim(),
        shop_type: shopType,
        license_number: licenseNumber.trim() || undefined,
        district,
        block: block.trim(),
        address: address.trim(),
        phone: phone.trim(),
        lat: Number(lat),
        lng: Number(lng),
      });
      setShop(saved);
      setNotice('Shop profile saved. Self-registered shops remain unverified until reviewed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save shop profile.');
    } finally {
      setSavingShop(false);
    }
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!shop) return;
    setSavingProduct(true);
    setError(null);
    try {
      const parsedPrice = priceInr.trim() ? Number(priceInr) : null;
      const targetCrops = targetCropsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingProductId) {
        await updateShopProduct(editingProductId, {
          product_name: prodName.trim(),
          active_ingredient: activeIngredient.trim(),
          category,
          target_crops: targetCrops,
          stock_status: stockStatus,
          unit_label: unitLabel.trim(),
          price_inr: parsedPrice,
        });
      } else {
        await createShopProduct(shop.id, {
          product_name: prodName.trim(),
          active_ingredient: activeIngredient.trim(),
          category,
          target_crops: targetCrops,
          target_conditions: [],
          stock_status: stockStatus,
          unit_label: unitLabel.trim(),
          price_inr: parsedPrice,
        });
      }

      setEditingProductId(null);
      setProdName('');
      setActiveIngredient('');
      await loadShopData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  }

  function startEditProduct(p: ShopProduct) {
    setEditingProductId(p.id);
    setProdName(p.product_name);
    setActiveIngredient(p.active_ingredient);
    setCategory(p.category);
    setTargetCropsText(p.target_crops.join(', '));
    setStockStatus(p.stock_status);
    setUnitLabel(p.unit_label);
    setPriceInr(p.price_inr !== null ? String(p.price_inr) : '');
  }

  async function handleDeleteProduct(productId: string) {
    try {
      await deleteShopProduct(productId);
      await loadShopData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  }

  async function handleReplyEnquiry(enquiryId: string) {
    const draft = replyDrafts[enquiryId];
    if (!draft) return;
    try {
      await respondToShopEnquiry(enquiryId, {
        status: draft.status,
        shop_reply: draft.reply.trim(),
        quoted_price_inr: draft.price.trim() ? Number(draft.price) : null,
        collection_instructions: draft.collection.trim(),
      });
      setNotice('Farmer enquiry updated.');
      await loadShopData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update enquiry.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="h-48 animate-pulse rounded-xl border border-[#D5DEC6] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D5DEC6] pb-5">
        <div className="flex items-center gap-3">
          <Storefront size={32} className="text-[#183B29]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
              Shopkeeper Console
            </p>
            <h1 className="text-2xl font-bold text-[#183B29]">
              {shop ? shop.shop_name : 'Set Up Your Agricultural Shop Profile'}
            </h1>
          </div>
        </div>
        {shop && (
          <span
            className={`rounded px-3 py-1 text-xs font-semibold ${
              shop.is_verified
                ? 'bg-[#DDE8C9] text-[#183B29]'
                : 'border border-[#D5DEC6] bg-white text-[#202820]/80'
            }`}
          >
            {shop.is_verified ? 'Verified Dealer' : 'Self-Registered (Verification Pending)'}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#D5DEC6] bg-[#DDE8C9]/60 p-4 text-sm font-medium text-[#183B29]">
          {notice}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Shop Profile Editor */}
        <section className="rounded-xl border border-[#D5DEC6] bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#183B29]">1. Shop Profile</h2>
          <form onSubmit={handleSaveShop} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="shop-name" className="block text-xs font-semibold text-[#183B29]">
                Shop Name
              </label>
              <input
                id="shop-name"
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Sabour Kisan Agro Kendra"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="shop-type" className="block text-xs font-semibold text-[#183B29]">
                  Store Type
                </label>
                <select
                  id="shop-type"
                  value={shopType}
                  onChange={(e) => setShopType(e.target.value as ShopType)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-2 text-sm"
                >
                  <option value="licensed_dealer">Licensed Dealer</option>
                  <option value="pacs_outlet">PACS Outlet</option>
                  <option value="seed_center">Seed Center</option>
                  <option value="bio_input_store">Bio-Input Store</option>
                </select>
              </div>
              <div>
                <label htmlFor="shop-lic" className="block text-xs font-semibold text-[#183B29]">
                  License No. (Optional)
                </label>
                <input
                  id="shop-lic"
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="shop-dist" className="block text-xs font-semibold text-[#183B29]">
                  District
                </label>
                <select
                  id="shop-dist"
                  value={district}
                  onChange={(e) => {
                    const d = e.target.value;
                    setDistrict(d);
                    const coords = DISTRICT_DEFAULTS[d];
                    if (coords) {
                      setLat(coords[0]);
                      setLng(coords[1]);
                    }
                  }}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-2.5 py-2 text-sm"
                >
                  {BIHAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="shop-block" className="block text-xs font-semibold text-[#183B29]">
                  Block / Market
                </label>
                <input
                  id="shop-block"
                  type="text"
                  required
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="e.g. Danapur"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="shop-addr" className="block text-xs font-semibold text-[#183B29]">
                Street Address
              </label>
              <input
                id="shop-addr"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Near Mandi Gate, Main Road"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="shop-phone" className="block text-xs font-semibold text-[#183B29]">
                Contact Number
              </label>
              <input
                id="shop-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit shop phone"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="shop-lat" className="block text-xs font-semibold text-[#183B29]">
                  Latitude (24.0–27.6)
                </label>
                <input
                  id="shop-lat"
                  type="number"
                  step="0.0001"
                  min={24}
                  max={27.6}
                  required
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm font-mono-data"
                />
              </div>
              <div>
                <label htmlFor="shop-lng" className="block text-xs font-semibold text-[#183B29]">
                  Longitude (83.0–88.5)
                </label>
                <input
                  id="shop-lng"
                  type="number"
                  step="0.0001"
                  min={83}
                  max={88.5}
                  required
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2 text-sm font-mono-data"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingShop}
              className="min-h-[44px] w-full rounded-md bg-[#183B29] px-4 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A] cursor-pointer"
            >
              {savingShop ? 'Saving Profile...' : shop ? 'Update Shop Profile' : 'Create Shop Profile'}
            </button>
          </form>
        </section>

        {/* Products & Enquiries */}
        <div className="space-y-6 lg:col-span-7">
          {/* Product CRUD */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-6">
            <h2 className="text-lg font-bold text-[#183B29]">
              2. Product Stock Catalog ({shop?.shop_products?.length || 0})
            </h2>

            {!shop ? (
              <p className="mt-2 text-sm text-[#202820]/75">
                Save your shop profile on the left first to add inventory items.
              </p>
            ) : (
              <>
                <form onSubmit={handleSaveProduct} className="mt-4 grid gap-3 rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prod-name" className="block text-xs font-semibold text-[#183B29]">
                      Product Name
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Indofil M-45"
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-ing" className="block text-xs font-semibold text-[#183B29]">
                      Active Ingredient
                    </label>
                    <input
                      id="prod-ing"
                      type="text"
                      required
                      value={activeIngredient}
                      onChange={(e) => setActiveIngredient(e.target.value)}
                      placeholder="e.g. Mancozeb 75% WP"
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-cat" className="block text-xs font-semibold text-[#183B29]">
                      Category
                    </label>
                    <select
                      id="prod-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProductCategory)}
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    >
                      <option value="fungicide">Fungicide</option>
                      <option value="bactericide">Bactericide</option>
                      <option value="insecticide">Insecticide</option>
                      <option value="bio_agent">Bio-Agent</option>
                      <option value="micronutrient">Micronutrient</option>
                      <option value="seed">Certified Seed</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-stock" className="block text-xs font-semibold text-[#183B29]">
                      Availability
                    </label>
                    <select
                      id="prod-stock"
                      value={stockStatus}
                      onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-unit" className="block text-xs font-semibold text-[#183B29]">
                      Pack / Unit Size
                    </label>
                    <input
                      id="prod-unit"
                      type="text"
                      required
                      value={unitLabel}
                      onChange={(e) => setUnitLabel(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-price" className="block text-xs font-semibold text-[#183B29]">
                      Price (INR)
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min={0}
                      step="1"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm font-mono-data"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="prod-crops" className="block text-xs font-semibold text-[#183B29]">
                      Target Crops (comma-separated)
                    </label>
                    <input
                      id="prod-crops"
                      type="text"
                      value={targetCropsText}
                      onChange={(e) => setTargetCropsText(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-white px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex gap-2">
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#183B29] px-4 py-2 text-xs font-semibold text-[#F7F5EC] cursor-pointer"
                    >
                      <Plus size={15} />
                      <span>{editingProductId ? 'Update Product' : 'Add Product'}</span>
                    </button>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProductId(null);
                          setProdName('');
                          setActiveIngredient('');
                        }}
                        className="rounded-md border border-[#D5DEC6] bg-white px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="mt-4 space-y-2.5">
                  {(shop.shop_products ?? []).map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D5DEC6] p-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#183B29]">{p.product_name}</div>
                        <div className="text-[#202820]/75">
                          {p.active_ingredient} · {p.category} · {p.unit_label}
                          {p.price_inr !== null ? ` · ₹${p.price_inr}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#DDE8C9] px-2 py-0.5 font-semibold text-[#183B29]">
                          {p.stock_status.replace('_', ' ')}
                        </span>
                        <button
                          type="button"
                          aria-label={`Edit ${p.product_name}`}
                          onClick={() => startEditProduct(p)}
                          className="rounded border border-[#D5DEC6] p-1.5 text-[#183B29] hover:bg-[#F7F5EC] cursor-pointer"
                        >
                          <PencilSimple size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${p.product_name}`}
                          onClick={() => handleDeleteProduct(p.id)}
                          className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Incoming Farmer Enquiries */}
          <section className="rounded-xl border border-[#D5DEC6] bg-white p-6">
            <h2 className="text-lg font-bold text-[#183B29]">
              3. Incoming Farmer Enquiries ({enquiries.length})
            </h2>

            {enquiries.length === 0 ? (
              <p className="mt-3 text-sm text-[#202820]/75">
                No incoming farmer enquiries yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {enquiries.map((enq) => {
                  const draft = replyDrafts[enq.id] || {
                    status: enq.status,
                    reply: '',
                    price: '',
                    collection: '',
                  };
                  return (
                    <div
                      key={enq.id}
                      className="rounded-lg border border-[#D5DEC6] bg-[#F7F5EC] p-4 text-xs space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#183B29]">{enq.requested_input}</span>
                          <span className="ml-2 text-[#202820]/75">
                            {enq.crop} · {enq.condition_label}
                          </span>
                        </div>
                        <span className="font-mono-data text-[#202820]/65">
                          {new Date(enq.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      {enq.farmer_note && (
                        <p className="text-[#202820]">
                          <strong>Farmer note:</strong> {enq.farmer_note}
                        </p>
                      )}
                      {enq.farmer_phone && (
                        <p className="text-[#202820]">
                          <strong>Farmer phone:</strong> {enq.farmer_phone}
                        </p>
                      )}

                      <div className="grid gap-2 pt-1 sm:grid-cols-2">
                        <select
                          aria-label="Enquiry status"
                          value={draft.status}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, status: e.target.value as EnquiryStatus },
                            }))
                          }
                          className="rounded border border-[#D5DEC6] bg-white px-2.5 py-1.5"
                        >
                          <option value="pending">Pending</option>
                          <option value="quoted">Quoted (Available)</option>
                          <option value="ready_for_pickup">Ready for Pickup</option>
                          <option value="completed">Completed</option>
                          <option value="unavailable">Unavailable</option>
                        </select>
                        <input
                          type="number"
                          min={0}
                          placeholder="Quoted Price (INR)"
                          value={draft.price}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, price: e.target.value },
                            }))
                          }
                          className="rounded border border-[#D5DEC6] bg-white px-2.5 py-1.5 font-mono-data"
                        />
                        <input
                          type="text"
                          placeholder="Availability reply message"
                          value={draft.reply}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, reply: e.target.value },
                            }))
                          }
                          className="rounded border border-[#D5DEC6] bg-white px-2.5 py-1.5 sm:col-span-2"
                        />
                        <input
                          type="text"
                          placeholder="Collection instructions (e.g. Counter 2, 9 AM–6 PM)"
                          value={draft.collection}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, collection: e.target.value },
                            }))
                          }
                          className="rounded border border-[#D5DEC6] bg-white px-2.5 py-1.5 sm:col-span-2"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleReplyEnquiry(enq.id)}
                        className="rounded bg-[#183B29] px-3.5 py-1.5 font-semibold text-[#F7F5EC] hover:bg-[#23523A] cursor-pointer"
                      >
                        Send Response & Instructions
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
