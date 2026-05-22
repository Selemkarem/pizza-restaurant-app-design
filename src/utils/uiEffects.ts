// === UI Effects: Sounds, Animations, Haptics ===

import { soundPlayer } from './notifications';
import { vibratePhone } from './pushNotifications';

// === Sound Effects (Web Audio API - no files needed) ===

/**
 * Soft "pop" sound when adding to cart (single short tone)
 */
export function playAddToCartSound() {
  soundPlayer.playTones([
    { frequency: 880, duration: 0.08 }, // A5 - short pop
    { frequency: 1100, duration: 0.12 }, // C#6 - higher confirmation
  ]);
  vibratePhone(30); // very subtle haptic
}

/**
 * Success sound when removing from cart
 */
export function playRemoveFromCartSound() {
  soundPlayer.playTones([
    { frequency: 600, duration: 0.1 },
    { frequency: 400, duration: 0.15 },
  ]);
  vibratePhone(20);
}

/**
 * Button click sound (very subtle)
 */
export function playClickSound() {
  soundPlayer.playTones([{ frequency: 1200, duration: 0.04 }]);
}

/**
 * Order success sound + strong vibration (celebration)
 */
export function playOrderSuccessSound() {
  soundPlayer.playTones([
    { frequency: 523, duration: 0.12 }, // C5
    { frequency: 659, duration: 0.12 }, // E5
    { frequency: 784, duration: 0.12 }, // G5
    { frequency: 1047, duration: 0.3 }, // C6 - celebration peak
  ]);
  // Triple celebration vibration
  vibratePhone([100, 50, 100, 50, 300]);
}

/**
 * Error/warning sound
 */
export function playErrorSound() {
  soundPlayer.playTones([
    { frequency: 300, duration: 0.15 },
    { frequency: 250, duration: 0.2 },
  ]);
  vibratePhone([100, 100, 100]);
}

/**
 * Coin/reward sound (for loyalty points)
 */
export function playRewardSound() {
  soundPlayer.playTones([
    { frequency: 800, duration: 0.08 },
    { frequency: 1000, duration: 0.08 },
    { frequency: 1300, duration: 0.15 },
  ]);
  vibratePhone(50);
}
