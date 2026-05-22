// === Restaurant Contact Helpers ===
// Centralized restaurant contact info for WhatsApp/phone/email integration

export const RESTAURANT_CONTACT = {
  name: 'مطعم الوسام',
  whatsappNumber: '201234567890', // Country code + number (no +)
  phoneNumber: '19250', // Hotline
  alternatePhone: '+201234567890',
  email: 'orders@elwesam.com',
  address: 'القاهرة، المعادي، شارع 9، فرع رئيسي',
};

/**
 * Format an order into a beautiful WhatsApp message
 */
export interface WhatsAppOrderData {
  orderId: string;
  customerName: string;
  customerPhone: string;
  items: { name: string; quantity: number; price: number; notes?: string }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  deliveryAddress: string;
  serviceType?: 'delivery' | 'pickup';
}

export function formatOrderForWhatsApp(order: WhatsAppOrderData): string {
  const paymentLabels: { [key: string]: string } = {
    cash: 'كاش عند الاستلام 💵',
    card: 'بطاقة بنكية 💳',
    applepay: 'Apple Pay 🍎',
    vodafone: 'فودافون كاش 🔴',
    orange: 'أورانج كاش 🟠',
    etisalat: 'اتصالات كاش 🟢',
  };

  let message = `🍕 *مطعم الوسام - طلب جديد* 🍕\n`;
  message += `━━━━━━━━━━━━━━━━━━━\n\n`;

  message += `📋 *رقم الطلب:* ${order.orderId}\n`;
  message += `👤 *الاسم:* ${order.customerName}\n`;
  message += `📱 *الموبايل:* ${order.customerPhone}\n`;

  if (order.serviceType === 'delivery') {
    message += `📍 *العنوان:* ${order.deliveryAddress}\n`;
  } else {
    message += `🏪 *الاستلام من:* ${order.deliveryAddress}\n`;
  }

  message += `\n━━━━━━━━━━━━━━━━━━━\n`;
  message += `🛒 *المنتجات:*\n\n`;

  order.items.forEach((item, idx) => {
    message += `${idx + 1}. ${item.name}\n`;
    message += `   الكمية: ${item.quantity} × ${item.price} ج.م = *${item.quantity * item.price} ج.م*\n`;
    if (item.notes) {
      message += `   📝 ملاحظة: _${item.notes}_\n`;
    }
    message += `\n`;
  });

  message += `━━━━━━━━━━━━━━━━━━━\n`;
  message += `💰 *تفاصيل السعر:*\n`;
  message += `المجموع الفرعي: ${order.subtotal} ج.م\n`;

  if (order.deliveryFee > 0) {
    message += `رسوم التوصيل: ${order.deliveryFee} ج.م\n`;
  }

  if (order.discount > 0) {
    message += `خصم الكوبون: -${order.discount} ج.م\n`;
  }

  message += `\n💵 *الإجمالي الكلي: ${order.total} ج.م*\n`;
  message += `💳 طريقة الدفع: ${paymentLabels[order.paymentMethod] || order.paymentMethod}\n\n`;

  message += `━━━━━━━━━━━━━━━━━━━\n`;
  message += `⏰ تاريخ الطلب: ${new Date().toLocaleString('en-EG', { dateStyle: 'short', timeStyle: 'short' })}\n\n`;

  message += `🙏 *شكراً لطلبك من مطعم الوسام!*\n`;
  message += `سيتم التأكيد ومتابعة الطلب قريباً جداً.`;

  return message;
}

/**
 * Open WhatsApp with a pre-filled order message
 */
export function sendOrderToWhatsApp(order: WhatsAppOrderData): void {
  const message = formatOrderForWhatsApp(order);
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${RESTAURANT_CONTACT.whatsappNumber}?text=${encoded}`;

  // Open in new tab / WhatsApp app
  window.open(url, '_blank');
}

/**
 * Trigger a phone call to the restaurant
 */
export function callRestaurant(): void {
  window.location.href = `tel:${RESTAURANT_CONTACT.phoneNumber}`;
}

/**
 * Send custom WhatsApp message to restaurant
 */
export function sendCustomWhatsAppMessage(message: string): void {
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${RESTAURANT_CONTACT.whatsappNumber}?text=${encoded}`;
  window.open(url, '_blank');
}

/**
 * Quick action: contact restaurant about a specific order
 */
export function contactAboutOrder(orderId: string): void {
  const message = `مرحباً 👋\n\nأود الاستفسار عن طلبي رقم: *${orderId}*\n\nشكراً لكم 🙏`;
  sendCustomWhatsAppMessage(message);
}
