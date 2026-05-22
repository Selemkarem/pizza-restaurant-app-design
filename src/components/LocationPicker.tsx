import React, { useState } from 'react';
import { MapPin, Loader2, CheckCircle, AlertCircle, Navigation } from 'lucide-react';

interface LocationPickerProps {
  onLocationSelected: (address: string, coords?: { lat: number; lng: number }) => void;
  initialAddress?: string;
  compact?: boolean;
}

interface LocationState {
  status: 'idle' | 'loading' | 'success' | 'error' | 'denied';
  address: string;
  coords?: { lat: number; lng: number };
  error?: string;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelected,
  initialAddress = '',
  compact = false,
}) => {
  const [location, setLocation] = useState<LocationState>({
    status: 'idle',
    address: initialAddress,
  });
  const [manualAddress, setManualAddress] = useState(initialAddress);

  // Reverse-geocode coordinates to a friendly address (simulated)
  // In production, use Google Maps, Mapbox or similar API
  const reverseGeocode = (lat: number, lng: number): string => {
    // Simulated address based on coords (just for demo)
    const districts = ['المعادي', 'المهندسين', 'مدينة نصر', 'الزمالك', '6 أكتوبر', 'مصر الجديدة', 'الشيخ زايد'];
    const streets = ['شارع 9', 'شارع التحرير', 'شارع جامعة الدول', 'شارع مكرم عبيد', 'شارع الميرغني'];

    // Pseudo-random based on coords
    const districtIdx = Math.abs(Math.floor(lat * 1000)) % districts.length;
    const streetIdx = Math.abs(Math.floor(lng * 1000)) % streets.length;
    const buildingNum = (Math.abs(Math.floor((lat + lng) * 100)) % 200) + 1;

    return `القاهرة، حي ${districts[districtIdx]}، ${streets[streetIdx]}، عمارة ${buildingNum}`;
  };

  const handleDetectLocation = () => {
    setLocation((prev) => ({ ...prev, status: 'loading', error: undefined }));

    if (!navigator.geolocation) {
      setLocation({
        status: 'error',
        address: '',
        error: 'متصفحك لا يدعم تحديد الموقع. يرجى إدخال العنوان يدوياً.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const detectedAddress = reverseGeocode(latitude, longitude);
        setLocation({
          status: 'success',
          address: detectedAddress,
          coords: { lat: latitude, lng: longitude },
        });
        setManualAddress(detectedAddress);
        onLocationSelected(detectedAddress, { lat: latitude, lng: longitude });
      },
      (error) => {
        let errorMsg = 'حدث خطأ في تحديد الموقع.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'تم رفض إذن الوصول للموقع. يرجى السماح بذلك من إعدادات المتصفح.';
          setLocation({ status: 'denied', address: '', error: errorMsg });
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = 'الموقع غير متاح حالياً. يرجى إدخال العنوان يدوياً.';
          setLocation({ status: 'error', address: '', error: errorMsg });
        } else if (error.code === error.TIMEOUT) {
          errorMsg = 'انتهت مهلة تحديد الموقع. حاول مرة أخرى.';
          setLocation({ status: 'error', address: '', error: errorMsg });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const handleManualSubmit = () => {
    if (manualAddress.trim()) {
      setLocation({ status: 'success', address: manualAddress.trim() });
      onLocationSelected(manualAddress.trim());
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleDetectLocation}
        disabled={location.status === 'loading'}
        className="flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-orange-300 text-orange-700 bg-orange-50 hover:bg-orange-100 transition active:scale-95"
      >
        {location.status === 'loading' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Navigation className="w-3.5 h-3.5" />
        )}
        {location.status === 'loading' ? 'جاري التحديد...' : 'تحديد موقعي تلقائياً'}
      </button>
    );
  }

  return (
    <div className="space-y-3" dir="rtl">
      {/* Detect Location Button (Main CTA) */}
      <button
        type="button"
        onClick={handleDetectLocation}
        disabled={location.status === 'loading'}
        className="w-full text-white font-bold py-3 px-4 rounded-xl shadow-md hover:opacity-90 active:scale-98 transition flex items-center justify-center gap-2 text-sm"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B, #5c1620)',
          opacity: location.status === 'loading' ? 0.6 : 1,
        }}
      >
        {location.status === 'loading' ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            جاري تحديد موقعك...
          </>
        ) : (
          <>
            <Navigation className="w-5 h-5" />
            تحديد موقعي تلقائياً من GPS
          </>
        )}
      </button>

      {/* Success state */}
      {location.status === 'success' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-emerald-700 font-bold mb-0.5">تم تحديد موقعك بنجاح</p>
            <p className="text-xs text-emerald-900 font-medium leading-relaxed">{location.address}</p>
            {location.coords && (
              <p className="text-[9px] text-emerald-600 mt-1">
                📍 الإحداثيات: {location.coords.lat.toFixed(4)}, {location.coords.lng.toFixed(4)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Error/Denied state */}
      {(location.status === 'error' || location.status === 'denied') && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900 font-medium leading-relaxed">{location.error}</p>
        </div>
      )}

      {/* Divider OR */}
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200"></div>
        <span className="flex-shrink mx-3 text-[10px] text-slate-500 font-bold">أو أدخل العنوان يدوياً</span>
        <div className="flex-grow border-t border-slate-200"></div>
      </div>

      {/* Manual address input */}
      <div className="space-y-2">
        <div className="relative">
          <MapPin className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
          <textarea
            value={manualAddress}
            onChange={(e) => setManualAddress(e.target.value)}
            placeholder="مثال: القاهرة، المعادي، شارع 9، عمارة 25، الدور الثالث"
            rows={2}
            className="w-full pr-10 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white transition resize-none leading-relaxed"
          />
        </div>
        <button
          type="button"
          onClick={handleManualSubmit}
          disabled={!manualAddress.trim()}
          className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          استخدام هذا العنوان
        </button>
      </div>
    </div>
  );
};
