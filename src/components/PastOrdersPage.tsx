import React, { useState, useMemo } from 'react';
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  XCircle,
  ChefHat,
  Bike,
  Package,
  PhoneCall,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  Calendar,
  CreditCard,
  Receipt,
  X,
} from 'lucide-react';
import { User } from '../types';
import { useAppData, CustomerOrderHistory } from '../context/AppDataContext';
import { contactAboutOrder, callRestaurant } from '../utils/contactHelpers';
import { formatOrderIdDisplay } from '../utils/orderNumbering';
import { EditOrderModal } from './EditOrderModal';
import { Edit3 } from 'lucide-react';

interface PastOrdersPageProps {
  user: User;
  onReorder?: (orderId: string) => void;
}

// Order status configuration
const statusConfig: Record<CustomerOrderHistory['status'], {
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  icon: React.ElementType;
  description: string;
  isActive: boolean;
}> = {
  pending: {
    label: 'في انتظار التأكيد',
    shortLabel: 'بانتظار التأكيد',
    color: 'text-blue-700',
    bg: 'bg-blue-100 border-blue-200',
    icon: Clock,
    description: 'تم استلام طلبك وننتظر تأكيد المطعم',
    isActive: true,
  },
  preparing: {
    label: 'قيد التحضير',
    shortLabel: 'قيد التحضير',
    color: 'text-amber-700',
    bg: 'bg-amber-100 border-amber-200',
    icon: ChefHat,
    description: 'الشيف يحضر طلبك الآن بأشهى الطرق',
    isActive: true,
  },
  baking: {
    label: 'في الفرن',
    shortLabel: 'في الفرن',
    color: 'text-orange-700',
    bg: 'bg-orange-100 border-orange-200',
    icon: Package,
    description: 'البيتزا تُخبز في الفرن الحجري',
    isActive: true,
  },
  delivering: {
    label: 'في الطريق إليك',
    shortLabel: 'يتم التوصيل',
    color: 'text-purple-700',
    bg: 'bg-purple-100 border-purple-200',
    icon: Bike,
    description: 'مندوب التوصيل في الطريق إليك',
    isActive: true,
  },
  delivered: {
    label: 'تم التوصيل',
    shortLabel: 'تم التوصيل',
    color: 'text-emerald-700',
    bg: 'bg-emerald-100 border-emerald-200',
    icon: CheckCircle2,
    description: 'تم تسليم الطلب بنجاح. بالهناء والعافية!',
    isActive: false,
  },
  cancelled: {
    label: 'تم إلغاؤه',
    shortLabel: 'ملغي',
    color: 'text-red-700',
    bg: 'bg-red-100 border-red-200',
    icon: XCircle,
    description: 'تم إلغاء هذا الطلب',
    isActive: false,
  },
};

export const PastOrdersPage: React.FC<PastOrdersPageProps> = ({ user, onReorder }) => {
  const { getCustomerHistory, canEditOrder } = useAppData();
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrderHistory | null>(null);
  const [editingOrder, setEditingOrder] = useState<CustomerOrderHistory | null>(null);

  const allOrders = getCustomerHistory(user.phone);

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (filterStatus === 'all') return allOrders;
    if (filterStatus === 'active') {
      return allOrders.filter((o) =>
        ['pending', 'preparing', 'baking', 'delivering'].includes(o.status)
      );
    }
    return allOrders.filter((o) => ['delivered', 'cancelled'].includes(o.status));
  }, [allOrders, filterStatus]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: allOrders.length,
      active: allOrders.filter((o) =>
        ['pending', 'preparing', 'baking', 'delivering'].includes(o.status)
      ).length,
      completed: allOrders.filter((o) => o.status === 'delivered').length,
      cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
      totalSpent: allOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    };
  }, [allOrders]);

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
    if (diffHr < 24) return `منذ ${diffHr} ساعة`;
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
    return date.toLocaleDateString('en-EG');
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 p-4 pb-32 space-y-3" dir="rtl">
      {/* === Header === */}
      <div>
        <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">📋 الطلبات السابقة</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          تابع كل طلباتك وحالتها الحالية
        </p>
      </div>

      {/* === Stats Cards === */}
      {allOrders.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700 text-center">
            <p className="text-lg font-black text-slate-800 dark:text-white">{stats.total}</p>
            <p className="text-[10px] text-slate-500 font-bold">إجمالي الطلبات</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-3 border border-blue-100 dark:border-blue-800 text-center">
            <p className="text-lg font-black text-blue-700 dark:text-blue-300">{stats.active}</p>
            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">طلبات نشطة</p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-3 border border-emerald-100 dark:border-emerald-800 text-center">
            <p className="text-lg font-black text-emerald-700 dark:text-emerald-300">{stats.totalSpent}</p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">ج.م إجمالي</p>
          </div>
        </div>
      )}

      {/* === Filter Tabs === */}
      {allOrders.length > 0 && (
        <div className="flex gap-1.5 bg-white dark:bg-slate-800 rounded-xl p-1 border border-slate-100 dark:border-slate-700">
          {[
            { id: 'all' as const, label: 'الكل', count: stats.total },
            { id: 'active' as const, label: '🟡 نشطة', count: stats.active },
            { id: 'completed' as const, label: '✅ مكتملة', count: stats.completed + stats.cancelled },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`flex-1 py-2 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 ${
                filterStatus === tab.id
                  ? 'text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
              style={
                filterStatus === tab.id
                  ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                  : {}
              }
            >
              <span>{tab.label}</span>
              <span
                className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                  filterStatus === tab.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* === Empty State === */}
      {allOrders.length === 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-700">
          <ShoppingBag className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-sm font-black text-slate-700 dark:text-slate-200">
            لا توجد طلبات سابقة بعد
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            ابدأ بطلب أول وجبة من مطعم الوسام<br />
            وستظهر هنا مع كل تفاصيلها وحالتها
          </p>
        </div>
      )}

      {/* === Orders List === */}
      {filteredOrders.length === 0 && allOrders.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 text-center border border-slate-100 dark:border-slate-700">
          <p className="text-xs text-slate-500 dark:text-slate-400">لا توجد طلبات في هذا التصنيف</p>
        </div>
      )}

      {filteredOrders.map((order) => {
        // Safe fallback to 'pending' if status is unrecognized
        const status = statusConfig[order.status] || statusConfig.pending;
        const StatusIcon = status.icon;

        return (
          <div
            key={order.id}
            onClick={() => setSelectedOrder(order)}
            className={`bg-white dark:bg-slate-800 p-4 rounded-2xl border-2 shadow-sm cursor-pointer hover:shadow-md transition active:scale-98 ${
              status.isActive ? status.bg : 'border-slate-100 dark:border-slate-700'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                  <StatusIcon className={`w-5 h-5 ${status.color}`} />
                </div>
                <div>
                  {(() => {
                    const fmt = formatOrderIdDisplay(order.id);
                    return (
                      <>
                        <p className="text-base font-black text-slate-800 dark:text-white">
                          طلب <span style={{ color: '#7A1F2B' }}>{fmt.short}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mr-1">
                            • {fmt.date}
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          {formatDate(order.date)}
                        </p>
                      </>
                    );
                  })()}
                </div>
              </div>
              <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${status.bg} ${status.color} border`}>
                {status.shortLabel}
              </span>
            </div>

            {/* Active order: progress indicator */}
            {status.isActive && (
              <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-2 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-current rounded-full animate-pulse"></span>
                <p className={`text-[10px] ${status.color} font-bold flex-1`}>
                  {status.description}
                </p>
              </div>
            )}

            {/* Order Summary */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="text-[11px] text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" />
                {order.items.length} عنصر • {order.items.reduce((sum, i) => sum + i.quantity, 0)} قطعة
              </div>
              <span className="text-sm font-black" style={{ color: '#7A1F2B' }}>
                {order.total} ج.م
              </span>
            </div>

            {/* === EDIT ORDER Button (only for editable orders) === */}
            {canEditOrder(order.id) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingOrder(order);
                }}
                className="w-full text-white text-xs font-black py-2 rounded-lg active:scale-95 transition flex items-center justify-center gap-1.5 mb-1.5 shadow-md animate-pulse"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                <Edit3 className="w-4 h-4" />
                ✏️ تعديل الطلب (إضافة / حذف)
              </button>
            )}

            {/* Action Buttons */}
            <div className="flex gap-1.5 mt-1">
              {/* Reorder */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onReorder) onReorder(order.id);
                  else alert('سيتم إعادة الطلب قريباً');
                }}
                className="flex-1 text-white text-[10px] font-bold py-2 rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                <RotateCcw className="w-3 h-3" />
                إعادة الطلب
              </button>

              {/* WhatsApp Contact */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  contactAboutOrder(order.id);
                }}
                className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-bold rounded-lg active:scale-95 transition flex items-center gap-1"
                title="استفسار عبر واتساب"
              >
                <MessageCircle className="w-3 h-3" />
              </button>

              {/* Call */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  callRestaurant();
                }}
                className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-bold rounded-lg active:scale-95 transition flex items-center gap-1"
                title="اتصال مباشر"
              >
                <PhoneCall className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })}

      {/* === Order Detail Modal === */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          formatDate={formatDate}
          onReorder={() => {
            if (onReorder) onReorder(selectedOrder.id);
            setSelectedOrder(null);
          }}
        />
      )}

      {/* === Edit Order Modal === */}
      {editingOrder && (
        <EditOrderModal
          isOpen={true}
          orderId={editingOrder.id}
          currentItems={editingOrder.items.map((i) => ({
            name: i.name,
            quantity: i.quantity,
            price: i.price,
          }))}
          onClose={() => setEditingOrder(null)}
        />
      )}
    </div>
  );
};

// === Detail Modal ===
interface OrderDetailModalProps {
  order: CustomerOrderHistory;
  onClose: () => void;
  formatDate: (iso: string) => string;
  onReorder: () => void;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ order, onClose, formatDate, onReorder }) => {
  const status = statusConfig[order.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  const paymentLabels: { [key: string]: string } = {
    cash: 'كاش عند الاستلام',
    card: 'بطاقة بنكية',
    applepay: 'Apple Pay',
    vodafone: 'فودافون كاش',
    orange: 'أورانج كاش',
    etisalat: 'اتصالات كاش',
  };

  return (
    <div
      className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[150] flex items-end justify-center p-2"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-slideDown"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div
          className="text-white p-4 rounded-t-3xl sticky top-0 z-10"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] text-amber-200 font-bold">رقم الطلب</p>
              <h3 className="text-lg font-black">
                طلب {formatOrderIdDisplay(order.id).short}
                <span className="text-xs text-amber-200 font-bold mr-2">
                  {formatOrderIdDisplay(order.id).date}
                </span>
              </h3>
              <p className="text-[10px] text-amber-100 mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(order.date)}
              </p>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Status Card */}
          <div className={`${status.bg} rounded-2xl p-4 border-2 flex items-center gap-3`}>
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm">
              <StatusIcon className={`w-6 h-6 ${status.color}`} />
            </div>
            <div className="flex-1">
              <p className={`text-sm font-black ${status.color}`}>{status.label}</p>
              <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                {status.description}
              </p>
            </div>
            {status.isActive && (
              <span className="w-3 h-3 bg-current rounded-full animate-pulse"></span>
            )}
          </div>

          {/* Items */}
          <div>
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 mb-2">
              🛒 المنتجات ({order.items.length})
            </h4>
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 dark:bg-slate-700 rounded-xl p-3 flex justify-between"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-800 dark:text-white">{item.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.quantity} × {item.price} ج.م
                    </p>
                    {item.notes && (
                      <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1 italic">
                        📝 {item.notes}
                      </p>
                    )}
                  </div>
                  <p className="text-sm font-black text-slate-800 dark:text-white whitespace-nowrap">
                    {item.quantity * item.price} ج.م
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-amber-50 dark:bg-amber-900/30 rounded-2xl p-4 border border-amber-100 dark:border-amber-700">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-600 dark:text-slate-300">المبلغ الإجمالي</span>
              <span className="text-xl font-black" style={{ color: '#7A1F2B' }}>
                {order.total} ج.م
              </span>
            </div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400 space-y-1 border-t border-amber-200 dark:border-amber-700 pt-2">
              <div className="flex items-center gap-1.5">
                <CreditCard className="w-3 h-3" />
                <span>طريقة الدفع: <strong>{paymentLabels[order.paymentMethod] || order.paymentMethod}</strong></span>
              </div>
              <div className="flex items-start gap-1.5">
                <PackageCheck className="w-3 h-3 mt-0.5" />
                <span>العنوان: <strong>{order.deliveryAddress}</strong></span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onReorder}
              className="text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition flex flex-col items-center justify-center gap-1"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة الطلب</span>
            </button>
            <button
              onClick={() => contactAboutOrder(order.id)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition flex flex-col items-center justify-center gap-1"
            >
              <MessageCircle className="w-4 h-4" />
              <span>واتساب</span>
            </button>
            <button
              onClick={callRestaurant}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition flex flex-col items-center justify-center gap-1"
            >
              <PhoneCall className="w-4 h-4" />
              <span>اتصال</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
