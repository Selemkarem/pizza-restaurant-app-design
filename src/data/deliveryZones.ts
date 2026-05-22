// === Delivery Zones with Per-Area Pricing ===
// Each area has its own delivery fee + estimated time based on distance from the restaurant

export interface DeliveryZone {
  area: string;
  zone: 'near' | 'mid' | 'far' | 'extra-far';
  fee: number; // in EGP
  estimatedMinutes: number;
  isAvailable: boolean;
}

// Delivery zones organized by distance from the restaurant
// All areas with their specific delivery fees as requested
export const deliveryZones: DeliveryZone[] = [
  // === Local Areas (Custom pricing per area) ===
  { area: 'ناهيا', zone: 'near', fee: 20, estimatedMinutes: 25, isAvailable: true },
  { area: 'مجادلة', zone: 'mid', fee: 35, estimatedMinutes: 40, isAvailable: true },
  { area: 'كرداسة', zone: 'mid', fee: 35, estimatedMinutes: 45, isAvailable: true },
  { area: 'كميرة', zone: 'mid', fee: 40, estimatedMinutes: 45, isAvailable: true },
  { area: 'أبو رواش', zone: 'far', fee: 40, estimatedMinutes: 50, isAvailable: true },
  { area: 'كفر حكيم', zone: 'far', fee: 40, estimatedMinutes: 50, isAvailable: true },

  // === Additional Common Areas ===
  { area: 'فيصل', zone: 'mid', fee: 30, estimatedMinutes: 40, isAvailable: true },
  { area: 'الهرم', zone: 'mid', fee: 30, estimatedMinutes: 40, isAvailable: true },
  { area: 'بولاق الدكرور', zone: 'mid', fee: 30, estimatedMinutes: 40, isAvailable: true },
  { area: 'العمرانية', zone: 'mid', fee: 30, estimatedMinutes: 40, isAvailable: true },
  { area: 'إمبابة', zone: 'mid', fee: 30, estimatedMinutes: 40, isAvailable: true },
  { area: 'المهندسين', zone: 'far', fee: 35, estimatedMinutes: 45, isAvailable: true },
  { area: 'الدقي', zone: 'far', fee: 35, estimatedMinutes: 45, isAvailable: true },
  { area: 'العجوزة', zone: 'far', fee: 35, estimatedMinutes: 45, isAvailable: true },
  { area: 'الجيزة', zone: 'far', fee: 35, estimatedMinutes: 45, isAvailable: true },

  // === Extra Far Zone (50 ج.م) ===
  { area: '6 أكتوبر', zone: 'extra-far', fee: 50, estimatedMinutes: 60, isAvailable: true },
  { area: 'الشيخ زايد', zone: 'extra-far', fee: 50, estimatedMinutes: 65, isAvailable: true },
];

// Zone display info
export const zoneInfo: Record<DeliveryZone['zone'], { label: string; color: string; emoji: string }> = {
  near: { label: 'منطقة قريبة', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', emoji: '🚀' },
  mid: { label: 'منطقة متوسطة', color: 'text-blue-700 bg-blue-50 border-blue-200', emoji: '🛵' },
  far: { label: 'منطقة بعيدة', color: 'text-amber-700 bg-amber-50 border-amber-200', emoji: '🛣️' },
  'extra-far': { label: 'منطقة بعيدة جداً', color: 'text-red-700 bg-red-50 border-red-200', emoji: '🏔️' },
};

/**
 * Find delivery zone info for a given address
 * Looks for area names in the address string
 */
export function findDeliveryZone(address: string): DeliveryZone | null {
  if (!address) return null;

  // Normalize address (remove extra spaces)
  const normalized = address.trim();

  // Try exact area name match
  for (const zone of deliveryZones) {
    if (normalized.includes(zone.area)) {
      return zone;
    }
  }

  return null;
}

/**
 * Get delivery fee for an address (default 30 EGP if area unknown)
 */
export function getDeliveryFee(address: string): { fee: number; zone: DeliveryZone | null; isUnknown: boolean } {
  const zone = findDeliveryZone(address);
  if (zone) {
    return { fee: zone.fee, zone, isUnknown: false };
  }
  // Default fallback for unrecognized areas
  return { fee: 30, zone: null, isUnknown: true };
}

/**
 * Get all available areas (for dropdown lists)
 */
export function getAvailableAreas(): string[] {
  return deliveryZones.filter((z) => z.isAvailable).map((z) => z.area);
}
