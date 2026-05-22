import React, { useState } from 'react';
import { User as UserType } from '../types';
import { MapPin, Phone, Mail, Award, LogOut, Plus, Trash2 } from 'lucide-react';
import { toArabicNumerals } from '../utils/arabicNumerals';

interface ProfileProps {
  user: UserType;
  onLogout: () => void;
  onUpdateAddresses: (newAddresses: string[]) => void;
  onBack: () => void;
}

export const Profile: React.FC<ProfileProps> = ({
  user,
  onLogout,
  onUpdateAddresses,
  onBack,
}) => {
  const [newAddressInput, setNewAddressInput] = useState('');
  const [addressError, setAddressError] = useState('');

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressInput.trim()) {
      setAddressError('يرجى كتابة عنوان صحيح أولاً');
      return;
    }
    onUpdateAddresses([...user.savedAddresses, newAddressInput.trim()]);
    setNewAddressInput('');
    setAddressError('');
  };

  const handleRemoveAddress = (indexToRemove: number) => {
    const updated = user.savedAddresses.filter((_, idx) => idx !== indexToRemove);
    onUpdateAddresses(updated);
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 p-4 space-y-5 pb-20" dir="rtl">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-lg font-black text-gray-800">حسابي الشخصي</h3>
        <button onClick={onBack} className="text-xs text-orange-600 font-bold hover:underline">
          العودة للرئيسية
        </button>
      </div>

      {/* User Info Header */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col items-center text-center">
        <img
          src="/logo-elwesam.png"
          alt="مطعم الوسام"
          className="w-20 h-20 rounded-2xl shadow-lg ring-2 ring-amber-300 mb-3"
        />
        <h4 className="text-sm font-black text-gray-800">{user.name}</h4>
        <span className="text-[10px] text-amber-700 font-bold mt-0.5">عضو في عائلة مطعم الوسام 🌟</span>
        <div className="flex flex-col gap-1 mt-2 text-xs text-gray-500 w-full text-right bg-gray-50 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-gray-400" />
            <span>الجوال: <span dir="ltr">{toArabicNumerals(user.phone)}</span></span>
          </div>
          {user.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              <span>البريد: {user.email}</span>
            </div>
          )}
        </div>
      </div>

      {/* Loyalty Points Section */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-3xl p-5 shadow-lg space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-300" />
            <h5 className="font-black text-sm">نادي عشاق مطعم الوسام</h5>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">عضو ذهبي</span>
        </div>

        <div className="text-center py-2">
          <p className="text-[10px] text-orange-100">رصيدك الحالي</p>
          <h6 className="text-2xl font-black text-yellow-300 mt-1">{toArabicNumerals(user.points)} نقطة</h6>
        </div>

        {/* Progress bar to free pizza */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-orange-100">
            <span>البداية (0)</span>
            <span>الهدف لبيتزا مجانية (300 نقطة)</span>
          </div>
          <div className="h-2.5 w-full bg-orange-950/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (user.points / 300) * 100)}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-yellow-200 text-center font-bold">
            اجمع 150 نقطة إضافية واحصل على قسيمة بيتزا مارغريتا مجانية تماماً!
          </p>
        </div>
      </div>

      {/* Saved Addresses list */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-3">
        <h5 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-orange-600" />
          العناوين المحفوظة
        </h5>

        <div className="space-y-2">
          {user.savedAddresses.map((addr, idx) => (
            <div key={idx} className="flex justify-between items-center p-2.5 bg-gray-50 rounded-xl text-xs">
              <span className="text-gray-700 leading-relaxed">{addr}</span>
              <button
                onClick={() => handleRemoveAddress(idx)}
                className="text-gray-400 hover:text-red-500 p-1"
                title="حذف"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {user.savedAddresses.length === 0 && (
            <p className="text-[10px] text-gray-400 text-center py-2">لا توجد عناوين محفوظة حالياً</p>
          )}
        </div>

        {/* Add new address inline form */}
        <form onSubmit={handleAddAddress} className="pt-2 border-t border-gray-50 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="مثال: الرياض، حي الياسمين، شارع الملقا"
              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              value={newAddressInput}
              onChange={(e) => {
                setNewAddressInput(e.target.value);
                setAddressError('');
              }}
            />
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl px-3 py-2 flex items-center justify-center active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {addressError && <p className="text-red-500 text-[10px] font-bold">{addressError}</p>}
        </form>
      </div>

      {/* App Support & Help */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-2 text-xs">
        <h5 className="font-bold text-gray-800 mb-1">الدعم والمساعدة</h5>
        <div className="flex justify-between items-center text-gray-600 py-1 border-b border-gray-50">
          <span>اتصل بنا هاتفياً</span>
          <a href="tel:920000000" className="text-orange-600 font-bold">
            920000000
          </a>
        </div>
        <div className="flex justify-between items-center text-gray-600 py-1">
          <span>البريد الإلكتروني للدعم</span>
          <span className="font-bold" style={{ color: '#7A1F2B' }}>support@elwesam.com</span>
        </div>
      </div>

      {/* Logout button */}
      <button
        onClick={onLogout}
        className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 rounded-xl active:scale-98 transition flex items-center justify-center gap-2 text-xs"
      >
        <LogOut className="w-4 h-4" />
        تسجيل الخروج من الحساب
      </button>
    </div>
  );
};
