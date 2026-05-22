// === Admin Continuous Ringtone System ===
// Plays a Talabat-style ringtone that repeats until the admin acknowledges
// the new order (similar to how delivery apps notify drivers/restaurants)

import { soundPlayer } from './notifications';
import { vibratePhone } from './pushNotifications';

class AdminRingtoneManager {
  private ringInterval: ReturnType<typeof setInterval> | null = null;
  private activeOrderIds: Set<string> = new Set();
  private ringCount: number = 0;
  private maxRings: number = 8; // Stops after 8 rings (~30 seconds)
  private listeners: Set<(count: number) => void> = new Set();

  /**
   * Start the ringtone for a new order
   * Plays immediately and repeats every ~3.5 seconds until stopped
   */
  startRinging(orderId: string) {
    // Add to active orders set
    this.activeOrderIds.add(orderId);

    // If already ringing, don't start another interval (will continue for new order too)
    if (this.ringInterval) return;

    // Play the first ring immediately
    this.playOneRing();

    // Schedule repeating rings
    this.ringInterval = setInterval(() => {
      this.ringCount++;

      // Auto-stop after max rings to avoid being annoying
      if (this.ringCount >= this.maxRings) {
        this.stopRinging();
        return;
      }

      // Only ring if there are still active orders
      if (this.activeOrderIds.size === 0) {
        this.stopRinging();
        return;
      }

      this.playOneRing();
    }, 3500); // Every 3.5 seconds
  }

  private playOneRing() {
    // Play the Talabat-style ringtone
    soundPlayer.playAdminOrderRing();

    // Strong vibration pattern (like a phone ringing)
    vibratePhone([400, 100, 400, 100, 400, 100, 600]);

    // Notify UI listeners (so we can show a visual indicator)
    this.notifyListeners();
  }

  /**
   * Stop the ringtone (called when admin acknowledges)
   */
  stopRinging() {
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
    this.activeOrderIds.clear();
    this.ringCount = 0;
    this.notifyListeners();
  }

  /**
   * Acknowledge a specific order (e.g., admin clicked it)
   */
  acknowledgeOrder(orderId: string) {
    this.activeOrderIds.delete(orderId);
    if (this.activeOrderIds.size === 0) {
      this.stopRinging();
    }
  }

  /**
   * Get the number of pending orders that haven't been acknowledged
   */
  getActiveCount(): number {
    return this.activeOrderIds.size;
  }

  /**
   * Check if currently ringing
   */
  isRinging(): boolean {
    return this.ringInterval !== null;
  }

  /**
   * Subscribe to ring events (for UI indicators)
   */
  subscribe(callback: (count: number) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.activeOrderIds.size));
  }
}

export const adminRingtone = new AdminRingtoneManager();
