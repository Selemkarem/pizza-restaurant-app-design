import React, { useState } from 'react';
import { Volume2, BellRing, Play, Square } from 'lucide-react';
import { adminRingtone } from '../utils/adminRingtone';
import { soundPlayer } from '../utils/notifications';
import { vibratePhone, sendPushNotification, orderNotificationTemplates } from '../utils/pushNotifications';
import { useNotifications } from '../context/NotificationContext';

/**
 * Floating button that lets admin test the new-order ringtone & notification system.
 * Useful for verifying the alert works before real orders come in.
 */
export const TestSoundButton: React.FC = () => {
  const { addNotification } = useNotifications();
  const [isTesting, setIsTesting] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const handleTestSound = () => {
    // Generate a fake test order ID
    const testOrderId = `TEST-${Date.now().toString().slice(-6)}`;

    if (isTesting) {
      // Stop the test
      adminRingtone.stopRinging();
      setIsTesting(false);
      return;
    }

    setIsTesting(true);
    setShowHint(false);

    // === 1. Play the single "new order" sound first ===
    soundPlayer.playAdminOrderRing();

    // === 2. Vibrate the phone (if supported) ===
    vibratePhone([500, 200, 500, 200, 500]);

    // === 3. Show the in-app toast notification ===
    addNotification({
      type: 'order-new',
      title: '🔔 [تجربة] طلب جديد وصل!',
      message: `هذا اختبار للنغمة - طلب رقم ${testOrderId} من العميل التجريبي - 175 ج.م`,
      icon: '🔔',
    });

    // === 4. Send a real push notification (system tray) ===
    sendPushNotification(
      orderNotificationTemplates.newOrderForAdmin(testOrderId, 'عميل تجريبي', 175)
    ).catch(() => {});

    // === 5. Start the repeating ringtone (Talabat-style) ===
    adminRingtone.startRinging(testOrderId);

    // Auto-stop test after 15 seconds if user doesn't stop it
    setTimeout(() => {
      adminRingtone.acknowledgeOrder(testOrderId);
      setIsTesting(false);
    }, 15000);
  };

  return (
    <>
      {/* Floating Test Button (bottom-right of admin panel) */}
      <div className="fixed bottom-6 left-6 z-[450]">
        {/* Tooltip hint (shows initially) */}
        {showHint && !isTesting && (
          <div
            className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-2xl border border-slate-200 p-3 w-56 animate-pulse"
            dir="rtl"
          >
            <div className="flex items-start gap-2">
              <span className="text-xl">🔊</span>
              <div>
                <p className="text-xs font-black text-slate-800">جرّب نغمة الطلب الجديد</p>
                <p className="text-[10px] text-slate-600 mt-0.5 leading-relaxed">
                  اضغط هنا لتسمع كيف ستكون نغمة وصول الطلبات الجديدة
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHint(false);
                }}
                className="text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>
            {/* Arrow pointing down */}
            <div className="absolute -bottom-1.5 left-6 w-3 h-3 bg-white border-r border-b border-slate-200 transform rotate-45"></div>
          </div>
        )}

        <button
          onClick={handleTestSound}
          className={`group relative flex items-center gap-2 px-4 py-3 rounded-2xl text-white font-black shadow-2xl active:scale-95 transition-all ${
            isTesting
              ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
              : 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800'
          }`}
          style={{
            boxShadow: isTesting
              ? '0 10px 30px -5px rgba(220, 38, 38, 0.5)'
              : '0 10px 30px -5px rgba(5, 150, 105, 0.5)',
          }}
        >
          {isTesting ? (
            <>
              <Square className="w-5 h-5 animate-pulse fill-white" />
              <span className="text-sm">إيقاف التجربة</span>
              {/* Pulsing rings around the button while testing */}
              <span className="absolute inset-0 rounded-2xl ring-2 ring-red-400 animate-ping opacity-75"></span>
            </>
          ) : (
            <>
              <Volume2 className="w-5 h-5" />
              <span className="text-sm">🔊 تجربة نغمة الطلب</span>
              <BellRing className="w-4 h-4 opacity-70 group-hover:rotate-12 transition" />
            </>
          )}
        </button>
      </div>
    </>
  );
};

/**
 * Compact version that can be embedded inline (e.g., in settings page)
 */
export const TestSoundInlineButton: React.FC = () => {
  const { addNotification } = useNotifications();
  const [isPlaying, setIsPlaying] = useState(false);

  const playOnce = (type: 'newOrder' | 'orderUpdate' | 'delivered' | 'ring') => {
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 1000);

    switch (type) {
      case 'newOrder':
        soundPlayer.playNewOrder();
        vibratePhone(100);
        addNotification({
          type: 'order-new',
          title: '🔔 نغمة طلب جديد',
          message: 'هذه النغمة تُسمع عند وصول طلب جديد',
          icon: '🔔',
        });
        break;
      case 'orderUpdate':
        soundPlayer.playOrderUpdate();
        vibratePhone(50);
        addNotification({
          type: 'info',
          title: '🔄 نغمة تحديث الطلب',
          message: 'هذه النغمة تُسمع عند تحديث حالة طلب',
          icon: '🔄',
        });
        break;
      case 'delivered':
        soundPlayer.playOrderDelivered();
        vibratePhone([100, 100, 200]);
        addNotification({
          type: 'order-delivered',
          title: '🎉 نغمة التسليم',
          message: 'هذه النغمة تُسمع عند تسليم الطلب للعميل',
          icon: '🎉',
        });
        break;
      case 'ring':
        soundPlayer.playAdminOrderRing();
        vibratePhone([400, 100, 400, 100, 400]);
        addNotification({
          type: 'order-new',
          title: '📢 رنة طلبات (للمدير)',
          message: 'هذه الرنة تتكرر عند وصول طلب جديد لجذب الانتباه',
          icon: '📢',
        });
        break;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3" dir="rtl">
      <div className="flex items-center gap-2">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <Volume2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-black text-sm text-slate-800">تجربة الأصوات والنغمات</h3>
          <p className="text-[11px] text-slate-500">اختبر كل نغمة بضغطة زر</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => playOnce('ring')}
          disabled={isPlaying}
          className="p-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 font-bold text-xs transition active:scale-95 flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>📢 رنة طلبات</span>
          <span className="text-[9px] text-red-600 font-normal">للمدير - قوية</span>
        </button>

        <button
          onClick={() => playOnce('newOrder')}
          disabled={isPlaying}
          className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold text-xs transition active:scale-95 flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>🔔 طلب جديد</span>
          <span className="text-[9px] text-blue-600 font-normal">نغمة قصيرة</span>
        </button>

        <button
          onClick={() => playOnce('orderUpdate')}
          disabled={isPlaying}
          className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs transition active:scale-95 flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>🔄 تحديث طلب</span>
          <span className="text-[9px] text-amber-600 font-normal">للعميل</span>
        </button>

        <button
          onClick={() => playOnce('delivered')}
          disabled={isPlaying}
          className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs transition active:scale-95 flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>🎉 تم التسليم</span>
          <span className="text-[9px] text-emerald-600 font-normal">احتفال</span>
        </button>
      </div>

      <p className="text-[10px] text-slate-400 text-center pt-2 border-t border-slate-100">
        💡 ملاحظة: تأكد من أن صوت الجهاز مفعل ومرتفع
      </p>
    </div>
  );
};
