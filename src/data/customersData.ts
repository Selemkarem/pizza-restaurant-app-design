// === Customers Database ===

export type CustomerTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface CustomerRecord {
  id: string; // unique customer ID
  name: string;
  phone: string; // primary identifier
  email?: string;
  addresses: string[]; // all addresses used
  primaryAddress: string;
  registeredAt: string; // ISO date when first registered
  lastOrderAt?: string; // ISO date of last order
  orderCount: number;
  totalSpent: number;
  averageOrderValue: number;
  loyaltyPoints: number;
  tier: CustomerTier;
  notes?: string; // admin notes about this customer
  status: 'active' | 'blocked' | 'inactive';
  preferredPayment?: string;
  language?: 'ar' | 'en';
}

// Calculate tier based on total spent
export function calculateTier(totalSpent: number): CustomerTier {
  if (totalSpent >= 1500) return 'platinum';
  if (totalSpent >= 800) return 'gold';
  if (totalSpent >= 300) return 'silver';
  return 'bronze';
}

// Tier display info
export const tierConfig: Record<CustomerTier, { label: string; emoji: string; color: string; bg: string }> = {
  platinum: { label: 'بلاتيني', emoji: '💎', color: 'text-purple-700', bg: 'bg-purple-100' },
  gold: { label: 'ذهبي', emoji: '🥇', color: 'text-amber-700', bg: 'bg-amber-100' },
  silver: { label: 'فضي', emoji: '🥈', color: 'text-slate-700', bg: 'bg-slate-200' },
  bronze: { label: 'برونزي', emoji: '🥉', color: 'text-orange-700', bg: 'bg-orange-100' },
};

// Sample initial customers (for demo, will be populated by real orders too)
export const initialCustomers: CustomerRecord[] = [
  {
    id: 'cust-001',
    name: 'كريم أحمد محمد',
    phone: '01152269389',
    email: 'kareem.ahmed@gmail.com',
    addresses: [
      'القاهرة، مدينة نصر، شارع مكرم عبيد، عمارة 25، شقة 12',
      'القاهرة، الزمالك، شارع 26 يوليو، عمارة 8',
    ],
    primaryAddress: 'القاهرة، مدينة نصر، شارع مكرم عبيد، عمارة 25، شقة 12',
    registeredAt: '2024-03-15T10:00:00Z',
    lastOrderAt: '2026-01-15T20:30:00Z',
    orderCount: 23,
    totalSpent: 1850,
    averageOrderValue: 80,
    loyaltyPoints: 925,
    tier: 'platinum',
    status: 'active',
    preferredPayment: 'vodafone',
    language: 'ar',
    notes: 'عميل VIP - دائماً يطلب بيتزا بيبروني مع زيادة جبنة',
  },
  {
    id: 'cust-002',
    name: 'فاطمة محمود حسن',
    phone: '01155667788',
    email: 'fatma.mahmoud@yahoo.com',
    addresses: ['القاهرة، المعادي، شارع 9، عمارة 15، الدور 3'],
    primaryAddress: 'القاهرة، المعادي، شارع 9، عمارة 15، الدور 3',
    registeredAt: '2024-05-22T14:00:00Z',
    lastOrderAt: '2026-01-14T19:00:00Z',
    orderCount: 15,
    totalSpent: 980,
    averageOrderValue: 65,
    loyaltyPoints: 490,
    tier: 'gold',
    status: 'active',
    preferredPayment: 'cash',
    language: 'ar',
  },
  {
    id: 'cust-003',
    name: 'محمد علي الشحات',
    phone: '01233445566',
    email: 'mohamed.elshahat@gmail.com',
    addresses: ['الجيزة، 6 أكتوبر، الحي السابع، عمارة 8، شقة 3'],
    primaryAddress: 'الجيزة، 6 أكتوبر، الحي السابع، عمارة 8، شقة 3',
    registeredAt: '2024-08-10T11:30:00Z',
    lastOrderAt: '2026-01-13T21:15:00Z',
    orderCount: 8,
    totalSpent: 540,
    averageOrderValue: 67,
    loyaltyPoints: 270,
    tier: 'silver',
    status: 'active',
    preferredPayment: 'orange',
    language: 'ar',
  },
  {
    id: 'cust-004',
    name: 'نورا إبراهيم',
    phone: '01099887766',
    email: 'nora.ibrahim@hotmail.com',
    addresses: ['القاهرة، مصر الجديدة، شارع الميرغني، عمارة 44'],
    primaryAddress: 'القاهرة، مصر الجديدة، شارع الميرغني، عمارة 44',
    registeredAt: '2024-09-05T16:00:00Z',
    lastOrderAt: '2026-01-12T18:30:00Z',
    orderCount: 5,
    totalSpent: 320,
    averageOrderValue: 64,
    loyaltyPoints: 160,
    tier: 'silver',
    status: 'active',
    preferredPayment: 'etisalat',
    language: 'ar',
  },
  {
    id: 'cust-005',
    name: 'خالد عزت محمد',
    phone: '01122334455',
    addresses: ['الجيزة، الشيخ زايد، الحي الرابع، فيلا 78'],
    primaryAddress: 'الجيزة، الشيخ زايد، الحي الرابع، فيلا 78',
    registeredAt: '2024-10-20T09:45:00Z',
    lastOrderAt: '2026-01-10T20:00:00Z',
    orderCount: 12,
    totalSpent: 720,
    averageOrderValue: 60,
    loyaltyPoints: 360,
    tier: 'gold',
    status: 'active',
    preferredPayment: 'card',
    language: 'ar',
    notes: 'يفضل التوصيل بعد الساعة 8 مساءً',
  },
  {
    id: 'cust-006',
    name: 'سارة عبد الرحمن',
    phone: '01566778899',
    email: 'sara.abdelrahman@gmail.com',
    addresses: ['القاهرة، المهندسين، شارع جامعة الدول، عمارة 33'],
    primaryAddress: 'القاهرة، المهندسين، شارع جامعة الدول، عمارة 33',
    registeredAt: '2024-11-15T17:30:00Z',
    lastOrderAt: '2026-01-09T19:45:00Z',
    orderCount: 18,
    totalSpent: 1240,
    averageOrderValue: 69,
    loyaltyPoints: 620,
    tier: 'platinum',
    status: 'active',
    preferredPayment: 'vodafone',
    language: 'ar',
  },
  {
    id: 'cust-007',
    name: 'يوسف الحاج عمر',
    phone: '01044556677',
    addresses: ['القاهرة، حلوان، شارع 23 يوليو، عمارة 12'],
    primaryAddress: 'القاهرة، حلوان، شارع 23 يوليو، عمارة 12',
    registeredAt: '2024-12-01T12:00:00Z',
    lastOrderAt: '2025-12-25T17:30:00Z',
    orderCount: 3,
    totalSpent: 195,
    averageOrderValue: 65,
    loyaltyPoints: 100,
    tier: 'bronze',
    status: 'active',
    preferredPayment: 'cash',
    language: 'ar',
  },
  {
    id: 'cust-008',
    name: 'مريم صلاح الدين',
    phone: '01188776655',
    email: 'mariam.salah@yahoo.com',
    addresses: ['القاهرة، الزمالك، شارع البرازيل، فيلا 5'],
    primaryAddress: 'القاهرة، الزمالك، شارع البرازيل، فيلا 5',
    registeredAt: '2024-06-18T14:20:00Z',
    lastOrderAt: '2026-01-08T22:00:00Z',
    orderCount: 28,
    totalSpent: 2340,
    averageOrderValue: 84,
    loyaltyPoints: 1170,
    tier: 'platinum',
    status: 'active',
    preferredPayment: 'applepay',
    language: 'en',
    notes: 'عميلة دائمة - تطلب لمناسبات العائلة',
  },
];
