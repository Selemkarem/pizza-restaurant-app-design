import React, { useState, useMemo } from 'react';
import {
  Clock,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  Bell,
  Package,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import { getShortOrderId } from '../utils/orderNumbering';

interface AdminLiveOrdersProps {
  orders: AdminOrder[];
  onUpdateStatus: (orderId: string, newStatus: AdminOrder['status']) => void;
}

// Status flow configuration - what the admin can do at each stage
type LiveStatus = 'new' | 'preparing' | 'baking' | 'delivering' | 'delivered';

const statusFlow: { [key in LiveStatus]: { label: string; icon: React.ElementType; color: string; bg: string; bgLight: string; description: string; nextStatus?: LiveStatus; nextLabel?: string } } = {
  new: {
    label: 'طلب جديد',
    icon: Bell,
    color: 'text-blue-700',
    bg: 'bg-blue-600',
    bgLight: 'bg-blue-50 border-blue-200',
    description: 'طلب جديد لم يتم البدء فيه بعد',
    nextStatus: 'preparing',
    nextLabel: 'ابدأ التحضير',
  },
  preparing: {
    label: 'يتم التحضير',
    icon: ChefHat,
    color: 'text-amber-700',
    bg: 'bg-amber-600',
    bgLight: 'bg-amber-50 border-amber-200',
    description: 'الشيف يحضر الطلب في المطبخ',
    nextStatus: 'baking',
    nextLabel: 'دخل الفرن',
  },
  baking: {
    label: 'في الفرن',
    icon: Package,
    color: 'text-orange-700',
    bg: 'bg-orange-600',
    bgLight: 'bg-orange-50 border-orange-200',
    description: 'البيتزا في الفرن الحجري الآن',
    nextStatus: 'delivering',
    nextLabel: 'اتحرك للتوصيل',
  },
  delivering: {
    label: 'جاري التوصيل',
    icon: Bike,
    color: 'text-purple-700',
    bg: 'bg-purple-600',
    bgLight: 'bg-purple-50 border-purple-200',
    description: 'المندوب في الطريق للعميل',
    nextStatus: 'delivered',
    nextLabel: 'تم التوصيل ✓',
  },
  delivered: {
    label: 'تم التسليم',
    icon: CheckCircle2,
    color: 'text-emerald-700',
    bg: 'bg-emerald-600',
    bgLight: 'bg-emerald-50 border-emerald-200',
    description: 'الطلب وصل للعميل بنجاح',
  },
};

export const AdminLiveOrders: React.FC<AdminLiveOrdersProps> = ({ orders, onUpdateStatus }) => {
  const [filterStatus, setFilterStatus] = useState<LiveStatus | 'all'>('all');

  // Filter only active orders (not delivered/cancelled, unless explicitly showing all)
  const liveOrders = useMemo(() => {
    if (filterStatus === 'all') {
      return orders.filter((o) =>
        ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
      );
    }
    return orders.filter((o) => o.status === filterStatus);
  }, [orders, filterStatus]);

  // Count orders per status for tabs
  const counts = useMemo(() => {
    return {
      all: orders.filter((o) => ['new', 'preparing', 'baking', 'delivering'].includes(o.status)).length,
      new: orders.filter((o) => o.status === 'new').length,
      preparing: orders.filter((o) => o.status === 'preparing').length,
      baking: orders.filter((o) => o.status === 'baking').length,
      delivering: orders.filter((o) => o.status === 'delivering').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
    };
  }, [orders]);

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diffMin = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} د`;
    const diffHr = Math.floor(diffMin / 60);
    return `منذ ${diffHr} س`;
  };

  const handleQuickAdvance = (order: AdminOrder) => {
    const currentStatusInfo = statusFlow[order.status as LiveStatus];
    if (currentStatusInfo?.nextStatus) {
      onUpdateStatus(order.id, currentStatusInfo.nextStatus);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            🔴 <span>إدارة الطلبات المباشرة</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            تحكم بحالة كل طلب وأخبر العميل فوراً بمراحل التحضير والتوصيل
          </p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          <span className="text-xs font-bold text-amber-900">
            {counts.all} طلب نشط الآن
          </span>
        </div>
      </div>

      {/* Status Filter Tabs (with counts) */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 overflow-x-auto">
        <div className="flex gap-1.5 min-w-max">
          {[
            { id: 'all' as const, label: 'كل النشطة', count: counts.all },
            { id: 'new' as const, label: '🔔 جديد', count: counts.new },
            { id: 'preparing' as const, label: '👨‍🍳 يحضر', count: counts.preparing },
            { id: 'baking' as const, label: '🔥 في الفرن', count: counts.baking },
            { id: 'delivering' as const, label: '🛵 يوصل', count: counts.delivering },
            { id: 'delivered' as const, label: '✅ تم التسليم', count: counts.delivered },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? 'text-white shadow-md'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
              style={
                filterStatus === tab.id
                  ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                  : {}
              }
            >
              {tab.label}
              <span
                className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                  filterStatus === tab.id ? 'bg-white/20' : 'bg-slate-200'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {liveOrders.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
          <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500 mb-3" />
          <h3 className="text-lg font-black text-slate-800">
            {filterStatus === 'all' ? 'لا توجد طلبات نشطة الآن 🎉' : 'لا توجد طلبات في هذه الحالة'}
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            {filterStatus === 'all'
              ? 'جميع الطلبات تم تسليمها بنجاح. سيتم إعلامك عند وصول طلب جديد.'
              : 'جرب فلتر آخر لعرض الطلبات'}
          </p>
        </div>
      )}

      {/* Live Order Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {liveOrders.map((order) => {
          const statusInfo = statusFlow[order.status as LiveStatus];
          const StatusIcon = statusInfo?.icon || AlertCircle;
          const isNew = order.status === 'new';

          return (
            <div
              key={order.id}
              className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-lg ${
                isNew ? 'border-blue-400 animate-pulse' : 'border-slate-100'
              }`}
            >
              {/* Order Header (colored by status) */}
              <div className={`p-4 ${statusInfo?.bgLight || 'bg-slate-50'} border-b`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-10 h-10 rounded-full ${statusInfo?.bg} flex items-center justify-center text-white shadow`}>
                      <StatusIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className={`text-xs font-black ${statusInfo?.color}`}>{statusInfo?.label}</p>
                      <p className="text-[10px] text-slate-600 font-medium">{statusInfo?.description}</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-slate-500 font-bold">{formatTime(order.createdAt)}</p>
                    {isNew && (
                      <span className="text-[9px] bg-red-500 text-white font-black px-1.5 py-0.5 rounded mt-1 inline-block animate-bounce">
                        جديد!
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Details */}
              <div className="p-4 space-y-3">
                {/* Customer Info */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                    style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                  >
                    {order.customerName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{order.customerName}</p>
                    <p className="text-xs text-slate-500" dir="ltr">{order.customerPhone}</p>
                  </div>
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="w-10 h-10 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-full flex items-center justify-center transition active:scale-95"
                    title="اتصل بالعميل"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>

                {/* Order Info Grid */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <p className="text-[9px] text-slate-500 font-bold">رقم</p>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{getShortOrderId(order.id)}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <p className="text-[9px] text-slate-500 font-bold">العناصر</p>
                    <p className="text-sm font-black text-slate-800">{order.items.length}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <p className="text-[9px] text-slate-500 font-bold">الإجمالي</p>
                    <p className="text-sm font-black" style={{ color: '#7A1F2B' }}>{order.total}</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-2 text-xs bg-slate-50/60 p-2 rounded-lg">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                  <span className="text-slate-700 leading-relaxed text-[11px]">{order.address}</span>
                </div>

                {/* Items list (collapsed) */}
                <details className="bg-slate-50/60 rounded-lg p-2">
                  <summary className="text-[11px] font-bold text-slate-700 cursor-pointer">
                    📋 عرض تفاصيل المنتجات ({order.items.length})
                  </summary>
                  <div className="mt-2 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-[10px] text-slate-700 py-1 border-b border-slate-200/50 last:border-0">
                        <span className="font-bold">{item.name}</span>
                        <span>×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </details>

                {/* === MAIN ACTION BUTTONS (admin controls) === */}
                <div className="pt-2 space-y-2">
                  {/* Primary: Move to Next Status */}
                  {statusInfo?.nextStatus && (
                    <button
                      onClick={() => handleQuickAdvance(order)}
                      className={`w-full ${statusInfo.bg} text-white font-black py-3 rounded-xl text-sm shadow-md hover:opacity-90 active:scale-98 transition flex items-center justify-center gap-2`}
                    >
                      <ArrowRight className="w-4 h-4" />
                      {statusInfo.nextLabel}
                    </button>
                  )}

                  {/* Secondary: Quick Status Override Buttons */}
                  <div>
                    <p className="text-[9px] text-slate-500 font-bold mb-1.5 text-center">
                      أو غيّر الحالة يدوياً:
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['preparing', 'baking', 'delivering', 'delivered'] as LiveStatus[]).map((status) => {
                        const info = statusFlow[status];
                        if (!info) return null;
                        const Icon = info.icon;
                        const isActive = order.status === status;
                        return (
                          <button
                            key={status}
                            onClick={() => onUpdateStatus(order.id, status)}
                            disabled={isActive}
                            className={`p-2 rounded-lg text-[9px] font-bold transition flex flex-col items-center gap-1 ${
                              isActive
                                ? `${info.bgLight} ${info.color} ring-2 ring-current opacity-70 cursor-not-allowed`
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                            }`}
                            title={info.label}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="leading-tight">{info.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cancel button */}
                  {order.status !== 'delivered' && (
                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من إلغاء الطلب ${order.id}؟`)) {
                          onUpdateStatus(order.id, 'cancelled');
                        }
                      }}
                      className="w-full text-red-600 hover:bg-red-50 font-bold py-2 rounded-xl text-[11px] transition flex items-center justify-center gap-1.5 border border-red-200"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      إلغاء الطلب
                    </button>
                  )}
                </div>

                {/* Last update time */}
                <div className="text-center pt-2 border-t border-slate-100">
                  <p className="text-[9px] text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    آخر تحديث: {formatTime(order.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
