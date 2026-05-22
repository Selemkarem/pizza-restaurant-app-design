import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Volume2 } from 'lucide-react';
import { adminRingtone } from '../utils/adminRingtone';

interface RingingOrderAlertProps {
  onGoToOrders: () => void;
}

/**
 * Floating alert that appears when a new order is ringing.
 * Provides clear visual + actions to silence or jump to orders.
 */
export const RingingOrderAlert: React.FC<RingingOrderAlertProps> = ({ onGoToOrders }) => {
  const [pendingCount, setPendingCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Subscribe to ring count changes
    const unsubscribe = adminRingtone.subscribe((count) => {
      setPendingCount(count);
      setIsVisible(count > 0);
    });
    return unsubscribe;
  }, []);

  if (!isVisible || pendingCount === 0) return null;

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] pointer-events-auto animate-slideDown"
      dir="rtl"
    >
      <div
        className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-4 ring-4 ring-red-300/50 max-w-md"
        style={{
          boxShadow: '0 0 0 4px rgba(248, 113, 113, 0.3), 0 20px 50px -10px rgba(220, 38, 38, 0.6)',
        }}
      >
        {/* Animated bell icon */}
        <div className="relative">
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
            <Bell className="w-7 h-7 animate-wobble" strokeWidth={2.5} />
          </div>
          {/* Pulsing dots */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full ring-2 ring-white animate-pulse"></div>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Volume2 className="w-3 h-3 animate-pulse" />
            <p className="text-[10px] font-bold text-white/80 uppercase tracking-wider">
              تنبيه مهم
            </p>
          </div>
          <p className="text-base font-black leading-tight">
            🔔 {pendingCount} طلب جديد ينتظر التحضير!
          </p>
          <p className="text-[11px] text-white/90 mt-0.5 font-medium">
            اضغط لعرض الطلبات والبدء في التحضير
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-1.5 shrink-0">
          <button
            onClick={() => {
              adminRingtone.stopRinging();
              onGoToOrders();
            }}
            className="bg-white text-red-700 text-xs font-black px-3 py-2 rounded-xl shadow-md hover:bg-yellow-50 active:scale-95 transition whitespace-nowrap"
          >
            عرض الطلبات →
          </button>
          <button
            onClick={() => adminRingtone.stopRinging()}
            className="bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold px-3 py-1 rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
            title="إيقاف الرنة"
          >
            <BellOff className="w-3 h-3" />
            إسكات
          </button>
        </div>
      </div>
    </div>
  );
};
