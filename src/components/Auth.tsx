import React, { useState } from 'react';
import { Phone, Mail, Lock, User as UserIcon, ShieldCheck, ArrowRight, Eye, EyeOff, MapPin } from 'lucide-react';
import { User } from '../types';
import { LocationPicker } from './LocationPicker';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP Step Simulation
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [sentCode, setSentCode] = useState('1234'); // Static OTP for demo

  // Location Step
  const [locationStep, setLocationStep] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState('');

  // Validation States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (isRegister && !name.trim()) {
      newErrors.name = 'الرجاء إدخال الاسم بالكامل';
    }

    if (!phone.trim()) {
      newErrors.phone = 'الرجاء إدخال رقم المحمول';
    } else if (!/^(010|011|012|015)\d{8}$/.test(phone.trim())) {
      newErrors.phone = 'يرجى إدخال رقم محمول مصري صحيح (مثال: 010xxxxxxxx)';
    }

    if (email && !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة';
    }

    if (!password) {
      newErrors.password = 'الرجاء إدخال كلمة المرور';
    } else if (password.length < 6) {
      newErrors.password = 'يجب أن تتكون كلمة المرور من 6 خانات على الأقل';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Simulate sending OTP to user's phone for security verification
    const randomOtp = String(Math.floor(1000 + Math.random() * 9000));
    setSentCode(randomOtp);
    setOtpStep(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode === sentCode || otpCode === '1234' || otpCode === '7777') {
      // OTP verified - move to location step
      setOtpStep(false);
      setLocationStep(true);
    } else {
      setOtpError('رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى أو استخدام الرمز 1234');
    }
  };

  const handleLocationComplete = () => {
    const addresses: string[] = [];
    if (detectedAddress) addresses.push(detectedAddress);
    // Add some default addresses for demo
    addresses.push('القاهرة، حي المعادي، شارع 9');

    const userData: User = {
      name: name || 'زائر مطعم الوسام',
      phone: phone,
      email: email || 'user@elwesam.com',
      points: 150,
      savedAddresses: addresses,
    };
    onAuthSuccess(userData);
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-y-auto" dir="rtl">
      {/* === Background Image (Full screen pizza photo) === */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.85) 70%, rgba(0,0,0,0.95) 100%), url('/pizza-hero.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      ></div>

      {/* Decorative glow blobs */}
      <div className="absolute top-20 right-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl z-0"></div>
      <div className="absolute bottom-40 left-10 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl z-0"></div>

      {/* === Content Layer === */}
      <div className="relative z-10 flex flex-col flex-1 px-5 pt-6 pb-20">
        {/* Brand Logo (with golden ring on dark background) */}
        <div className="text-center mb-5 shrink-0">
          <img
            src="/logo-elwesam.png"
            alt="مطعم الوسام"
            className="w-20 h-20 mx-auto rounded-3xl shadow-2xl mb-3 ring-4 ring-amber-400/60 ring-offset-2 ring-offset-black/30"
          />
          <h3
            className="text-xl font-black"
            style={{ color: '#fbbf24', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}
          >
            مطعم الوسام
          </h3>
          <p
            className="text-[11px] text-amber-100 mt-1 font-bold"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}
          >
            إدارة الحاج / عزت • تأسس عام 2012
          </p>
          <p
            className="text-[10px] text-orange-200 mt-1"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.7)' }}
          >
            🍕 أشهى بيتزا بنكهة عائلية أصيلة
          </p>
        </div>

      {!otpStep ? (
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-amber-100">
          {/* Auth Tab Switcher */}
          <div className="flex bg-orange-50 p-1 rounded-2xl mb-5">
            <button
              onClick={() => {
                setIsRegister(false);
                setErrors({});
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                !isRegister ? 'bg-orange-600 text-white shadow-md' : 'text-gray-600'
              }`}
            >
              تسجيل دخول
            </button>
            <button
              onClick={() => {
                setIsRegister(true);
                setErrors({});
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                isRegister ? 'bg-orange-600 text-white shadow-md' : 'text-gray-600'
              }`}
            >
              حساب جديد
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name (Registration only) */}
            {isRegister && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">الاسم الكامل</label>
                <div className="relative">
                  <UserIcon className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="مثال: أحمد عبد الله"
                    className={`w-full pr-10 pl-3 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition ${
                      errors.name ? 'border-red-500' : 'border-gray-200'
                    }`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1 font-medium">{errors.name}</p>}
              </div>
            )}

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">رقم المحمول</label>
              <div className="relative">
                <Phone className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  placeholder="01xxxxxxxxx (فودافون / أورانج / اتصالات / وي)"
                  className={`w-full pr-10 pl-3 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-left transition ${
                    errors.phone ? 'border-red-500' : 'border-gray-200'
                  }`}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1 font-medium">{errors.phone}</p>}
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">البريد الإلكتروني (اختياري)</label>
              <div className="relative">
                <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className={`w-full pr-10 pl-3 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-left transition ${
                    errors.email ? 'border-red-500' : 'border-gray-200'
                  }`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`w-full pr-10 pl-10 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-left transition ${
                    errors.password ? 'border-red-500' : 'border-gray-200'
                  }`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-3.5 text-gray-400 hover:text-orange-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1 font-medium">{errors.password}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold py-3 rounded-xl shadow-lg hover:from-orange-700 hover:to-red-700 active:scale-98 transition-all flex items-center justify-center gap-2 mt-6 text-sm"
            >
              {isRegister ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
              <ArrowRight className="w-5 h-5 transform rotate-180" />
            </button>
          </form>

          {/* Social Logins */}
          <div className="mt-6 text-center">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-xs">أو الدخول بواسطة</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                type="button"
                onClick={() => onAuthSuccess({
                  name: 'حساب جوجل',
                  phone: '01099887766',
                  email: 'google@gmail.com',
                  points: 200,
                  savedAddresses: ['القاهرة، حي المعادي، شارع 9']
                })}
                className="flex items-center justify-center gap-2 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 active:scale-95 transition text-xs font-bold text-gray-700"
              >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                جوجل
              </button>
              <button
                type="button"
                onClick={() => onAuthSuccess({
                  name: 'حساب آبل',
                  phone: '01233445566',
                  email: 'apple@apple.com',
                  points: 300,
                  savedAddresses: ['القاهرة، مدينة نصر، شارع مكرم عبيد']
                })}
                className="flex items-center justify-center gap-2 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 active:scale-95 transition text-xs font-bold text-gray-700"
              >
                <img src="https://www.svgrepo.com/show/475633/apple-color.svg" className="w-5 h-5" alt="Apple" />
                آبل
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* OTP Verification Screen */
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-amber-100 text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h4 className="text-xl font-bold text-gray-800">التحقق من رقم المحمول</h4>
          <p className="text-xs text-gray-500 mt-2 px-4">
            أرسلنا رمز تحقق المكون من 4 أرقام إلى جوالك <span className="font-semibold text-gray-800">{phone}</span>
          </p>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <input
                type="text"
                maxLength={4}
                placeholder="× × × ×"
                className="w-48 text-center text-2xl tracking-widest font-black py-2.5 border-b-2 border-orange-500 focus:outline-none bg-orange-50/50 rounded-lg"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                required
              />
              {otpError && <p className="text-red-500 text-xs mt-2 font-medium">{otpError}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold py-3 rounded-xl shadow-lg hover:from-orange-700 hover:to-red-700 active:scale-98 transition text-sm"
            >
              تأكيد الدخول
            </button>

            <button
              type="button"
              onClick={() => {
                const newCode = String(Math.floor(1000 + Math.random() * 9000));
                setSentCode(newCode);
                alert(`تم إعادة إرسال رمز التحقق الجديد: ${newCode}`);
              }}
              className="text-xs text-orange-600 font-bold hover:underline block mx-auto pt-2"
            >
              إعادة إرسال الرمز
            </button>
          </form>
        </div>
      )}

      {/* === LOCATION STEP === */}
      {locationStep && (
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-amber-100">
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3" style={{ color: '#7A1F2B' }}>
              <MapPin className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-gray-800">حدد عنوان التوصيل</h4>
            <p className="text-xs text-gray-500 mt-1 px-2 leading-relaxed">
              لنوصل لك الطلبات بسرعة، يرجى السماح بالوصول لموقعك<br/>أو إدخال عنوانك يدوياً
            </p>
          </div>

          <LocationPicker
            onLocationSelected={(addr) => setDetectedAddress(addr)}
          />

          <div className="flex gap-2 mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleLocationComplete}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              تخطي للوقت الحالي
            </button>
            <button
              type="button"
              onClick={handleLocationComplete}
              disabled={!detectedAddress}
              className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold transition active:scale-95 shadow-md disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              متابعة إلى الرئيسية ←
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
