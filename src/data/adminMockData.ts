import { pizzasData } from './pizzas';

export interface AdminOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  paymentMethod: 'cash' | 'card' | 'applepay' | 'vodafone' | 'orange' | 'etisalat';
  status: 'new' | 'preparing' | 'baking' | 'delivering' | 'delivered' | 'cancelled';
  address: string;
  branch: string;
  createdAt: string; // ISO time
  driver?: string;
  driverPhone?: string; // For customer to contact the driver
}

// Generate realistic mock orders
const customers = [
  { name: 'أحمد عبد الله السيد', phone: '01012345678' },
  { name: 'فاطمة محمود حسن', phone: '01155667788' },
  { name: 'محمد علي الشحات', phone: '01233445566' },
  { name: 'نورا إبراهيم', phone: '01099887766' },
  { name: 'خالد عزت محمد', phone: '01122334455' },
  { name: 'سارة عبد الرحمن', phone: '01566778899' },
  { name: 'يوسف الحاج عمر', phone: '01044556677' },
  { name: 'مريم صلاح الدين', phone: '01188776655' },
  { name: 'عمرو ياسر السقا', phone: '01277889900' },
  { name: 'هند عبد الحميد', phone: '01533221144' },
  { name: 'رامي شريف', phone: '01066554433' },
  { name: 'منى عبد الله', phone: '01199887700' },
];

const branches = ['فرع المعادي الرئيسي', 'فرع مدينة نصر', 'فرع الزمالك', 'فرع 6 أكتوبر'];
const drivers = ['كابتن خالد عثمان', 'كابتن أحمد فتحي', 'كابتن محمود سالم', 'كابتن إبراهيم رضا', 'كابتن مصطفى نور'];
const addresses = [
  'القاهرة، المعادي، شارع 9، عمارة 25',
  'مدينة نصر، شارع مكرم عبيد، برج النخيل الدور الخامس',
  'الزمالك، شارع 26 يوليو، فيلا 12',
  '6 أكتوبر، الحي السابع، عمارة 8، شقة 3',
  'مصر الجديدة، شارع الميرغني، عمارة 44',
  'الشيخ زايد، الحي الرابع، فيلا 78',
];
const paymentMethods: AdminOrder['paymentMethod'][] = ['cash', 'card', 'vodafone', 'orange', 'etisalat', 'applepay'];
const statuses: AdminOrder['status'][] = ['new', 'preparing', 'baking', 'delivering', 'delivered', 'delivered', 'delivered', 'cancelled'];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Generate mock orders for the last 14 days
export function generateMockOrders(count: number = 80): AdminOrder[] {
  const orders: AdminOrder[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const customer = randomFrom(customers);
    const numItems = Math.floor(Math.random() * 3) + 1;
    const items: AdminOrder['items'] = [];
    let total = 0;

    for (let j = 0; j < numItems; j++) {
      const pizza = randomFrom(pizzasData);
      const qty = Math.floor(Math.random() * 2) + 1;
      const itemPrice = pizza.basePrice + Math.floor(Math.random() * 15);
      items.push({ name: pizza.name, quantity: qty, price: itemPrice });
      total += itemPrice * qty;
    }

    // Add delivery fee
    if (Math.random() > 0.4) total += 12;

    // Random date within last 14 days
    const daysAgo = Math.floor(Math.random() * 14);
    const hoursAgo = Math.floor(Math.random() * 24);
    const minutesAgo = Math.floor(Math.random() * 60);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(date.getHours() - hoursAgo);
    date.setMinutes(date.getMinutes() - minutesAgo);

    const status = i < 6 ? (['new', 'preparing', 'baking', 'delivering'] as const)[i % 4] : randomFrom(statuses);

    orders.push({
      id: `ORD-${String(100000 + i).padStart(6, '0')}`,
      customerName: customer.name,
      customerPhone: customer.phone,
      items,
      total,
      paymentMethod: randomFrom(paymentMethods),
      status,
      address: randomFrom(addresses),
      branch: randomFrom(branches),
      createdAt: date.toISOString(),
      driver: status === 'delivering' || status === 'delivered' ? randomFrom(drivers) : undefined,
    });
  }

  // Sort by date descending (newest first)
  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const mockOrdersData = generateMockOrders(80);
