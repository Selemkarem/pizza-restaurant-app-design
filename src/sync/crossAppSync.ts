// === Cross-App Synchronization System ===
// Enables real-time sync between the Customer App and Manager App
// Even if they are running on different devices or in separate tabs

import { AdminOrder } from '../data/adminMockData';

// === Event Types ===
export type SyncEventType =
  | 'order:new'           // New order placed by customer
  | 'order:status-changed' // Manager updated order status
  | 'order:driver-assigned' // Driver assigned to order
  | 'order:items-updated'  // Customer edited order items
  | 'order:cancelled'     // Order cancelled
  | 'complaint:new'        // New complaint from customer
  | 'complaint:replied'    // Manager replied to complaint
  | 'customer:registered'  // New customer registered
  | 'customer:updated'     // Customer info updated
  | 'product:added'        // Manager added new product
  | 'product:updated'      // Manager updated product
  | 'product:deleted'      // Manager deleted product
  | 'category:added'       // New category added
  | 'category:updated'     // Category updated
  | 'category:deleted'     // Category deleted
  | 'store:status-changed' // Store opened/closed
  | 'driver:location'      // Driver location update (future)
  | 'notification:push';   // Push notification to specific app

export interface SyncEvent<T = any> {
  id: string;
  type: SyncEventType;
  timestamp: number;
  source: 'customer' | 'admin' | 'system';
  target: 'customer' | 'admin' | 'all'; // who should receive this
  data: T;
}

// === Constants ===
const STORAGE_KEY_EVENTS = 'elwesam_sync_events';
const STORAGE_KEY_STATE = 'elwesam_shared_state';
const CHANNEL_NAME = 'elwesam-sync-channel';
const MAX_EVENTS = 50; // Keep last 50 events in storage

// === BroadcastChannel for cross-tab/cross-window communication ===
class CrossAppSyncManager {
  private channel: BroadcastChannel | null = null;
  private listeners: Map<SyncEventType | '*', Set<(event: SyncEvent) => void>> = new Map();
  private processedEventIds: Set<string> = new Set();

  constructor() {
    if (typeof window === 'undefined') return;

    // Try BroadcastChannel (modern browsers)
    try {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (e) => this.handleIncomingEvent(e.data);
    } catch (err) {
      console.warn('[Sync] BroadcastChannel not supported, falling back to localStorage');
    }

    // Always also listen to localStorage events (for cross-domain/iframe)
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY_EVENTS && e.newValue) {
        try {
          const events: SyncEvent[] = JSON.parse(e.newValue);
          events.forEach((ev) => this.handleIncomingEvent(ev));
        } catch {}
      }
    });
  }

  /**
   * Emit a sync event to all listeners (in this app + other apps)
   */
  emit<T = any>(
    type: SyncEventType,
    data: T,
    target: SyncEvent['target'] = 'all',
    source: SyncEvent['source'] = 'system'
  ): void {
    const event: SyncEvent<T> = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      timestamp: Date.now(),
      source,
      target,
      data,
    };

    // 1. Broadcast via BroadcastChannel
    if (this.channel) {
      try {
        this.channel.postMessage(event);
      } catch {}
    }

    // 2. Store in localStorage for cross-domain sync
    this.storeEvent(event);

    // 3. Trigger local listeners
    this.handleIncomingEvent(event);
  }

  /**
   * Subscribe to sync events
   */
  on<T = any>(
    type: SyncEventType | '*',
    callback: (event: SyncEvent<T>) => void
  ): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(callback as (event: SyncEvent) => void);

    // Return unsubscribe function
    return () => {
      this.listeners.get(type)?.delete(callback as (event: SyncEvent) => void);
    };
  }

  private handleIncomingEvent(event: SyncEvent) {
    // Avoid processing same event twice
    if (this.processedEventIds.has(event.id)) return;
    this.processedEventIds.add(event.id);

    // Clean old IDs
    if (this.processedEventIds.size > 200) {
      const arr = Array.from(this.processedEventIds);
      this.processedEventIds = new Set(arr.slice(-100));
    }

    // Notify all listeners for this type
    this.listeners.get(event.type)?.forEach((cb) => {
      try {
        cb(event);
      } catch (err) {
        console.error('[Sync] Listener error:', err);
      }
    });

    // Notify wildcard listeners
    this.listeners.get('*')?.forEach((cb) => {
      try {
        cb(event);
      } catch {}
    });
  }

  private storeEvent(event: SyncEvent) {
    if (typeof localStorage === 'undefined') return;
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTS) || '[]');
      const updated = [...existing, event].slice(-MAX_EVENTS);
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(updated));
    } catch {}
  }

  /**
   * Get all recent events (for catch-up on app load)
   */
  getRecentEvents(maxAgeMs: number = 60000): SyncEvent[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const events: SyncEvent[] = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTS) || '[]');
      const now = Date.now();
      return events.filter((e) => now - e.timestamp < maxAgeMs);
    } catch {
      return [];
    }
  }
}

export const syncManager = new CrossAppSyncManager();

// === Shared State Manager ===
// Some data needs to persist (orders, customers) - we use localStorage for that
export class SharedStateManager {
  /**
   * Save shared state (orders, customers, etc.) accessible by both apps
   */
  static save<T>(key: string, data: T): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const state = SharedStateManager.getAll();
      (state as any)[key] = data;
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
    } catch (err) {
      console.warn('[State] Save failed:', err);
    }
  }

  /**
   * Load shared state
   */
  static load<T>(key: string, defaultValue: T): T {
    if (typeof localStorage === 'undefined') return defaultValue;
    try {
      const state = SharedStateManager.getAll();
      return (state as any)[key] ?? defaultValue;
    } catch {
      return defaultValue;
    }
  }

  /**
   * Get all shared state
   */
  static getAll(): Record<string, any> {
    if (typeof localStorage === 'undefined') return {};
    try {
      const data = localStorage.getItem(STORAGE_KEY_STATE);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Clear all shared state
   */
  static clear(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(STORAGE_KEY_STATE);
      localStorage.removeItem(STORAGE_KEY_EVENTS);
    } catch {}
  }
}

// === Convenience Helpers ===

/**
 * Customer sends a new order → notify admin app
 */
export function notifyNewOrder(order: AdminOrder) {
  syncManager.emit('order:new', order, 'admin', 'customer');

  // Also save to shared state
  const orders: AdminOrder[] = SharedStateManager.load('orders', []);
  SharedStateManager.save('orders', [order, ...orders].slice(0, 200));
}

/**
 * Manager updates order status → notify customer app
 */
export function notifyOrderStatusChange(
  orderId: string,
  newStatus: string,
  extra?: { driver?: string; driverPhone?: string }
) {
  syncManager.emit(
    'order:status-changed',
    { orderId, newStatus, ...extra },
    'customer',
    'admin'
  );
}

/**
 * Customer files a complaint → notify admin
 */
export interface Complaint {
  id: string;
  customerName: string;
  customerPhone: string;
  orderId?: string;
  type: 'late' | 'wrong-order' | 'food-quality' | 'driver' | 'other';
  message: string;
  status: 'new' | 'in-progress' | 'resolved' | 'closed';
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

export function notifyNewComplaint(complaint: Complaint) {
  syncManager.emit('complaint:new', complaint, 'admin', 'customer');

  const complaints: Complaint[] = SharedStateManager.load('complaints', []);
  SharedStateManager.save('complaints', [complaint, ...complaints]);
}

export function notifyComplaintReply(complaintId: string, reply: string) {
  syncManager.emit('complaint:replied', { complaintId, reply }, 'customer', 'admin');

  const complaints: Complaint[] = SharedStateManager.load('complaints', []);
  const updated = complaints.map((c) =>
    c.id === complaintId
      ? { ...c, reply, repliedAt: new Date().toISOString(), status: 'resolved' as const }
      : c
  );
  SharedStateManager.save('complaints', updated);
}

/**
 * Detect what app is running (admin or customer)
 */
export function detectAppMode(): 'customer' | 'admin' {
  if (typeof window === 'undefined') return 'customer';
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('app') === 'admin') return 'admin';
  if (window.location.pathname.startsWith('/admin')) return 'admin';
  // Check stored preference
  const stored = localStorage.getItem('elwesam_app_mode');
  return stored === 'admin' ? 'admin' : 'customer';
}

export function setAppMode(mode: 'customer' | 'admin') {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem('elwesam_app_mode', mode);
}
