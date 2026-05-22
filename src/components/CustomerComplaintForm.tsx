import React, { useState } from 'react';
import {
  MessageSquareWarning,
  Clock,
  AlertTriangle,
  ChefHat,
  Bike,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { User } from '../types';
import { notifyNewComplaint, Complaint, SharedStateManager } from '../sync/crossAppSync';
import { playOrderSuccessSound, playErrorSound } from '../utils/uiEffects';

interface CustomerComplaintFormProps {
  user: User;
  onClose: () => void;
}

const complaintTypes = [
  { id: 'late' as const, label: '⏰ تأخير الطلب', icon: Clock, color: 'from-amber-500 to-amber-600' },
  { id: 'wrong-order' as const, label: '❌ طلب خاطئ', icon: AlertTriangle, color: 'from-orange-500 to-orange-600' },
  { id: 'food-quality' as const, label: '🍕 جودة الأكل', icon: ChefHat, color: 'from-red-500 to-red-600' },
  { id: 'driver' as const, label: '🛵 مشكلة مع المندوب', icon: Bike, color: 'from-purple-500 to-purple-600' },
  { id: 'other' as const, label: '💬 أخرى', icon: MessageSquareWarning, color: 'from-slate-500 to-slate-600' },
];

export const CustomerComplaintForm: React.FC<CustomerComplaintFormProps> = ({ user, onClose }) => {
  const [type, setType] = useState<Complaint['type'] | null>(null);
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');

    if (!type) {
      setError('من فضلك اختر نوع الشكوى');
      playErrorSound();
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError('من فضلك اكتب شكواك بالتفصيل (10 أحرف على الأقل)');
      playErrorSound();
      return;
    }

    const complaint: Complaint = {
      id: `CMP-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      customerName: user.name,
      customerPhone: user.phone,
      orderId: orderId.trim() || undefined,
      type,
      message: message.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    // Send to admin app via sync
    notifyNewComplaint(complaint);
    playOrderSuccessSound();
    setSubmitted(true);

    // Auto-close after 2.5 seconds
    setTimeout(() => onClose(), 2500);
  };

  if (submitted) {
    return (
      <div
        className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        dir="rtl"
      >
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl animate-successPulse">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white">تم إرسال شكواك! ✅</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            استلم المدير شكواك وهيتم الرد عليك خلال 24 ساعة كحد أقصى. شكراً لإبلاغنا 🙏
          </p>
          <div className="mt-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-2">
            <p className="text-[10px] text-emerald-800 dark:text-emerald-300 font-bold">
              💡 يمكنك متابعة الرد من قائمة "شكاويي السابقة"
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-4 sticky top-0 z-10 shrink-0"
          style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <MessageSquareWarning className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black">تقديم شكوى</h3>
                <p className="text-[10px] text-amber-200">سيتم استلامها من إدارة المطعم فوراً</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Customer info */}
          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-2.5 text-[11px]">
            <p className="text-slate-600 dark:text-slate-300">
              📝 الشكوى ستُرفع باسم: <strong className="text-slate-800 dark:text-white">{user.name}</strong>
            </p>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
              📞 {user.phone}
            </p>
          </div>

          {/* Type Selection */}
          <div>
            <p className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-2">
              📋 نوع الشكوى *
            </p>
            <div className="space-y-1.5">
              {complaintTypes.map((t) => {
                const Icon = t.icon;
                const isSelected = type === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setType(t.id)}
                    className={`w-full p-2.5 rounded-xl border-2 transition flex items-center gap-2 active:scale-98 ${
                      isSelected
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/30 shadow-md'
                        : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg bg-gradient-to-br ${t.color} flex items-center justify-center text-white shrink-0`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-black text-slate-800 dark:text-white flex-1 text-right">
                      {t.label}
                    </span>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-red-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Order ID (optional) */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              📦 رقم الطلب (اختياري)
            </label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="مثال: WS-1048"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-red-500/30 text-slate-800 dark:text-white"
            />
          </div>

          {/* Message */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              💬 تفاصيل الشكوى *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب شكواك بالتفصيل علشان نقدر نساعدك بسرعة..."
              rows={5}
              maxLength={500}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-red-500/30 text-slate-800 dark:text-white resize-none leading-relaxed"
            />
            <p className="text-[9px] text-slate-400 text-left mt-1">{message.length} / 500 حرف</p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-2.5 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <p className="text-[11px] text-red-700 dark:text-red-300 font-bold">{error}</p>
            </div>
          )}

          {/* Info */}
          <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 rounded-lg p-2.5">
            <p className="text-[10px] text-amber-900 dark:text-amber-300 leading-relaxed">
              ⏰ <strong>وقت الرد المتوقع:</strong> خلال ساعة كحد أقصى
              <br />
              📞 يمكنك أيضاً <strong>الاتصال بنا مباشرة</strong> أو <strong>إرسال رسالة على واتساب</strong> للرد الفوري
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)' }}
          >
            <Send className="w-3.5 h-3.5" />
            إرسال الشكوى
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Get count of complaints for a specific user
 */
export function getUserComplaintsCount(phone: string): number {
  const complaints = SharedStateManager.load<Complaint[]>('complaints', []);
  return complaints.filter((c) => c.customerPhone === phone).length;
}
