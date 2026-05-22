// === Firebase Configuration (Lazy-loaded) ===
// IMPORTANT: Firebase is loaded LAZILY (dynamic import) to avoid breaking the app
// if Firebase is not yet configured. The app works perfectly without Firebase too.

// === YOUR FIREBASE CONFIG (replace with actual values from Firebase Console) ===
export const firebaseConfig = {
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || 'AIzaSyDEMO_REPLACE_WITH_YOUR_KEY',
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || 'elwesam-restaurant.firebaseapp.com',
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || 'elwesam-restaurant',
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || 'elwesam-restaurant.appspot.com',
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_SENDER_ID || '123456789012',
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || '1:123456789012:web:abc123def456',
};

export const VAPID_KEY =
  (import.meta as any).env?.VITE_FIREBASE_VAPID_KEY ||
  'BNxR9DEMOvapidKEY_REPLACE_WITH_YOURS_FROM_FIREBASE_CONSOLE';

// Check if Firebase has been properly configured
function isFirebaseConfigured(): boolean {
  return !firebaseConfig.apiKey.startsWith('AIzaSyDEMO_');
}

// === Lazy holders (loaded only when needed) ===
let firebaseAppPromise: Promise<any> | null = null;
let messagingPromise: Promise<any> | null = null;

/**
 * Check if FCM can be used in this environment (modern browsers only)
 */
export async function canUseFCM(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!isFirebaseConfigured()) return false;
  if (!('serviceWorker' in navigator)) return false;
  if (!('Notification' in window)) return false;

  try {
    const { isSupported } = await import('firebase/messaging');
    return await isSupported();
  } catch {
    return false;
  }
}

// === Lazy-init Firebase only when needed ===
async function getFirebaseApp(): Promise<any | null> {
  if (!isFirebaseConfigured()) {
    return null;
  }

  if (!firebaseAppPromise) {
    firebaseAppPromise = (async () => {
      try {
        const { initializeApp } = await import('firebase/app');
        return initializeApp(firebaseConfig);
      } catch (e) {
        console.warn('[Firebase] Init failed:', e);
        return null;
      }
    })();
  }
  return firebaseAppPromise;
}

async function getFirebaseMessaging(): Promise<any | null> {
  const supported = await canUseFCM();
  if (!supported) return null;

  const app = await getFirebaseApp();
  if (!app) return null;

  if (!messagingPromise) {
    messagingPromise = (async () => {
      try {
        const { getMessaging } = await import('firebase/messaging');
        return getMessaging(app);
      } catch (e) {
        console.warn('[Firebase] Messaging init failed:', e);
        return null;
      }
    })();
  }
  return messagingPromise;
}

// === Request FCM token (one per device/user) ===
export async function requestFCMToken(): Promise<string | null> {
  try {
    const messaging = await getFirebaseMessaging();
    if (!messaging) return null;

    if (typeof Notification === 'undefined') return null;

    if (Notification.permission !== 'granted') {
      const result = await Notification.requestPermission();
      if (result !== 'granted') return null;
    }

    const swReg = await navigator.serviceWorker.ready;
    const { getToken } = await import('firebase/messaging');

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swReg,
    });

    if (token) {
      try {
        localStorage.setItem('elwesam_fcm_token', token);
      } catch {}
      return token;
    }
    return null;
  } catch (err) {
    console.warn('[FCM] Token request failed:', err);
    return null;
  }
}

// === Listen for foreground messages (when app is open) ===
export async function onFCMMessage(callback: (payload: any) => void): Promise<() => void> {
  try {
    const messaging = await getFirebaseMessaging();
    if (!messaging) return () => {};

    const { onMessage } = await import('firebase/messaging');
    return onMessage(messaging, callback);
  } catch (err) {
    console.warn('[FCM] Subscribe failed:', err);
    return () => {};
  }
}

// === Get stored FCM token ===
export function getStoredFCMToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('elwesam_fcm_token');
  } catch {
    return null;
  }
}

// === User role management (for routing notifications) ===
export type UserRole = 'customer' | 'admin';

export function setUserRole(role: UserRole) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('elwesam_user_role', role);
  } catch {}
}

export function getUserRole(): UserRole | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('elwesam_user_role') as UserRole | null;
  } catch {
    return null;
  }
}
