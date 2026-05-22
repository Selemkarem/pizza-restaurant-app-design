// === FCM Manager: Handles token registration and message dispatching ===
//
// In a PRODUCTION setup:
// - Client gets FCM token and sends it to your backend
// - Backend stores tokens (associated with user/role)
// - When event happens, backend uses Firebase Admin SDK to send push to specific token(s)
//
// For this demo (no backend), we simulate the cross-device messaging using localStorage
// as a shared "message bus" between admin and customer views.

import { requestFCMToken, onFCMMessage, getStoredFCMToken, getUserRole, setUserRole } from './config';
import { sendPushNotification, PushNotificationPayload } from '../utils/pushNotifications';

const MESSAGE_BUS_KEY = 'elwesam_fcm_message_bus';

export interface FCMMessage {
  id: string;
  targetRole: 'customer' | 'admin' | 'all';
  notification: {
    title: string;
    body: string;
    icon?: string;
  };
  data?: { [key: string]: any };
  timestamp: number;
}

// === Initialize FCM for the current user ===
export async function initializeFCM(role: 'customer' | 'admin'): Promise<{ token: string | null; usingFallback: boolean }> {
  setUserRole(role);

  // Try to get real FCM token
  const token = await requestFCMToken();

  // Set up foreground listener
  if (token) {
    onFCMMessage((payload) => {
      console.log('[FCM] Foreground message:', payload);
      // Show as local notification when app is in foreground
      if (payload.notification) {
        sendPushNotification({
          title: payload.notification.title || 'مطعم الوسام',
          body: payload.notification.body || '',
          icon: payload.notification.icon || '/logo-elwesam.png',
          data: payload.data,
        });
      }
    });
  }

  // Listen to the message bus (fallback for demo without backend)
  startMessageBusListener(role);

  return {
    token,
    usingFallback: !token,
  };
}

// === Send a notification to specific role(s) ===
// In production this would call your backend API which then uses FCM Admin SDK
// For demo: we use localStorage as message bus + immediate local display
export async function sendNotificationToRole(
  targetRole: 'customer' | 'admin' | 'all',
  payload: PushNotificationPayload
): Promise<void> {
  const currentRole = getUserRole();
  const message: FCMMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    targetRole,
    notification: {
      title: payload.title,
      body: payload.body,
      icon: payload.icon,
    },
    data: payload.data,
    timestamp: Date.now(),
  };

  // If current user is the target, show locally
  if (targetRole === 'all' || currentRole === targetRole) {
    sendPushNotification(payload).catch(() => {});
  }

  // Broadcast via localStorage so other open tabs/windows (other role) can pick up
  try {
    const existing = JSON.parse(localStorage.getItem(MESSAGE_BUS_KEY) || '[]') as FCMMessage[];
    existing.push(message);
    // Keep only last 10 messages
    const trimmed = existing.slice(-10);
    localStorage.setItem(MESSAGE_BUS_KEY, JSON.stringify(trimmed));

    // Trigger storage event manually for same-tab listeners
    window.dispatchEvent(new StorageEvent('storage', { key: MESSAGE_BUS_KEY }));
  } catch (e) {
    console.warn('[FCM] Message bus broadcast failed', e);
  }

  // In production: also call backend
  // await fetch('/api/send-push', { method: 'POST', body: JSON.stringify({ targetRole, payload }) });
}

// === Listen to message bus for cross-tab notifications ===
const processedMessageIds = new Set<string>();
let busListener: ((e: StorageEvent) => void) | null = null;

function startMessageBusListener(role: 'customer' | 'admin') {
  if (busListener) {
    window.removeEventListener('storage', busListener);
  }

  busListener = (e: StorageEvent) => {
    if (e.key !== MESSAGE_BUS_KEY) return;

    try {
      const messages = JSON.parse(localStorage.getItem(MESSAGE_BUS_KEY) || '[]') as FCMMessage[];

      messages.forEach((msg) => {
        // Skip if already processed
        if (processedMessageIds.has(msg.id)) return;

        // Skip if too old (>30s)
        if (Date.now() - msg.timestamp > 30000) return;

        // Skip if not for this role
        if (msg.targetRole !== 'all' && msg.targetRole !== role) return;

        // Mark as processed and display
        processedMessageIds.add(msg.id);

        sendPushNotification({
          title: msg.notification.title,
          body: msg.notification.body,
          icon: msg.notification.icon || '/logo-elwesam.png',
          data: msg.data,
        }).catch(() => {});
      });
    } catch (err) {
      console.warn('[FCM Bus] Parse error', err);
    }
  };

  window.addEventListener('storage', busListener);
}

export function stopMessageBusListener() {
  if (busListener) {
    window.removeEventListener('storage', busListener);
    busListener = null;
  }
}

// === Get diagnostic info (useful for admin/debug screen) ===
export function getFCMDiagnostics() {
  return {
    token: getStoredFCMToken(),
    role: getUserRole(),
    permission: typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
    swReady: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  };
}
