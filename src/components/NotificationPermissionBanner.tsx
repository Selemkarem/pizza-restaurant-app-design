import React, { useEffect, useState } from 'react';
import { Bell, BellOff, X, CheckCircle2 } from 'lucide-react';
import {
  requestPushPermission,
  getPushPermissionStatus,
  sendPushNotification,
  vibratePhone,
} from '../utils/pushNotifications';

interface NotificationPermissionBannerProps {
  onDismiss?: () => void;
}

export const NotificationPermissionBanner: React.FC<NotificationPermissionBannerProps> = ({
  onDismiss,
}) => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [dismissed, setDismissed] = useState(false);
  const [enabling, setEnabling] = useState(false);
  const [justEnabled, setJustEnabled] = useState(false);

  useEffect(() => {
    setPermission(getPushPermissionStatus());

    // Check if user previously dismissed this
    const wasDismissed = localStorage.getItem('elwesam_notif_dismissed');
    if (wasDismissed === 'true') setDismissed(true);
  }, []);

  const handleEnable = async () => {
    setEnabling(true);
    try {
      const result = await requestPushPermission();
      setPermission(result);

      if (result === 'granted') {
        setJustEnabled(true);

        // Send a welcome test notification
        await sendPushNotification({
          title: '✅ تم تفعيل الإشعارات!',
          body: 'هنبلغك على طول لو وصل طلب جديد أو اتحرك الدليفري',
          vibrate: [300, 100, 300],
          tag: 'welcome-notification',
        });

        vibratePhone([200, 100, 200]);

        // Hide banner after 3 seconds
        setTimeout(() => {
          setDismissed(true);
        }, 3000);
      }
    } finally {
      setEnabling(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('elwesam_notif_dismissed', 'true');
    onDismiss?.();
  };

  // Don't show if already granted, denied, or dismissed
  if (dismissed) return null;
  if (permission === 'granted' && !justEnabled) return null;
  if (permission === 'denied') return null;

  // Success state (just enabled)
  if (justEnabled) {
    return (
      <div className="px-3 pt-2" dir="rtl">
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 flex items-center gap-3 shadow-sm">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-black text-emerald-900">تم تفعيل الإشعارات بنجاح! 🎉</p>
            <p className="text-[10px] text-emerald-700 mt-0.5 leading-tight">
              هتوصلك تنبيهات على التليفون لأي تحديث في طلبك
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Permission request banner
  return (
    <div className="px-3 pt-2" dir="rtl">
      <div
        className="rounded-2xl p-3 flex items-center gap-3 shadow-md border-2 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
          borderColor: '#7A1F2B',
        }}
      >
        {/* Decorative */}
        <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full opacity-10" style={{ background: '#7A1F2B' }}></div>

        {/* Icon */}
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md relative animate-pulse"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <Bell className="w-6 h-6 text-white" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full ring-2 ring-white"></span>
        </div>

        {/* Text + Buttons */}
        <div className="flex-1 min-w-0 relative z-10">
          <p className="text-sm font-black text-slate-900 leading-tight">
            🔔 فعّل الإشعارات لمتابعة طلبك
          </p>
          <p className="text-[10px] text-slate-700 mt-0.5 leading-tight font-medium">
            هتوصلك تنبيهات على تليفونك لو الدليفري اتحرك أو وصل طلبك
          </p>

          <div className="flex gap-2 mt-2">
            <button
              onClick={handleEnable}
              disabled={enabling}
              className="text-white text-[11px] font-black px-4 py-1.5 rounded-lg shadow-sm active:scale-95 transition disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              {enabling ? '⏳ جاري...' : '✅ تفعيل الآن'}
            </button>
            <button
              onClick={handleDismiss}
              className="text-slate-600 text-[11px] font-bold px-3 py-1.5 hover:bg-white/40 rounded-lg transition"
            >
              لاحقاً
            </button>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="w-6 h-6 rounded-full hover:bg-white/40 flex items-center justify-center text-slate-500 transition shrink-0 self-start"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

/**
 * Compact toggle for notifications in settings/drawer
 */
export const NotificationStatusBadge: React.FC = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    setPermission(getPushPermissionStatus());
  }, []);

  const handleToggle = async () => {
    if (permission === 'default') {
      const result = await requestPushPermission();
      setPermission(result);
    }
  };

  const config = {
    granted: { label: 'الإشعارات مفعّلة', icon: Bell, color: 'text-emerald-600 bg-emerald-50' },
    denied: { label: 'الإشعارات معطّلة (افتح إعدادات المتصفح)', icon: BellOff, color: 'text-red-600 bg-red-50' },
    default: { label: 'فعّل الإشعارات', icon: Bell, color: 'text-amber-600 bg-amber-50' },
  };

  const cfg = config[permission];
  const Icon = cfg.icon;

  return (
    <button
      onClick={handleToggle}
      disabled={permission === 'denied'}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold transition ${cfg.color} disabled:opacity-70 disabled:cursor-not-allowed`}
    >
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </button>
  );
};
