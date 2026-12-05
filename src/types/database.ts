import type { FarmerFieldContext, ModelPredictionItem, ScreeningStatus } from './crop';

export type UserRole = 'farmer' | 'shopkeeper';

export type ShopType = 'licensed_dealer' | 'pacs_outlet' | 'seed_center' | 'bio_input_store';
export type ProductCategory =
  | 'fungicide'
  | 'bactericide'
  | 'insecticide'
  | 'bio_agent'
  | 'micronutrient'
  | 'seed';
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type RecoveryStatus = 'active' | 'improving' | 'recovered' | 'escalated';
export type RecoveryTrend = 'improving' | 'stable' | 'worsening';
export type EnquiryStatus = 'pending' | 'quoted' | 'ready_for_pickup' | 'completed' | 'unavailable';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  district: string;
  block: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShopProduct {
  id: string;
  shop_id: string;
  product_name: string;
  active_ingredient: string;
  category: ProductCategory;
  target_crops: string[];
  target_conditions: string[];
  stock_status: StockStatus;
  unit_label: string;
  price_inr: number | null;
  created_at: string;
  updated_at: string;
}

export interface Shop {
  id: string;
  owner_id: string;
  shop_name: string;
  shop_type: ShopType;
  license_number: string | null;
  district: string;
  block: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  is_verified: boolean;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  shop_products?: ShopProduct[];
}

export interface CropReportRecord {
  id: string;
  farmer_id: string;
  mode: 'single' | 'whole_plant' | 'advisory_only';
  status: ScreeningStatus;
  predicted_class: string | null;
  crop: string;
  organ: string | null;
  condition: string | null;
  confidence: number | null;
  healthy_probability: number | null;
  energy: number | null;
  conformal_set: ModelPredictionItem[];
  field_context: Partial<FarmerFieldContext>;
  guidance_snapshot: {
    headline?: string;
    interpretation?: string;
    supplierSearchTerms?: string[];
  };
  recovery_status: RecoveryStatus;
  district: string;
  created_at: string;
  updated_at: string;
}

export interface RecoveryLogRecord {
  id: string;
  report_id: string;
  farmer_id: string;
  day_number: number;
  trend: RecoveryTrend;
  treatment_applied: string | null;
  notes: string | null;
  followup_healthy_prob: number | null;
  followup_confidence: number | null;
  followup_status: string | null;
  created_at: string;
}

export interface ShopEnquiryRecord {
  id: string;
  farmer_id: string;
  shop_id: string;
  report_id: string | null;
  crop: string;
  condition_label: string;
  requested_input: string;
  farmer_note: string | null;
  farmer_phone: string | null;
  status: EnquiryStatus;
  shop_reply: string | null;
  quoted_price_inr: number | null;
  collection_instructions: string | null;
  created_at: string;
  updated_at: string;
  shops?: Pick<Shop, 'id' | 'shop_name' | 'district' | 'block' | 'phone' | 'address'>;
}
