import React, { useState } from 'react';
import { Home, Briefcase, Building2, MoreHorizontal, X, Search } from 'lucide-react';
import { deliveryZones } from '../data/deliveryZones';

export interface AddressData {
  area: string;
  buildingName: string;
  apartmentNumber: string;
  howToReach: string;
  locationType: 'home' | 'office' | 'hotel' | 'other';
}

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: AddressData) => void;
  initialArea?: string;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialArea = 'الطيران',
}) => {
  const [area, setArea] = useState(initialArea);
  const [buildingName, setBuildingName] = useState('');
  const [apartmentNumber, setApartmentNumber] = useState('');
  const [howToReach, setHowToReach] = useState('');
  const [locationType, setLocationType] = useState<AddressData['locationType']>('home');
  const [showAreaSearch, setShowAreaSearch] = useState(false);
  const [areaSearchQuery, setAreaSearchQuery] = useState('');

  // List of available areas with their delivery fees (from central data source)
  const availableAreas = deliveryZones.filter((z) => z.isAvailable);

  const filteredAreas = areaSearchQuery
    ? availableAreas.filter((a) => a.area.includes(areaSearchQuery.trim()))
    : availableAreas;

  const locationTypes = [
    { id: 'home' as const, label: 'المنزل', icon: Home },
    { id: 'office' as const, label: 'المكتب', icon: Briefcase },
    { id: 'hotel' as const, label: 'الفندق', icon: Building2 },
    { id: 'other' as const, label: 'آخر', icon: MoreHorizontal },
  ];

  if (!isOpen) return null;

  const handleSave = () => {
    if (!area.trim()) {
      alert('يرجى تحديد المنطقة');
      return;
    }
    onSave({ area, buildingName, apartmentNumber, howToReach, locationType });
    onClose();
  };

  return (
    <div
      className="absolute inset-0 z-[120] flex flex-col"
      dir="rtl"
      onClick={onClose}
    >
      {/* === Map background (with darkening overlay) === */}
      <div className="flex-1 relative">
        {/* Simulated map image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'url("https://maps.googleapis.com/maps/api/staticmap?center=30.0444,31.2357&zoom=15&size=412x800&maptype=roadmap")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            background:
              'linear-gradient(180deg, #e8e8e8 0%, #d4e4d4 50%, #c8d8e0 100%)',
          }}
        >
          {/* Map decorations (streets, pins) */}
          <div className="absolute inset-0 opacity-40" style={{
            backgroundImage: `
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(0,0,0,0.05) 35px, rgba(0,0,0,0.05) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 50px, rgba(0,0,0,0.04) 50px, rgba(0,0,0,0.04) 100px)
            `,
          }}></div>

          {/* Floating location pin */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-2xl animate-bounce"
                style={{ background: 'linear-gradient(135deg, #c92e2e, #8b1818)' }}
              >
                📍
              </div>
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full -z-10 animate-ping opacity-30"
                style={{ background: '#c92e2e' }}
              ></div>
            </div>
          </div>

          {/* Mock location labels */}
          <div className="absolute top-1/4 right-1/4 text-xs font-bold text-slate-700 bg-white/90 px-2 py-1 rounded-lg shadow">
            🛍️ مركز تجاري
          </div>
          <div className="absolute top-1/2 left-1/4 text-xs font-bold text-slate-700 bg-white/90 px-2 py-1 rounded-lg shadow">
            🍽️ مطعم
          </div>
        </div>

        {/* Search bar overlay (top) */}
        <div
          className="absolute top-3 left-3 right-3 bg-white rounded-2xl shadow-lg p-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setShowAreaSearch(true)}
            className="w-full flex items-center gap-2 text-right"
          >
            <Search className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-bold text-slate-700">البحث عن الموقع</span>
          </button>
        </div>

        {/* Close X button */}
        <button
          onClick={onClose}
          className="absolute top-3 left-3 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center z-10"
          onClickCapture={(e) => e.stopPropagation()}
        >
          <X className="w-5 h-5 text-slate-700" />
        </button>
      </div>

      {/* === Bottom Sheet === */}
      <div
        className="bg-white rounded-t-3xl shadow-2xl p-5 space-y-4 max-h-[75%] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: '0 -10px 40px -10px rgba(0,0,0,0.2)' }}
      >
        {/* Handle bar */}
        <div className="flex justify-center -mt-2 mb-2">
          <div className="w-12 h-1 bg-slate-300 rounded-full"></div>
        </div>

        {/* Title */}
        <div className="text-right">
          <p className="text-xs text-slate-500 font-bold mb-1">أكمل عنوانك</p>

          {/* Area name + change button */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setShowAreaSearch(true)}
              className="text-xs font-bold border-2 px-3 py-1 rounded-xl transition"
              style={{ borderColor: '#c92e2e', color: '#c92e2e' }}
            >
              تغيير
            </button>
            <h2 className="text-2xl font-black text-slate-800">{area}</h2>
          </div>
        </div>

        {/* Building Name + Apartment Number */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <input
              type="text"
              value={buildingName}
              onChange={(e) => setBuildingName(e.target.value)}
              placeholder="رقم/ اسم المبنى"
              className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-[#c92e2e]/30 focus:bg-white text-right"
            />
            <p className="text-[10px] text-slate-400 mt-1 text-right">مثال: مبنى 23</p>
          </div>
          <div>
            <input
              type="text"
              value={apartmentNumber}
              onChange={(e) => setApartmentNumber(e.target.value)}
              placeholder="رقم الشقة"
              className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-[#c92e2e]/30 focus:bg-white text-right"
            />
            <p className="text-[10px] text-slate-400 mt-1 text-right">مثال: شقة 12</p>
          </div>
        </div>

        {/* How to reach */}
        <div>
          <textarea
            value={howToReach}
            onChange={(e) => setHowToReach(e.target.value)}
            placeholder="كيفية الوصول (علامة مميزة, رقم البلوك, إلخ)"
            rows={2}
            className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-[#c92e2e]/30 focus:bg-white text-right resize-none"
          />
          <p className="text-[10px] text-slate-400 mt-1 text-right">على سبيل المثال أقرب معلم</p>
        </div>

        {/* Location type selector */}
        <div>
          <p className="text-xs font-bold text-slate-700 mb-2 text-right">حدد الموقع :</p>
          <div className="flex gap-2 flex-row-reverse">
            {locationTypes.map((type) => {
              const isActive = locationType === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => setLocationType(type.id)}
                  className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-black transition active:scale-95 ${
                    isActive ? 'text-white shadow-md' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                  style={
                    isActive
                      ? { background: 'linear-gradient(135deg, #c92e2e, #8b1818)' }
                      : {}
                  }
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Continue Button */}
        <button
          onClick={handleSave}
          className="w-full py-3.5 rounded-2xl text-base font-black bg-slate-50 hover:bg-slate-100 transition active:scale-98"
          style={{ color: '#c92e2e' }}
        >
          استمر
        </button>
      </div>

      {/* === Area Search Modal (slides in when searching) === */}
      {showAreaSearch && (
        <div
          className="absolute inset-0 z-[10] bg-white flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <button onClick={() => setShowAreaSearch(false)} className="p-2 -m-2">
              <X className="w-5 h-5 text-slate-700" />
            </button>
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={areaSearchQuery}
                onChange={(e) => setAreaSearchQuery(e.target.value)}
                placeholder="ابحث عن منطقتك..."
                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#c92e2e]/30"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {filteredAreas.map((zone) => (
              <button
                key={zone.area}
                onClick={() => {
                  setArea(zone.area);
                  setShowAreaSearch(false);
                  setAreaSearchQuery('');
                }}
                className="w-full px-3 py-3 hover:bg-slate-50 active:bg-slate-100 rounded-xl flex items-center gap-3 transition text-right border border-slate-100"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm shrink-0"
                  style={{ background: 'linear-gradient(135deg, #c92e2e, #8b1818)' }}
                >
                  📍
                </div>
                <div className="flex-1 text-right">
                  <p className="text-sm font-bold text-slate-800">{zone.area}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">⏱️ ~{zone.estimatedMinutes} دقيقة</p>
                </div>
                <div className="text-left flex flex-col items-end gap-1">
                  <span
                    className="text-xs font-black px-2 py-1 rounded-lg"
                    style={{ background: '#fef3c7', color: '#92400e' }}
                  >
                    {zone.fee} ج.م
                  </span>
                  {area === zone.area && (
                    <span className="text-[9px] font-bold" style={{ color: '#c92e2e' }}>
                      ✓ محدد
                    </span>
                  )}
                </div>
              </button>
            ))}
            {filteredAreas.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs">
                لم يتم العثور على منطقة بهذا الاسم
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
