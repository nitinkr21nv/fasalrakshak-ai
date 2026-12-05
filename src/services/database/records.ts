import { supabase } from './supabaseClient';
import { listGuestReports, type LocalGuestReport } from '../storage/localReports';
import type {
  CropReportRecord,
  EnquiryStatus,
  ProductCategory,
  RecoveryLogRecord,
  RecoveryStatus,
  RecoveryTrend,
  Shop,
  ShopEnquiryRecord,
  ShopProduct,
  ShopType,
  StockStatus,
} from '../../types/database';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export async function fetchActiveShops(district?: string): Promise<Shop[]> {
  const client = requireSupabase();
  let query = client
    .from('shops')
    .select('*, shop_products(*)')
    .eq('is_active', true)
    .order('is_verified', { ascending: false })
    .order('created_at', { ascending: false });

  if (district && district !== 'All') {
    query = query.eq('district', district);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Shop[]) ?? [];
}

export async function fetchShopById(shopId: string): Promise<Shop | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shops')
    .select('*, shop_products(*)')
    .eq('id', shopId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Shop | null) ?? null;
}

export async function fetchMyShop(ownerId: string): Promise<Shop | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shops')
    .select('*, shop_products(*)')
    .eq('owner_id', ownerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Shop | null) ?? null;
}

export async function upsertMyShop(
  ownerId: string,
  payload: {
    shop_name: string;
    shop_type: ShopType;
    license_number?: string;
    district: string;
    block: string;
    address: string;
    phone: string;
    lat: number;
    lng: number;
  },
): Promise<Shop> {
  const client = requireSupabase();
  const existing = await fetchMyShop(ownerId);

  if (existing) {
    const { data, error } = await client
      .from('shops')
      .update({
        shop_name: payload.shop_name,
        shop_type: payload.shop_type,
        license_number: payload.license_number || null,
        district: payload.district,
        block: payload.block,
        address: payload.address,
        phone: payload.phone,
        lat: payload.lat,
        lng: payload.lng,
      })
      .eq('id', existing.id)
      .eq('owner_id', ownerId)
      .select('*, shop_products(*)')
      .single();
    if (error) throw new Error(error.message);
    return data as Shop;
  }

  const { data, error } = await client
    .from('shops')
    .insert({
      owner_id: ownerId,
      shop_name: payload.shop_name,
      shop_type: payload.shop_type,
      license_number: payload.license_number || null,
      district: payload.district,
      block: payload.block,
      address: payload.address,
      phone: payload.phone,
      lat: payload.lat,
      lng: payload.lng,
    })
    .select('*, shop_products(*)')
    .single();
  if (error) throw new Error(error.message);
  return data as Shop;
}

export async function createShopProduct(
  shopId: string,
  payload: {
    product_name: string;
    active_ingredient: string;
    category: ProductCategory;
    target_crops: string[];
    target_conditions: string[];
    stock_status: StockStatus;
    unit_label: string;
    price_inr: number | null;
  },
): Promise<ShopProduct> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_products')
    .insert({ shop_id: shopId, ...payload })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ShopProduct;
}

export async function updateShopProduct(
  productId: string,
  payload: Partial<{
    product_name: string;
    active_ingredient: string;
    category: ProductCategory;
    target_crops: string[];
    target_conditions: string[];
    stock_status: StockStatus;
    unit_label: string;
    price_inr: number | null;
  }>,
): Promise<ShopProduct> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_products')
    .update(payload)
    .eq('id', productId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ShopProduct;
}

export async function deleteShopProduct(productId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('shop_products').delete().eq('id', productId);
  if (error) throw new Error(error.message);
}

export async function saveCropReport(
  farmerId: string,
  report: Omit<LocalGuestReport, 'id' | 'createdAt'>,
): Promise<CropReportRecord> {
  const client = requireSupabase();
  const status =
    report.mode === 'advisory_only'
      ? 'unsupported_crop'
      : report.plantResult
        ? report.plantResult.status === 'inconsistent'
          ? 'inconsistent'
          : report.plantResult.status === 'unknown'
            ? 'unknown'
            : report.singleResult?.status ?? 'success'
        : report.singleResult?.status ?? 'uncertain';

  const { data, error } = await client
    .from('crop_reports')
    .insert({
      farmer_id: farmerId,
      mode: report.mode,
      status,
      predicted_class: report.singleResult?.predictedClass ?? null,
      crop: report.singleResult?.crop ?? report.context.selectedCrop,
      organ: report.singleResult?.organ ?? report.context.selectedOrgan,
      condition:
        report.singleResult?.conditionDisplay ??
        report.singleResult?.condition ??
        report.recommendation.headline,
      confidence: report.singleResult?.confidence ?? null,
      healthy_probability:
        report.plantResult?.plantHealthyProbability ??
        report.singleResult?.healthyProbability ??
        null,
      energy: report.singleResult?.energy ?? null,
      conformal_set: report.singleResult?.possibleConditions95 ?? [],
      field_context: report.context,
      guidance_snapshot: {
        headline: report.recommendation.headline,
        interpretation: report.recommendation.interpretation,
        supplierSearchTerms: report.recommendation.supplierSearchTerms,
      },
      district: report.context.district,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as CropReportRecord;
}

export async function fetchMyCropReports(farmerId: string): Promise<CropReportRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('crop_reports')
    .select('*')
    .eq('farmer_id', farmerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as CropReportRecord[]) ?? [];
}

export async function updateCropReportRecoveryStatus(
  reportId: string,
  farmerId: string,
  recoveryStatus: RecoveryStatus,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('crop_reports')
    .update({ recovery_status: recoveryStatus })
    .eq('id', reportId)
    .eq('farmer_id', farmerId);
  if (error) throw new Error(error.message);
}

export async function fetchRecoveryLogs(reportId: string): Promise<RecoveryLogRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('recovery_logs')
    .select('*')
    .eq('report_id', reportId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as RecoveryLogRecord[]) ?? [];
}

export async function createRecoveryLog(payload: {
  report_id: string;
  farmer_id: string;
  day_number: number;
  trend: RecoveryTrend;
  treatment_applied?: string;
  notes?: string;
  followup_healthy_prob?: number | null;
  followup_confidence?: number | null;
  followup_status?: string | null;
}): Promise<RecoveryLogRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('recovery_logs')
    .insert({
      report_id: payload.report_id,
      farmer_id: payload.farmer_id,
      day_number: payload.day_number,
      trend: payload.trend,
      treatment_applied: payload.treatment_applied || null,
      notes: payload.notes || null,
      followup_healthy_prob: payload.followup_healthy_prob ?? null,
      followup_confidence: payload.followup_confidence ?? null,
      followup_status: payload.followup_status ?? null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);

  const nextStatus: RecoveryStatus =
    payload.trend === 'worsening'
      ? 'escalated'
      : payload.trend === 'improving'
        ? 'improving'
        : 'active';
  await updateCropReportRecoveryStatus(payload.report_id, payload.farmer_id, nextStatus);

  return data as RecoveryLogRecord;
}

export async function createShopEnquiry(payload: {
  farmer_id: string;
  shop_id: string;
  report_id?: string | null;
  crop: string;
  condition_label: string;
  requested_input: string;
  farmer_note?: string;
  farmer_phone?: string;
}): Promise<ShopEnquiryRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_enquiries')
    .insert({
      farmer_id: payload.farmer_id,
      shop_id: payload.shop_id,
      report_id: payload.report_id ?? null,
      crop: payload.crop,
      condition_label: payload.condition_label,
      requested_input: payload.requested_input,
      farmer_note: payload.farmer_note || null,
      farmer_phone: payload.farmer_phone || null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ShopEnquiryRecord;
}

export async function fetchFarmerEnquiries(farmerId: string): Promise<ShopEnquiryRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_enquiries')
    .select('*, shops(id, shop_name, district, block, phone, address)')
    .eq('farmer_id', farmerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ShopEnquiryRecord[]) ?? [];
}

export async function fetchShopEnquiries(shopId: string): Promise<ShopEnquiryRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_enquiries')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ShopEnquiryRecord[]) ?? [];
}

export async function respondToShopEnquiry(
  enquiryId: string,
  payload: {
    status: EnquiryStatus;
    shop_reply: string;
    quoted_price_inr: number | null;
    collection_instructions: string;
  },
): Promise<ShopEnquiryRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('shop_enquiries')
    .update({
      status: payload.status,
      shop_reply: payload.shop_reply,
      quoted_price_inr: payload.quoted_price_inr,
      collection_instructions: payload.collection_instructions,
    })
    .eq('id', enquiryId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ShopEnquiryRecord;
}

export async function syncGuestReportsCount(): Promise<number> {
  const all = await listGuestReports();
  return all.length;
}
