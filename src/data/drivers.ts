// === Drivers/Captains List ===
// Manage delivery drivers (captains) - assign to orders during delivery

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleType: 'motorcycle' | 'car' | 'bicycle';
  zone: string; // Primary area they cover
  isAvailable: boolean;
  todayDeliveries: number;
  rating: number;
}

export const initialDrivers: Driver[] = [
  {
    id: 'drv-001',
    name: 'كابتن خالد عثمان',
    phone: '01099887766',
    vehicleType: 'motorcycle',
    zone: 'المعادي',
    isAvailable: true,
    todayDeliveries: 8,
    rating: 4.9,
  },
  {
    id: 'drv-002',
    name: 'كابتن أحمد فتحي',
    phone: '01155667788',
    vehicleType: 'motorcycle',
    zone: 'مدينة نصر',
    isAvailable: true,
    todayDeliveries: 6,
    rating: 4.8,
  },
  {
    id: 'drv-003',
    name: 'كابتن محمود سالم',
    phone: '01233445566',
    vehicleType: 'motorcycle',
    zone: 'المهندسين',
    isAvailable: true,
    todayDeliveries: 5,
    rating: 4.7,
  },
  {
    id: 'drv-004',
    name: 'كابتن إبراهيم رضا',
    phone: '01088776655',
    vehicleType: 'car',
    zone: '6 أكتوبر',
    isAvailable: true,
    todayDeliveries: 4,
    rating: 4.9,
  },
  {
    id: 'drv-005',
    name: 'كابتن مصطفى نور',
    phone: '01122334455',
    vehicleType: 'motorcycle',
    zone: 'الزمالك',
    isAvailable: false,
    todayDeliveries: 7,
    rating: 4.6,
  },
  {
    id: 'drv-006',
    name: 'كابتن عمرو رمضان',
    phone: '01566778899',
    vehicleType: 'motorcycle',
    zone: 'حلوان',
    isAvailable: true,
    todayDeliveries: 3,
    rating: 4.8,
  },
];

export const vehicleIcons = {
  motorcycle: '🛵',
  car: '🚗',
  bicycle: '🚲',
};
