import React from 'react';
import { Clock, ToggleLeft, ToggleRight, Power } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { getStoreStatus } from '../data/storeSettings';

export const AdminWorkingHours: React.FC = () => {
  const { storeSettings, toggleStoreManual, updateDaySchedule } = useAppData();
  const status = getStoreStatus(storeSettings);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-slate-800">مواعيد العمل والحالة</h2>
        <p className="text-sm text-slate-500 mt-1">إدارة ساعات تشغيل المطعم وحالته (مفتوح/مغلق)</p>
      </div>

      {/* Current Status Banner */}
      <div
        className={`rounded-2xl p-5 shadow-sm border-2 ${
          status.isOpen
            ? 'bg-emerald-50 border-emerald-300'
            : 'bg-red-50 border-red-300'
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${
                status.isOpen ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            >
              <Power className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className={`text-lg font-black ${status.isOpen ? 'text-emerald-800' : 'text-red-800'}`}>
                {status.isOpen ? '🟢 المطعم مفتوح الآن' : '🔴 المطعم مغلق حالياً'}
              </h3>
              <p className={`text-xs mt-1 font-bold ${status.isOpen ? 'text-emerald-700' : 'text-red-700'}`}>
                {status.message}
              </p>
            </div>
          </div>

          {/* Master Switch */}
          <button
            onClick={toggleStoreManual}
            className={`px-5 py-3 rounded-xl font-bold text-sm transition shadow-md active:scale-95 ${
              storeSettings.isManuallyOpen
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {storeSettings.isManuallyOpen ? '⛔ إغلاق المطعم فوراً' : '✅ فتح المطعم الآن'}
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-current/20 text-[10px] flex flex-wrap gap-3">
          <span className="font-bold">
            {storeSettings.isManuallyOpen
              ? '⚙️ الحالة الإدارية: تشغيل تلقائي حسب المواعيد المحددة'
              : '⚠️ الحالة الإدارية: إغلاق إجباري (تجاوز المواعيد المحددة)'}
          </span>
        </div>
      </div>

      {/* Schedule Editor */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-sm text-slate-800">جدول ساعات العمل الأسبوعي</h3>
            <p className="text-[11px] text-slate-500">حدد ساعات الفتح والإغلاق لكل يوم</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {storeSettings.workingHours.map((day) => {
            const today = new Date().getDay();
            const dayIndex = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(day.dayKey);
            const isToday = today === dayIndex;

            return (
              <div
                key={day.dayKey}
                className={`p-4 flex items-center justify-between gap-3 flex-wrap hover:bg-slate-50/50 transition ${
                  isToday ? 'bg-amber-50/30' : ''
                }`}
              >
                {/* Day Name with Today indicator */}
                <div className="flex items-center gap-3 flex-1 min-w-[120px]">
                  <button
                    onClick={() => updateDaySchedule(day.dayKey, { isOpen: !day.isOpen })}
                    className="shrink-0"
                  >
                    {day.isOpen ? (
                      <ToggleRight className="w-9 h-9 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-slate-300" />
                    )}
                  </button>
                  <div>
                    <p className="text-sm font-black text-slate-800">{day.day}</p>
                    {isToday && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                        اليوم
                      </span>
                    )}
                  </div>
                </div>

                {/* Time Inputs */}
                {day.isOpen ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[10px] font-bold text-slate-600">من</label>
                      <input
                        type="time"
                        value={day.openTime}
                        onChange={(e) =>
                          updateDaySchedule(day.dayKey, { openTime: e.target.value })
                        }
                        className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 bg-slate-50"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="text-[10px] font-bold text-slate-600">إلى</label>
                      <input
                        type="time"
                        value={day.closeTime}
                        onChange={(e) =>
                          updateDaySchedule(day.dayKey, { closeTime: e.target.value })
                        }
                        className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 bg-slate-50"
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                    🚫 مغلق طوال اليوم
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900">
        💡 <strong>ملاحظة:</strong> إذا انتهت ساعات العمل بعد منتصف الليل (مثل 2:50 ص)، فإن النظام سيتعرف عليها تلقائياً كاستمرار لليوم السابق. يمكنك إغلاق المطعم فوراً بضغطة زر إذا حصلت ظروف طارئة (مثل انقطاع الكهرباء).
      </div>
    </div>
  );
};
