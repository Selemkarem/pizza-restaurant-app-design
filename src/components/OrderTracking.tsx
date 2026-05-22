import React, { useState } from 'react';
import { ChefHat, Truck, CheckCircle2, PhoneCall, Clock, MapPin, Sparkles, Edit3 } from 'lucide-react';
import { Order } from '../types';
import { toArabicNumerals, formatArabicNumber } from '../utils/arabicNumerals';
import { formatOrderIdDisplay } from '../utils/orderNumbering';
import { useAppData } from '../context/AppDataContext';
import { EditOrderModal } from './EditOrderModal';

interface OrderTrackingProps {
  order: Order;
  onNewOrder: () => void;
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({ order, onNewOrder }) => {
  const { adminOrders, canEditOrder } = useAppData();
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Get the latest version of the order from admin orders (for live items list)
  const liveOrder = adminOrders.find((o) => o.id === order.id);
  const currentItems = liveOrder?.items || [];

  const steps = [
    { label: 'تم استقبال الطلب وتأكيده', desc: 'نقوم الآن بتجهيز المكونات الطازجة', icon: CheckCircle2 },
    { label: 'البيتزا في الفرن الحجري', desc: 'تُخبز ببطء للحصول على أطراف مقرمشة', icon: ChefHat },
    { label: 'جاري التغليف والتسليم للمندوب', desc: 'نحفظ حرارتها في علبة حرارية خاصة', icon: Clock },
    { label: 'مندوب التوصيل في الطريق إليك', desc: 'الكابتن خالد العتيبي يقود بأمان وسرعة', icon: Truck },
    { label: 'وصلت البيتزا! بالهناء والعافية', desc: 'شكراً لاختيارك مطعم الوسام', icon: Sparkles },
  ];

  // === Determine current step from LIVE order status (controlled by admin) ===
  const currentStep =
    order.status === 'pending' ? 0 :
    order.status === 'preparing' ? 1 :
    order.status === 'baking' ? 2 :
    order.status === 'delivering' ? 3 :
    order.status === 'delivered' ? 4 :
    0;

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 p-4 space-y-5 pb-20" dir="rtl">
      {/* Dynamic Animated Map/Banner */}
      <div
        className="text-white rounded-3xl p-5 shadow-lg relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)' }}
      >
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-y-4">
          <Truck className="w-48 h-48" />
        </div>

        <img
          src="/logo-elwesam.png"
          alt="الوسام"
          className="absolute top-3 left-3 w-12 h-12 rounded-xl opacity-90 ring-1 ring-amber-300"
        />

        <div className="relative z-10 space-y-2">
          <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-bold">حالة الطلب المباشرة</span>
          <h4 className="text-lg font-black">
            {currentStep < steps.length - 1 ? 'جاري تحضير طلبك اللذيذ 🍕' : 'وصل طلبك الساخن! 🎉'}
          </h4>
          <p className="text-sm text-amber-100 font-bold">
            رقم الطلب: <span className="text-white font-black text-base">{formatOrderIdDisplay(order.id).short}</span>
            <span className="text-[10px] mr-1">({formatOrderIdDisplay(order.id).date})</span>
          </p>
          <div className="flex items-center gap-2 pt-2 text-xs">
            <Clock className="w-4 h-4 text-yellow-300" />
            <span className="font-bold">الوقت المتوقع للوصول: {toArabicNumerals(Math.max(5, 25 - currentStep * 5))} دقيقة</span>
          </div>
        </div>
      </div>

      {/* Info: Live status update notice */}
      {currentStep < steps.length - 1 && (
        <div className="w-full bg-blue-50 text-blue-900 border border-blue-200 text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
          <span>🔄 يتم تحديث حالة طلبك تلقائياً من إدارة المطعم</span>
        </div>
      )}

      {/* === EDIT ORDER BUTTON (only shown if order is still editable) === */}
      {canEditOrder(order.id) ? (
        <button
          onClick={() => setEditModalOpen(true)}
          className="w-full text-white font-black py-3 rounded-xl shadow-lg active:scale-98 transition flex items-center justify-center gap-2 text-sm relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            boxShadow: '0 8px 20px -4px rgba(245, 158, 11, 0.4)',
          }}
        >
          <Edit3 className="w-5 h-5" />
          <span>✏️ تعديل الطلب (إضافة / حذف منتجات)</span>
        </button>
      ) : (
        currentStep > 1 && currentStep < steps.length - 1 && (
          <div className="w-full bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-amber-900 dark:text-amber-300 text-[11px] font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5">
            <span>⛔ لا يمكن التعديل - الطلب دخل الفرن بالفعل</span>
          </div>
        )
      )}

      {/* Edit Order Modal */}
      <EditOrderModal
        isOpen={editModalOpen}
        orderId={order.id}
        currentItems={currentItems}
        onClose={() => setEditModalOpen(false)}
        onSaved={() => {
          // Modal will auto-close after success message
        }}
      />

      {/* Progress Timeline */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-6">
        <h5 className="text-xs font-bold text-gray-800 border-b border-gray-50 pb-2">مراحل الطلب</h5>
        <div className="relative border-r-2 border-gray-100 mr-3.5 space-y-6">
          {steps.map((step, idx) => {
            const StepIcon = step.icon;
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div key={idx} className="relative pr-8">
                {/* Status Dot/Icon */}
                <div
                  className={`absolute -right-[15px] top-0 w-7 h-7 rounded-full flex items-center justify-center border-2 transition ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : isCurrent
                      ? 'bg-orange-600 border-orange-600 text-white animate-pulse'
                      : 'bg-white border-gray-200 text-gray-400'
                  }`}
                >
                  <StepIcon className="w-3.5 h-3.5" />
                </div>

                <div className="space-y-0.5">
                  <h6
                    className={`text-xs font-bold ${
                      isCompleted ? 'text-emerald-600' : isCurrent ? 'text-orange-600' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </h6>
                  <p className="text-[10px] text-gray-400 leading-normal">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver Info card (shown when baking or delivering) */}
      {currentStep >= 2 && (
        <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="https://images.pexels.com/photos/9978408/pexels-photo-9978408.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=120&w=120"
                alt="Driver"
                className="w-12 h-12 object-cover rounded-full border-2 border-orange-500"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <p className="text-[9px] text-gray-400 font-bold">مندوب التوصيل الخاص بك</p>
              <h6 className="text-xs font-bold text-gray-800">خالد العتيبي</h6>
              <span className="text-[9px] bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded font-bold">
                دراجة نارية - كابتن متميز
              </span>
            </div>
          </div>

          <a
            href="tel:+966591234567"
            className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center hover:bg-orange-200 active:scale-95 transition"
          >
            <PhoneCall className="w-4 h-4" />
          </a>
        </div>
      )}

      {/* Order Summary details */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-3">
        <h5 className="text-xs font-bold text-gray-800 border-b border-gray-50 pb-2">تفاصيل التسليم</h5>
        <div className="flex gap-2 text-xs">
          <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-gray-700">العنوان المحدد:</p>
            <p className="text-gray-500 text-[11px] leading-relaxed mt-0.5">{order.deliveryAddress}</p>
          </div>
        </div>

        <div className="border-t border-gray-50 pt-2 flex justify-between items-center text-xs">
          <span className="text-gray-500">طريقة الدفع:</span>
          <span className="font-bold text-gray-700">
            {order.paymentMethod === 'cash'
              ? 'الدفع عند الاستلام'
              : order.paymentMethod === 'card'
              ? 'مدى / فيزا'
              : order.paymentMethod === 'applepay'
              ? 'Apple Pay'
              : order.paymentMethod === 'vodafone'
              ? 'محفظة فودافون كاش 🔴'
              : order.paymentMethod === 'orange'
              ? 'محفظة أورانج كاش 🟠'
              : 'محفظة اتصالات كاش 🟢'}
          </span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-500">المبلغ الإجمالي المدفوع:</span>
          <span className="font-black" style={{ color: '#7A1F2B' }}>{formatArabicNumber(order.total)} ج.م</span>
        </div>
      </div>

      {/* Back to Home CTA */}
      <button
        onClick={onNewOrder}
        className="w-full bg-gray-800 text-white font-bold py-3 rounded-xl hover:bg-black active:scale-98 transition text-xs"
      >
        العودة للرئيسية لطلب جديد
      </button>
    </div>
  );
};
