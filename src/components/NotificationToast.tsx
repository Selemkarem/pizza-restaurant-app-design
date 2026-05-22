import React, { useEffect, useState } from 'react';
import { X, Bell } from 'lucide-react';
import { NotificationData } from '../utils/notifications';

interface NotificationToastProps {
  notifications: NotificationData[];
  onDismiss: (id: string) => void;
}

const typeStyles: { [key: string]: { bg: string; border: string; iconBg: string } } = {
  'order-new': {
    bg: 'bg-gradient-to-r from-blue-500 to-blue-600',
    border: 'border-blue-300',
    iconBg: 'bg-blue-700',
  },
  'order-preparing': {
    bg: 'bg-gradient-to-r from-amber-500 to-amber-600',
    border: 'border-amber-300',
    iconBg: 'bg-amber-700',
  },
  'order-baking': {
    bg: 'bg-gradient-to-r from-orange-500 to-orange-600',
    border: 'border-orange-300',
    iconBg: 'bg-orange-700',
  },
  'order-delivering': {
    bg: 'bg-gradient-to-r from-purple-500 to-purple-600',
    border: 'border-purple-300',
    iconBg: 'bg-purple-700',
  },
  'order-delivered': {
    bg: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
    border: 'border-emerald-300',
    iconBg: 'bg-emerald-700',
  },
  info: {
    bg: 'bg-gradient-to-r from-slate-700 to-slate-800',
    border: 'border-slate-500',
    iconBg: 'bg-slate-900',
  },
  warning: {
    bg: 'bg-gradient-to-r from-red-500 to-red-600',
    border: 'border-red-300',
    iconBg: 'bg-red-700',
  },
};

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notifications,
  onDismiss,
}) => {
  if (notifications.length === 0) return null;

  // Only show latest 3 toasts at a time
  const visible = notifications.slice(0, 3);

  return (
    <div
      className="absolute top-2 left-1/2 -translate-x-1/2 z-[200] pointer-events-none w-[92%] max-w-[400px] space-y-2"
      dir="rtl"
    >
      {visible.map((notif) => (
        <ToastItem key={notif.id} notif={notif} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ notif: NotificationData; onDismiss: (id: string) => void }> = ({
  notif,
  onDismiss,
}) => {
  const [isExiting, setIsExiting] = useState(false);
  const style = typeStyles[notif.type] || typeStyles.info;

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onDismiss(notif.id), 300);
    }, 5000);
    return () => clearTimeout(timer);
  }, [notif.id, onDismiss]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(notif.id), 300);
  };

  return (
    <div
      className={`${style.bg} text-white rounded-2xl shadow-2xl border ${style.border} p-3 pointer-events-auto transition-all duration-300 ${
        isExiting ? 'opacity-0 -translate-y-4 scale-95' : 'animate-slideDown'
      }`}
      style={{
        boxShadow: '0 10px 30px -5px rgba(0,0,0,0.3)',
      }}
    >
      <div className="flex items-start gap-3">
        {/* Icon circle */}
        <div
          className={`w-11 h-11 rounded-full ${style.iconBg} flex items-center justify-center text-2xl shrink-0 shadow-inner`}
        >
          {notif.icon || <Bell className="w-5 h-5" />}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h6 className="font-black text-sm leading-tight">{notif.title}</h6>
          <p className="text-xs mt-0.5 text-white/90 leading-relaxed">{notif.message}</p>

          {/* Progress bar (auto-dismiss indicator) */}
          <div className="mt-2 h-0.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white/60 rounded-full"
              style={{ animation: 'shrinkBar 5s linear forwards' }}
            ></div>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
