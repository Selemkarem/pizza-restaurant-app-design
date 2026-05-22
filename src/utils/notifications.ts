// === Notification & Sound System ===

export type NotificationType = 'order-new' | 'order-preparing' | 'order-baking' | 'order-delivering' | 'order-delivered' | 'info' | 'warning';

// Web Audio API tone generator (no external files needed)
class SoundPlayer {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioContext) {
      try {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        if (Ctx) this.audioContext = new Ctx();
      } catch (e) {
        console.warn('Web Audio API not supported');
      }
    }
    return this.audioContext;
  }

  // Play a sequence of tones to create different alert sounds
  playTones(notes: { frequency: number; duration: number; delay?: number }[]) {
    const ctx = this.getContext();
    if (!ctx) return;

    // Resume context if suspended (required for some browsers)
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    let startTime = ctx.currentTime;
    notes.forEach((note) => {
      if (note.delay) startTime += note.delay;
      this.createTone(ctx, note.frequency, startTime, note.duration);
      startTime += note.duration;
    });
  }

  private createTone(ctx: AudioContext, frequency: number, startTime: number, duration: number) {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    // Smooth envelope to avoid clicks
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }

  // Specific notification sounds
  playNewOrder() {
    // Cheerful 3-tone ascending arpeggio (for new order)
    this.playTones([
      { frequency: 523, duration: 0.15 }, // C5
      { frequency: 659, duration: 0.15 }, // E5
      { frequency: 784, duration: 0.25 }, // G5
    ]);
  }

  /**
   * "Talabat-style" loud, attention-grabbing ringtone for admin (new order)
   * Mimics a phone ringtone with rapid alternating tones
   */
  playAdminOrderRing() {
    // 3 ring bursts with alternating notes (like a digital phone ringtone)
    const ring = [
      // Burst 1
      { frequency: 1000, duration: 0.12 },
      { frequency: 800, duration: 0.12 },
      { frequency: 1000, duration: 0.12 },
      { frequency: 800, duration: 0.12 },
      // Brief pause
      { frequency: 0, duration: 0.15, delay: 0.05 },
      // Burst 2
      { frequency: 1200, duration: 0.12 },
      { frequency: 900, duration: 0.12 },
      { frequency: 1200, duration: 0.12 },
      { frequency: 900, duration: 0.12 },
      // Brief pause
      { frequency: 0, duration: 0.15, delay: 0.05 },
      // Burst 3 (climax)
      { frequency: 1400, duration: 0.15 },
      { frequency: 1100, duration: 0.15 },
      { frequency: 1400, duration: 0.2 },
    ];
    this.playTones(ring.filter((n) => n.frequency > 0));
  }

  playOrderUpdate() {
    // Pleasant 2-tone "ding-dong" notification
    this.playTones([
      { frequency: 800, duration: 0.2 },
      { frequency: 600, duration: 0.3, delay: 0.05 },
    ]);
  }

  playOrderDelivered() {
    // Success melody (triumphant)
    this.playTones([
      { frequency: 523, duration: 0.12 },
      { frequency: 659, duration: 0.12 },
      { frequency: 784, duration: 0.12 },
      { frequency: 1047, duration: 0.3 },
    ]);
  }

  playInfo() {
    // Subtle single tone
    this.playTones([{ frequency: 700, duration: 0.2 }]);
  }

  playWarning() {
    // Two quick descending tones
    this.playTones([
      { frequency: 600, duration: 0.15 },
      { frequency: 400, duration: 0.2, delay: 0.05 },
    ]);
  }
}

export const soundPlayer = new SoundPlayer();

// Notification message helpers
export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: number;
  icon?: string;
}

export function getOrderStatusNotification(
  status: string,
  orderId: string,
  isForAdmin: boolean = false
): { title: string; message: string; type: NotificationType; icon: string } {
  if (isForAdmin) {
    // Admin notifications
    if (status === 'new') {
      return {
        title: '🔔 طلب جديد!',
        message: `تم استقبال طلب جديد رقم ${orderId.slice(-6)} يحتاج لتجهيز`,
        type: 'order-new',
        icon: '🔔',
      };
    }
  } else {
    // Customer notifications
    switch (status) {
      case 'preparing':
        return {
          title: '👨‍🍳 بدأ تحضير طلبك!',
          message: 'الشيف يعد طلبك الآن بأشهى الطرق الإيطالية',
          type: 'order-preparing',
          icon: '👨‍🍳',
        };
      case 'baking':
        return {
          title: '🔥 طلبك في الفرن!',
          message: 'البيتزا تُخبز الآن في الفرن الحجري التقليدي',
          type: 'order-baking',
          icon: '🔥',
        };
      case 'delivering':
        return {
          title: '🛵 الطلب اتحرك!',
          message: 'مندوب التوصيل في الطريق إليك الآن',
          type: 'order-delivering',
          icon: '🛵',
        };
      case 'delivered':
        return {
          title: '🎉 وصل طلبك!',
          message: 'بالهناء والعافية! شكراً لاختيارك مطعم الوسام',
          type: 'order-delivered',
          icon: '🎉',
        };
    }
  }
  return {
    title: 'تحديث جديد',
    message: 'هناك تحديث في حالة طلبك',
    type: 'info',
    icon: 'ℹ️',
  };
}

// Browser notification (if permission granted)
export function showBrowserNotification(title: string, body: string, icon?: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: icon || '/logo-elwesam.png' });
    } catch (e) {
      // Some browsers don't allow service worker notifications from script
    }
  }
}

export function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return Promise.resolve(false);
  }
  if (Notification.permission === 'granted') return Promise.resolve(true);
  if (Notification.permission === 'denied') return Promise.resolve(false);
  return Notification.requestPermission().then((p) => p === 'granted');
}
