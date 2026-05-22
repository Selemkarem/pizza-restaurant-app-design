// === Firebase Cloud Messaging Service Worker ===
// This handles background push notifications when the app is closed/minimized
// It works in conjunction with the main sw.js

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// === Firebase configuration ===
// ⚠️ REPLACE WITH YOUR ACTUAL FIREBASE CONFIG before deploying!
// Get these values from: Firebase Console > Project Settings > General > Your Apps
const firebaseConfig = {
  apiKey: 'AIzaSyDEMO_REPLACE_WITH_YOUR_KEY',
  authDomain: 'elwesam-restaurant.firebaseapp.com',
  projectId: 'elwesam-restaurant',
  storageBucket: 'elwesam-restaurant.appspot.com',
  messagingSenderId: '123456789012',
  appId: '1:123456789012:web:abc123def456',
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// === Handle background messages (when app is closed/in background) ===
messaging.onBackgroundMessage((payload) => {
  console.log('[Firebase SW] Background message received:', payload);

  const notificationTitle = payload.notification?.title || 'مطعم الوسام';
  const notificationOptions = {
    body: payload.notification?.body || 'لديك إشعار جديد',
    icon: payload.notification?.icon || '/logo-elwesam.png',
    badge: '/logo-elwesam.png',
    image: payload.notification?.image,
    tag: payload.data?.tag || `elwesam-${Date.now()}`,
    vibrate: [300, 100, 300, 100, 300],
    requireInteraction: payload.data?.requireInteraction === 'true',
    silent: false,
    renotify: true,
    dir: 'rtl',
    lang: 'ar',
    data: payload.data || {},
    actions: [
      { action: 'open', title: 'فتح التطبيق' },
      { action: 'close', title: 'إغلاق' },
    ],
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// === Handle notification click ===
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'close') return;

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'FCM_NOTIFICATION_CLICKED',
            data: event.notification.data,
          });
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
