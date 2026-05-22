import React from 'react';
import { StoreStatus } from '../data/storeSettings';

interface StoreClosedModalProps {
  status: StoreStatus;
  onClose: () => void;
  onScheduleForLater?: () => void;
}

export const StoreClosedModal: React.FC<StoreClosedModalProps> = ({
  status,
  onClose,
  onScheduleForLater,
}) => {
  // Format the times in the message
  const openTime = status.todaySchedule?.openTime || '11:00';
  const closeTime = status.todaySchedule?.closeTime || '02:50';

  // Convert to 12-hour format with AM/PM
  const formatTo12h = (time24: string): string => {
    const [h, m] = time24.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  return (
    <div
      className="absolute inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Bars (like KFC red bars) */}
        <div className="flex justify-center gap-1.5 pt-6 pb-3">
          <span className="w-2 h-7 rounded-sm" style={{ background: '#c92e2e' }}></span>
          <span className="w-2 h-7 rounded-sm" style={{ background: '#c92e2e' }}></span>
          <span className="w-2 h-7 rounded-sm" style={{ background: '#c92e2e' }}></span>
        </div>

        {/* Title */}
        <div className="px-6 pb-3 text-center">
          <h2
            className="text-2xl font-black border-b-2 inline-block pb-1"
            style={{ color: '#c92e2e', borderColor: '#c92e2e' }}
          >
            خارج ساعات العمل
          </h2>
        </div>

        {/* Body Message */}
        <div className="px-6 pb-6 pt-3 text-center">
          <p className="text-base text-slate-800 leading-loose font-medium">
            المطعم الذي يخدم منطقتك مفتوح من{' '}
            <span className="font-black text-slate-900 inline-block" dir="ltr">
              {formatTo12h(openTime)}
            </span>{' '}
            إلى{' '}
            <span className="font-black text-slate-900 inline-block" dir="ltr">
              {formatTo12h(closeTime)}
            </span>
            . لا تتردد في وضع الطلب للمستقبل.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="px-5 pb-5 flex items-center gap-3">
          {/* Schedule for Later Button (Red - Primary) */}
          {onScheduleForLater && (
            <button
              onClick={() => {
                onScheduleForLater();
                onClose();
              }}
              className="flex-1 py-3.5 rounded-xl font-black text-sm shadow-lg active:scale-95 transition text-white"
              style={{
                background: '#c92e2e',
                boxShadow: '0 6px 16px -4px rgba(201, 46, 46, 0.4)',
              }}
            >
              طلب للمستقبل
            </button>
          )}

          {/* OK Button (Blue text only) */}
          <button
            onClick={onClose}
            className="px-6 py-3.5 font-black text-base transition active:scale-95"
            style={{ color: '#2563eb' }}
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
};
