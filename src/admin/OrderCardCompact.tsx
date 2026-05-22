import React from 'react';
import {
  Bell,
  Phone,
  MapPin,
  MessageCircle,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle,
  Package,
  AlertCircle,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import { getShortOrderId } from '../utils/orderNumbering';

type LiveStatus = 'new' | 'preparing' | 'baking' | 'delivering' | 'delivered';

const statusInfo: Record<
  LiveStatus,
  {
    label: string;
    color: string;
    bg: string;
    icon: React.ElementType;
    nextStatus?: LiveStatus;
    nextLabel?: string;
  }
> = {
  new: {
    label: 'جديد',
    color: 'text-blue-700',
    bg: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Bell,
    nextStatus: 'preparing',
    nextLabel: 'ابدأ التحضير',
  },
  preparing: {
    label: 'قيد التحضير',
    color: 'text-amber-700',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: ChefHat,
    nextStatus: 'baking',
    nextLabel: 'دخل الفرن',
  },
  baking: {
    label: 'في الفرن',
    color: 'text-orange-700',
    bg: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Package,
    nextStatus: 'delivering',
    nextLabel: 'أرسل للتوصيل',
  },
  delivering: {
    label: 'في الطريق',
    color: 'text-purple-700',
    bg: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Bike,
    nextStatus: 'delivered',
    nextLabel: 'تم التسليم',
  },
  delivered: {
    label: 'تم التسليم',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
};

interface OrderCardProps {
  order: AdminOrder;
  onAdvance: (newStatus: AdminOrder['status']) => void;
  formatTime: (iso: string) => string;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onAdvance, formatTime }) => {
  const status = statusInfo[order.status as LiveStatus];
  if (!status) {
    // Fallback for cancelled or unknown status
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-slate-500" />
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
            طلب {getShortOrderId(order.id)} - {order.status === 'cancelled' ? 'ملغي' : order.status}
          </p>
        </div>
      </div>
    );
  }

  const isNew = order.status === 'new';
  const shortId = getShortOrderId(order.id);

  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-2xl border-2 shadow-sm overflow-hidden transition ${
        isNew
          ? 'border-blue-300 dark:border-blue-700 ring-2 ring-blue-100 dark:ring-blue-900/50'
          : 'border-slate-100 dark:border-slate-700'
      }`}
    >
      <div className="p-2.5">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-1.5 mb-1.5">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <p className="text-xs font-black text-slate-800 dark:text-white whitespace-nowrap">
              WS-{shortId.replace('#', '')}
            </p>
            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full border ${status.bg} whitespace-nowrap`}>
              {status.label}
            </span>
            {isNew && (
              <span className="bg-amber-100 text-amber-700 text-[8px] font-black px-1 py-0.5 rounded border border-amber-200 animate-pulse">
                جديد
              </span>
            )}
          </div>
          <span className="text-[9px] text-slate-400 font-bold whitespace-nowrap">
            {formatTime(order.createdAt)}
          </span>
        </div>

        {/* Customer Row */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            {order.customerName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-black text-slate-800 dark:text-white truncate leading-tight">
              {order.customerName}
            </p>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-tight" dir="ltr">
              {order.customerPhone}
            </p>
          </div>
          <a
            href={`tel:${order.customerPhone}`}
            className="w-6 h-6 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 rounded-full flex items-center justify-center hover:bg-emerald-100 transition active:scale-95 shrink-0"
            title="اتصال"
          >
            <Phone className="w-3 h-3" />
          </a>
          <a
            href={`https://wa.me/2${order.customerPhone}`}
            target="_blank"
            rel="noopener"
            className="w-6 h-6 bg-green-50 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition active:scale-95 shrink-0"
            title="واتساب"
          >
            <MessageCircle className="w-3 h-3" />
          </a>
        </div>

        {/* Address */}
        <div className="flex items-center gap-1 text-[9px] text-slate-600 dark:text-slate-300 mb-1.5 bg-slate-50 dark:bg-slate-700/50 px-2 py-1 rounded-md">
          <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" />
          <span className="leading-tight truncate">{order.address}</span>
        </div>

        {/* Order Summary */}
        <div className="flex items-center justify-between text-[10px] py-1.5 border-t border-slate-100 dark:border-slate-700">
          <span className="text-slate-600 dark:text-slate-400 font-bold">
            🛒 {order.items.length} عنصر
          </span>
          <span className="text-sm font-black" style={{ color: '#7A1F2B' }}>
            {order.total} ج.م
          </span>
        </div>

        {/* Driver Info */}
        {order.driver && (
          <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg p-2 mb-1 flex items-center gap-1.5">
            <span className="text-base">🛵</span>
            <div className="flex-1 min-w-0">
              <p className="text-[9px] text-purple-600 dark:text-purple-300 font-bold">مندوب التوصيل</p>
              <p className="text-[11px] font-black text-purple-900 dark:text-purple-100 truncate">
                {order.driver}
              </p>
              {order.driverPhone && (
                <p className="text-[9px] text-purple-700 dark:text-purple-300 font-bold mt-0.5" dir="ltr">
                  📞 {order.driverPhone}
                </p>
              )}
            </div>
            {order.driverPhone && (
              <a
                href={`tel:${order.driverPhone}`}
                className="w-7 h-7 bg-purple-600 text-white rounded-full flex items-center justify-center hover:bg-purple-700 transition active:scale-95"
                title="اتصال بالمندوب"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Next Status Button */}
        {status.nextStatus && (
          <button
            onClick={() => onAdvance(status.nextStatus as AdminOrder['status'])}
            className="w-full mt-1.5 py-2 rounded-lg text-white text-[11px] font-black shadow active:scale-95 transition flex items-center justify-center gap-1"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            ✓ {status.nextLabel}
          </button>
        )}

        {/* Quick Status Override + Cancel */}
        <div className="flex gap-1 mt-1.5">
          {(['preparing', 'delivering', 'delivered'] as LiveStatus[]).map((s) => {
            const info = statusInfo[s];
            if (!info) return null;
            const Icon = info.icon;
            const isActive = order.status === s;
            return (
              <button
                key={s}
                onClick={() => onAdvance(s as AdminOrder['status'])}
                disabled={isActive}
                className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold transition flex items-center justify-center gap-1 ${
                  isActive
                    ? `${info.bg} opacity-60 cursor-not-allowed`
                    : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{info.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => {
              if (window.confirm(`إلغاء الطلب ${shortId}؟`)) {
                onAdvance('cancelled');
              }
            }}
            className="px-2 py-1.5 rounded-lg text-[9px] font-bold bg-red-50 dark:bg-red-900/30 text-red-600 hover:bg-red-100 active:scale-95 transition"
            title="إلغاء"
          >
            <XCircle className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
