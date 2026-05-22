// === Service Worker for Push Notifications & Background Behavior ===
// This service worker enables real phone notifications even when:
// - The app is in the background
// - The browser/app is closed
// - The phone screen is locked

const CACHE_NAME = 'elwesam-v1';
const NOTIFICATION_TAG_PREFIX = 'elwesam-order-';

// === Install: cache essential assets ===
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker');
  // Force the new service worker to take over immediately
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/logo-elwesam.png',
      ]).catch(() => {
        // Silently fail if assets aren't available
      });
    })
  );
});

// === Activate: claim all clients immediately ===
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker');
  event.waitUntil(self.clients.claim());
});

// === Message handler: receive notification requests from the app ===
self.addEventListener('message', (event) => {
  if (!event.data) return;

  const { type, payload } = event.data;

  if (type === 'SHOW_NOTIFICATION') {
    const {
      title,
      body,
      icon,
      tag,
      vibrate,
      requireInteraction,
      data,
      actions,
    } = payload;

    self.registration.showNotification(title, {
      body: body,
      icon: icon || '/logo-elwesam.png',
      badge: '/logo-elwesam.png',
      tag: tag || NOTIFICATION_TAG_PREFIX + Date.now(),
      vibrate: vibrate || [200, 100, 200, 100, 200], // strong vibration pattern
      requireInteraction: requireInteraction || false, // keep visible until user interacts
      silent: false,
      renotify: true,
      data: data || {},
      actions: actions || [],
      dir: 'rtl',
      lang: 'ar',
    });
  }
});

// === Notification Click: open/focus the app ===
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            data: event.notification.data,
          });
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// === Push event: handle real push notifications from server (future use) ===
self.addEventListener('push', (event) => {
  let data = {
    title: 'مطعم الوسام',
    body: 'لديك إشعار جديد',
    icon: '/logo-elwesam.png',
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon,
      badge: '/logo-elwesam.png',
      vibrate: [200, 100, 200, 100, 200],
      requireInteraction: true,
      dir: 'rtl',
      lang: 'ar',
      data: data,
    })
  );
});
