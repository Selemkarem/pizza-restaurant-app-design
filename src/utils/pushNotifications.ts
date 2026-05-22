// === Push Notifications Manager (Real Phone Notifications) ===
// Sends notifications that appear in the phone's notification tray,
// with sound, vibration, and lock screen visibility.

let swRegistration: ServiceWorkerRegistration | null = null;

/**
 * Register the service worker for push notifications
 */
export async function registerServiceWorker(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('serviceWorker' in navigator)) {
    console.warn('[Push] Service Worker not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    swRegistration = registration;
    console.log('[Push] Service Worker registered successfully');
    return true;
  } catch (err) {
    console.error('[Push] Service Worker registration failed:', err);
    return false;
  }
}

/**
 * Request notification permission from the user.
 * Must be called in response to a user gesture (e.g. button click).
 */
export async function requestPushPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.error('[Push] Permission request failed:', err);
    return 'denied';
  }
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  vibrate?: number[];
  requireInteraction?: boolean;
  data?: { [key: string]: any };
  actions?: { action: string; title: string; icon?: string }[];
}

/**
 * Send a notification through the service worker
 * (appears in phone notification tray with sound + vibration)
 */
export async function sendPushNotification(payload: PushNotificationPayload): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  // Check permission
  if (Notification.permission !== 'granted') {
    return false;
  }

  // Try via service worker first (better for mobile)
  if (swRegistration && swRegistration.active) {
    try {
      swRegistration.active.postMessage({
        type: 'SHOW_NOTIFICATION',
        payload,
      });
      return true;
    } catch (err) {
      console.warn('[Push] SW message failed, falling back to direct notification', err);
    }
  }

  // Fallback: direct Notification API (may not work on all mobile devices)
  try {
    const notification = new Notification(payload.title, {
      body: payload.body,
      icon: payload.icon || '/logo-elwesam.png',
      tag: payload.tag,
      vibrate: payload.vibrate || [200, 100, 200],
      requireInteraction: payload.requireInteraction || false,
      dir: 'rtl',
      lang: 'ar',
    } as NotificationOptions);

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return true;
  } catch (err) {
    console.error('[Push] Direct notification failed:', err);
    return false;
  }
}

/**
 * Trigger phone vibration (works on Android Chrome)
 */
export function vibratePhone(pattern: number | number[] = [200, 100, 200]): boolean {
  if (typeof window === 'undefined' || !('vibrate' in navigator)) return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

/**
 * Listen for notification clicks from service worker
 */
export function onNotificationClick(callback: (data: any) => void): () => void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }

  const handler = (event: MessageEvent) => {
    if (event.data?.type === 'NOTIFICATION_CLICKED') {
      callback(event.data.data);
    }
  };

  navigator.serviceWorker.addEventListener('message', handler);
  return () => navigator.serviceWorker.removeEventListener('message', handler);
}

/**
 * Get current notification permission status
 */
export function getPushPermissionStatus(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'denied';
  return Notification.permission;
}

/**
 * Pre-built notification templates for common order events
 */
export const orderNotificationTemplates = {
  // For Customer
  orderConfirmed: (orderId: string): PushNotificationPayload => ({
    title: '✅ تم تأكيد طلبك من مطعم الوسام',
    body: `طلبك رقم ${orderId.slice(-6)} في الإدارة وسيبدأ التحضير قريباً`,
    tag: `order-${orderId}-confirmed`,
    vibrate: [200, 100, 200],
    requireInteraction: false,
  }),

  orderPreparing: (orderId: string): PushNotificationPayload => ({
    title: '👨‍🍳 بدأ تحضير طلبك!',
    body: `الشيف يعد طلبك رقم ${orderId.slice(-6)} الآن بأشهى الطرق`,
    tag: `order-${orderId}-preparing`,
    vibrate: [300, 100, 300],
    requireInteraction: false,
  }),

  orderBaking: (orderId: string): PushNotificationPayload => ({
    title: '🔥 طلبك في الفرن الحجري',
    body: `بيتزاك تُخبز الآن — جاهزة قريباً!`,
    tag: `order-${orderId}-baking`,
    vibrate: [300, 100, 300],
    requireInteraction: false,
  }),

  orderDelivering: (orderId: string, driverName?: string): PushNotificationPayload => ({
    title: '🛵 الدليفري اتحرك للطريق!',
    body: driverName
      ? `${driverName} في الطريق إليك بطلبك رقم ${orderId.slice(-6)}`
      : `مندوب التوصيل في الطريق إليك الآن بطلبك`,
    tag: `order-${orderId}-delivering`,
    vibrate: [400, 200, 400, 200, 400], // Strong vibration!
    requireInteraction: true, // Keep visible - important update
  }),

  orderDelivered: (orderId: string): PushNotificationPayload => ({
    title: '🎉 وصل طلبك! بالهناء والعافية',
    body: `شكراً لاختيارك مطعم الوسام. لا تنسى تقييم تجربتك!`,
    tag: `order-${orderId}-delivered`,
    vibrate: [200, 100, 200, 100, 200, 100, 400],
    requireInteraction: false,
  }),

  // For Admin / Manager
  newOrderForAdmin: (orderId: string, customerName: string, total: number): PushNotificationPayload => ({
    title: '🔔 طلب جديد وصل!',
    body: `${customerName} طلب بقيمة ${total} ج.م — رقم ${orderId.slice(-6)}`,
    tag: `admin-order-${orderId}`,
    vibrate: [500, 200, 500, 200, 500], // Strong attention-grabbing pattern
    requireInteraction: true, // Stays until manager taps it
  }),
};
