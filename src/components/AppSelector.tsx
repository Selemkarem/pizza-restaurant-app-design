import React from 'react';
import { ShoppingBag, Settings } from 'lucide-react';

interface AppSelectorProps {
  onSelect: (type: 'customer' | 'manager') => void;
}

/**
 * First-time app selector - lets user choose between Customer App and Manager App
 * Choice is saved to localStorage so subsequent visits go directly to the chosen app
 */
export const AppSelector: React.FC<AppSelectorProps> = ({ onSelect }) => {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #7A1F2B 0%, #4a1018 50%, #2d0a10 100%)',
      }}
      dir="rtl"
    >
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>

      {/* Logo Header */}
      <div className="text-center mb-8 relative z-10">
        <img
          src="/logo-elwesam.png"
          alt="مطعم الوسام"
          className="w-24 h-24 mx-auto rounded-3xl shadow-2xl ring-4 ring-amber-300 mb-4"
        />
        <h1 className="text-3xl font-black text-white" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
          مطعم الوسام
        </h1>
        <p className="text-amber-200 text-sm font-bold mt-1">إدارة الحاج / عزت • تأسس 2012</p>
      </div>

      {/* Selector cards */}
      <div className="w-full max-w-md space-y-3 relative z-10">
        <p className="text-amber-100 text-center text-sm font-bold mb-2">اختر نوع التطبيق:</p>

        {/* === Customer App Card === */}
        <button
          onClick={() => onSelect('customer')}
          className="w-full bg-white rounded-3xl p-5 shadow-2xl active:scale-98 transition hover:shadow-amber-200 group"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
            >
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="flex-1 text-right">
              <h3 className="text-lg font-black text-slate-800">📱 تطبيق العميل</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                لطلب الأكل من المطعم وتتبع الطلبات
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                <span className="text-[9px] bg-amber-50 text-amber-700 font-bold px-1.5 py-0.5 rounded">
                  🛒 السلة والطلبات
                </span>
                <span className="text-[9px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                  🎁 العروض
                </span>
                <span className="text-[9px] bg-purple-50 text-purple-700 font-bold px-1.5 py-0.5 rounded">
                  🔍 تتبع
                </span>
              </div>
            </div>
            <div className="text-2xl text-slate-300 group-hover:text-amber-500 transition">
              ←
            </div>
          </div>
        </button>

        {/* === Manager App Card === */}
        <button
          onClick={() => onSelect('manager')}
          className="w-full bg-white rounded-3xl p-5 shadow-2xl active:scale-98 transition hover:shadow-red-200 group"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <Settings className="w-8 h-8" />
            </div>
            <div className="flex-1 text-right">
              <h3 className="text-lg font-black text-slate-800">🛡️ تطبيق إدارة المطعم</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                للمدير - متابعة الطلبات والشكاوي والقائمة
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                <span className="text-[9px] bg-red-50 text-red-700 font-bold px-1.5 py-0.5 rounded">
                  🔔 إشعارات مباشرة
                </span>
                <span className="text-[9px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded">
                  📊 التقارير
                </span>
                <span className="text-[9px] bg-purple-50 text-purple-700 font-bold px-1.5 py-0.5 rounded">
                  ⚠️ الشكاوي
                </span>
              </div>
              <div className="mt-2 inline-block text-[9px] bg-amber-100 text-amber-900 font-black px-2 py-0.5 rounded">
                🔒 يحتاج تسجيل دخول إداري
              </div>
            </div>
            <div className="text-2xl text-slate-300 group-hover:text-red-500 transition">
              ←
            </div>
          </div>
        </button>
      </div>

      {/* Info banner */}
      <div className="mt-6 bg-white/10 backdrop-blur-md rounded-2xl p-3 max-w-md w-full text-center relative z-10 border border-white/20">
        <p className="text-[10px] text-amber-100 leading-relaxed">
          💡 <strong className="text-white">ملحوظة:</strong> اختيارك هيتم حفظه. لو محتاج تغيره بعد كده، روح للإعدادات.
        </p>
        <p className="text-[10px] text-amber-200 mt-1">
          🔗 التطبيقين مربوطين ببعض - أي طلب جديد من العميل يوصل للمدير فوراً!
        </p>
      </div>

      {/* Footer */}
      <p className="text-amber-200/60 text-[10px] mt-6 relative z-10">
        v1.0.0 • Powered by Al Wesam
      </p>
    </div>
  );
};
