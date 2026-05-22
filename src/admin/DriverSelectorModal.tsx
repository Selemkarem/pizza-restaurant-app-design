import React, { useState } from 'react';
import { X, Phone, Star, Bike, CheckCircle2 } from 'lucide-react';
import { initialDrivers, vehicleIcons } from '../data/drivers';

interface DriverSelectorModalProps {
  isOpen: boolean;
  orderArea?: string; // To recommend driver from same area
  onClose: () => void;
  onSelectDriver: (driverName: string, driverPhone: string) => void;
}

export const DriverSelectorModal: React.FC<DriverSelectorModalProps> = ({
  isOpen,
  orderArea,
  onClose,
  onSelectDriver,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!isOpen) return null;

  // Sort: available first, then by area match, then by deliveries
  const sortedDrivers = [...initialDrivers].sort((a, b) => {
    if (a.isAvailable !== b.isAvailable) return a.isAvailable ? -1 : 1;
    if (orderArea) {
      const aMatch = orderArea.includes(a.zone);
      const bMatch = orderArea.includes(b.zone);
      if (aMatch !== bMatch) return aMatch ? -1 : 1;
    }
    return a.todayDeliveries - b.todayDeliveries;
  });

  const handleConfirm = () => {
    if (selectedId) {
      const driver = initialDrivers.find((d) => d.id === selectedId);
      if (driver) {
        onSelectDriver(driver.name, driver.phone);
        setSelectedId(null);
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-4 flex items-center justify-between shrink-0"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base">اختر مندوب التوصيل</h3>
              <p className="text-[10px] text-amber-200">
                {orderArea ? `موصى به للمنطقة: ${orderArea.split('،')[1] || orderArea}` : 'جميع الكباتن المتاحين'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drivers List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {sortedDrivers.map((driver) => {
            const isMatchingZone = orderArea?.includes(driver.zone);
            const isSelected = selectedId === driver.id;

            return (
              <button
                key={driver.id}
                onClick={() => driver.isAvailable && setSelectedId(driver.id)}
                disabled={!driver.isAvailable}
                className={`w-full p-3 rounded-2xl border-2 transition text-right ${
                  !driver.isAvailable
                    ? 'bg-slate-50 dark:bg-slate-700/40 border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                    : isSelected
                    ? 'border-[#7A1F2B] bg-[#7A1F2B]/5 ring-2 ring-[#7A1F2B]/20'
                    : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Vehicle Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-2xl ${
                      driver.isAvailable
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30'
                        : 'bg-slate-100 dark:bg-slate-600'
                    }`}
                  >
                    {vehicleIcons[driver.vehicleType]}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name + Selected check */}
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-black text-slate-800 dark:text-white truncate">
                        {driver.name}
                      </p>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#7A1F2B] shrink-0" />
                      )}
                      {isMatchingZone && driver.isAvailable && (
                        <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-1.5 py-0.5 rounded">
                          ⭐ موصى به
                        </span>
                      )}
                    </div>

                    {/* Phone */}
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
                      {driver.phone}
                    </p>

                    {/* Stats Row */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold px-1.5 py-0.5 rounded">
                        📍 {driver.zone}
                      </span>
                      <span className="text-[10px] bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        {driver.rating}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                        🛵 {driver.todayDeliveries} توصيل اليوم
                      </span>
                    </div>
                  </div>

                  {/* Status indicator */}
                  {!driver.isAvailable && (
                    <span className="text-[9px] bg-red-100 text-red-700 font-black px-2 py-1 rounded-full shrink-0">
                      مشغول
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-700 flex gap-2 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-200 transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedId}
            className="flex-1 py-3 rounded-xl text-white font-black text-sm shadow-md active:scale-95 transition flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Phone className="w-4 h-4" />
            تأكيد وإرسال للتوصيل
          </button>
        </div>
      </div>
    </div>
  );
};
