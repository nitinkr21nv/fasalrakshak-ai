import type { KvkCenter } from '../types/crop';

export const BIHAR_DISTRICTS: readonly string[] = [
  'Araria',
  'Arwal',
  'Aurangabad',
  'Banka',
  'Begusarai',
  'Bhagalpur',
  'Bhojpur',
  'Buxar',
  'Darbhanga',
  'East Champaran',
  'Gaya',
  'Gopalganj',
  'Jamui',
  'Jehanabad',
  'Kaimur',
  'Katihar',
  'Khagaria',
  'Kishanganj',
  'Lakhisarai',
  'Madhepura',
  'Madhubani',
  'Munger',
  'Muzaffarpur',
  'Nalanda',
  'Nawada',
  'Patna',
  'Purnia',
  'Rohtas',
  'Saharsa',
  'Samastipur',
  'Saran',
  'Sheikhpura',
  'Sheohar',
  'Sitamarhi',
  'Siwan',
  'Supaul',
  'Vaishali',
  'West Champaran',
] as const;

export const BIHAR_KVK_CENTERS: readonly KvkCenter[] = [
  {
    id: 'kvk-sabour-bhagalpur',
    name: 'KVK Sabour (BAU Campus)',
    district: 'Bhagalpur',
    institution: 'Bihar Agricultural University (BAU), Sabour',
    address: 'BAU Campus, Sabour, Bhagalpur, Bihar 813210',
    lat: 25.2355,
    lng: 87.0439,
    focusCrops: ['Rice', 'Wheat', 'Maize', 'Mango', 'Banana'],
    helplineNote: 'Plant pathology clinic and Sabour seed advisory desk',
  },
  {
    id: 'kvk-barh-patna',
    name: 'KVK Barh',
    district: 'Patna',
    institution: 'Bihar Agricultural University (BAU), Sabour',
    address: 'Agwanpur, Barh, Patna, Bihar 803213',
    lat: 25.4792,
    lng: 85.7102,
    focusCrops: ['Rice', 'Wheat', 'Potato', 'Tomato', 'Brinjal'],
    helplineNote: 'Vegetable blight and cereal pest diagnostic support',
  },
  {
    id: 'kvk-manpur-gaya',
    name: 'KVK Manpur',
    district: 'Gaya',
    institution: 'Bihar Agricultural University (BAU), Sabour',
    address: 'Manpur, Gaya, Bihar 823003',
    lat: 24.8035,
    lng: 85.0258,
    focusCrops: ['Rice', 'Wheat', 'Pulses', 'Maize', 'Potato'],
    helplineNote: 'Dryland moisture conservation and Kharif/Rabi crop clinic',
  },
  {
    id: 'kvk-saraiya-muzaffarpur',
    name: 'KVK Saraiya (Turki)',
    district: 'Muzaffarpur',
    institution: 'Dr. Rajendra Prasad Central Agricultural University (RPCAU), Pusa',
    address: 'Saraiya, Muzaffarpur, Bihar 843126',
    lat: 26.0268,
    lng: 85.1587,
    focusCrops: ['Litchi', 'Maize', 'Rice', 'Banana', 'Mango'],
    helplineNote: 'North Bihar horticulture, litchi, and makhana advisory',
  },
  {
    id: 'kvk-pusa-samastipur',
    name: 'KVK Birauli / RPCAU Pusa',
    district: 'Samastipur',
    institution: 'Dr. Rajendra Prasad Central Agricultural University (RPCAU), Pusa',
    address: 'Pusa, Samastipur, Bihar 848125',
    lat: 25.9838,
    lng: 85.6725,
    focusCrops: ['Maize', 'Rice', 'Wheat', 'Sugarcane', 'Banana'],
    helplineNote: 'Central agricultural research diagnostics and bio-input testing',
  },
  {
    id: 'kvk-harnaut-nalanda',
    name: 'KVK Harnaut',
    district: 'Nalanda',
    institution: 'Bihar Agricultural University (BAU), Sabour',
    address: 'Harnaut, Nalanda, Bihar 803110',
    lat: 25.3679,
    lng: 85.5342,
    focusCrops: ['Potato', 'Rice', 'Wheat', 'Tomato', 'Brinjal'],
    helplineNote: 'Potato late blight and zero-tillage wheat advisory',
  },
  {
    id: 'kvk-jalalgarh-purnia',
    name: 'KVK Jalalgarh',
    district: 'Purnia',
    institution: 'Bihar Agricultural University (BAU), Sabour',
    address: 'Jalalgarh, Purnia, Bihar 854327',
    lat: 25.9219,
    lng: 87.5234,
    focusCrops: ['Maize', 'Rice', 'Banana', 'Makhana', 'Potato'],
    helplineNote: 'Kosi belt winter maize and banana wilt advisory',
  },
] as const;

export function getDistrictUniversityInfo(district: string): {
  university: string;
  portalUrl: string;
  kvkPortalUrl: string;
} {
  const rpcauDistricts = new Set([
    'darbhanga',
    'east champaran',
    'gopalganj',
    'madhubani',
    'muzaffarpur',
    'samastipur',
    'saran',
    'sheohar',
    'sitamarhi',
    'siwan',
    'vaishali',
    'west champaran',
    'begusarai',
    'khagaria',
  ]);
  if (rpcauDistricts.has(district.trim().toLowerCase())) {
    return {
      university: 'Dr. Rajendra Prasad Central Agricultural University (RPCAU), Pusa',
      portalUrl: 'https://www.rpcau.ac.in/',
      kvkPortalUrl: 'https://kvk.icar.gov.in/',
    };
  }
  return {
    university: 'Bihar Agricultural University (BAU), Sabour',
    portalUrl: 'https://bausabour.ac.in/',
    kvkPortalUrl: 'https://kvk.icar.gov.in/',
  };
}

export function findNearestKvk(district: string): KvkCenter {
  const exact = BIHAR_KVK_CENTERS.find(
    (kvk) => kvk.district.toLowerCase() === district.trim().toLowerCase(),
  );
  if (exact) return exact;

  const northBihar = new Set([
    'darbhanga',
    'madhubani',
    'sitamarhi',
    'sheohar',
    'east champaran',
    'west champaran',
    'vaishali',
    'saran',
    'siwan',
    'gopalganj',
    'begusarai',
    'khagaria',
  ]);
  const kosiSeemanchal = new Set([
    'araria',
    'katihar',
    'kishanganj',
    'madhepura',
    'saharsa',
    'supaul',
  ]);
  const southWest = new Set(['arwal', 'aurangabad', 'bhojpur', 'buxar', 'jehanabad', 'kaimur', 'nawada', 'rohtas']);

  const lower = district.trim().toLowerCase();
  if (kosiSeemanchal.has(lower)) return BIHAR_KVK_CENTERS[6]!; // Purnia
  if (northBihar.has(lower)) return BIHAR_KVK_CENTERS[3]!; // Muzaffarpur
  if (southWest.has(lower)) return BIHAR_KVK_CENTERS[2]!; // Gaya
  return BIHAR_KVK_CENTERS[1]!; // Barh Patna fallback
}
