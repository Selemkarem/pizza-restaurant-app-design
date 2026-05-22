// === Promotional Offers Data ===
// Manager can add/edit/delete offers from the admin panel
// Offers appear instantly to customers in the offers page and home banners

export interface PromoOffer {
  id: string;
  title: string;
  description: string;
  code: string; // discount code (e.g., "PIZZA20")
  discountType: 'percentage' | 'fixed' | 'free-delivery' | 'free-item';
  discountValue: number; // 20 = 20% if percentage, 50 = 50 EGP if fixed
  minOrderAmount?: number; // Minimum order value to apply
  validUntil?: string; // ISO date - when the offer expires
  isActive: boolean;
  bgColor: string; // gradient class for visual
  emoji: string;
  createdAt: string;
  usageCount: number; // How many times the code was used
}

// Initial offers (loaded once, then managed by admin)
export const initialOffers: PromoOffer[] = [
  {
    id: 'off-001',
    title: 'خصم 20% على البيبروني',
    description: 'استخدم الكود عند الطلب لتوفير 20% على بيتزا البيبروني',
    code: 'PEPPERONI20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderAmount: 100,
    isActive: true,
    bgColor: 'from-rose-600 to-red-700',
    emoji: '🍕',
    createdAt: '2026-01-01T00:00:00Z',
    usageCount: 142,
  },
  {
    id: 'off-002',
    title: 'وجبة عائلية بـ 199 ج.م',
    description: 'بيتزا كبيرة + 4 مشروبات + بطاطس بسعر خاص',
    code: 'FAMILY199',
    discountType: 'fixed',
    discountValue: 50,
    minOrderAmount: 199,
    isActive: true,
    bgColor: 'from-amber-500 to-orange-700',
    emoji: '👨‍👩‍👧‍👦',
    createdAt: '2026-01-05T00:00:00Z',
    usageCount: 78,
  },
  {
    id: 'off-003',
    title: 'خصم 30% للطلب الأول',
    description: 'للعملاء الجدد فقط - عند أول طلب لك',
    code: 'FIRST30',
    discountType: 'percentage',
    discountValue: 30,
    isActive: true,
    bgColor: 'from-indigo-500 to-purple-700',
    emoji: '🎁',
    createdAt: '2026-01-10T00:00:00Z',
    usageCount: 256,
  },
  {
    id: 'off-004',
    title: 'بيتزا مارغريتا مجانية',
    description: 'استبدل 300 نقطة من رصيدك ببيتزا مجانية',
    code: 'POINTS300',
    discountType: 'free-item',
    discountValue: 0,
    isActive: true,
    bgColor: 'from-emerald-600 to-emerald-800',
    emoji: '⭐',
    createdAt: '2026-01-15T00:00:00Z',
    usageCount: 45,
  },
];

// Available gradient colors for new offers
export const offerColors = [
  { id: 'red', label: '🔴 أحمر', value: 'from-rose-600 to-red-700' },
  { id: 'orange', label: '🟠 برتقالي', value: 'from-amber-500 to-orange-700' },
  { id: 'purple', label: '🟣 بنفسجي', value: 'from-indigo-500 to-purple-700' },
  { id: 'green', label: '🟢 أخضر', value: 'from-emerald-600 to-emerald-800' },
  { id: 'blue', label: '🔵 أزرق', value: 'from-blue-600 to-cyan-700' },
  { id: 'pink', label: '🩷 وردي', value: 'from-pink-500 to-rose-600' },
  { id: 'teal', label: '🟦 تركواز', value: 'from-teal-500 to-cyan-700' },
  { id: 'burgundy', label: '🍷 عنابي', value: 'from-[#7A1F2B] to-[#5c1620]' },
];

// Popular emojis for offers
export const offerEmojis = [
  '🍕', '🎁', '⭐', '🔥', '💎', '🏆', '🎉', '🎊', '👨‍👩‍👧‍👦',
  '💰', '💵', '🪙', '🎯', '🎟️', '🏷️', '💯', '🚀', '⚡',
];

// Discount type labels
export const discountTypeLabels: Record<PromoOffer['discountType'], string> = {
  percentage: 'نسبة مئوية (%)',
  fixed: 'مبلغ ثابت (ج.م)',
  'free-delivery': 'توصيل مجاني',
  'free-item': 'منتج مجاني',
};
