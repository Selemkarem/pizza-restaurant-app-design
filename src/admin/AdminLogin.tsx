import React, { useState } from 'react';
import { Lock, User, ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface AdminLoginProps {
  onLogin: () => void;
  onExit: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onExit }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      onLogin();
    } else {
      setError('بيانات الدخول غير صحيحة');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #7A1F2B 0%, #4a1018 50%, #2d0a10 100%)',
      }}
      dir="rtl"
    >
      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl"></div>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative z-10">
        {/* Header with brand */}
        <div
          className="text-white p-8 text-center relative"
          style={{ background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)' }}
        >
          <img
            src="/logo-elwesam.png"
            alt="مطعم الوسام"
            className="w-20 h-20 mx-auto rounded-2xl shadow-xl ring-4 ring-amber-300 mb-3"
          />
          <h1 className="text-xl font-black">مطعم الوسام</h1>
          <p className="text-amber-200 text-[11px] font-bold mt-1">لوحة تحكم الإدارة المتقدمة</p>
          <div className="flex items-center justify-center gap-1 mt-3 text-[10px] text-amber-100">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>محمي بأعلى معايير الأمان</span>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div className="text-center mb-2">
            <h2 className="text-base font-black text-slate-800">تسجيل دخول الإدارة</h2>
            <p className="text-[11px] text-slate-500 mt-1">للموظفين المصرح لهم فقط</p>
          </div>

          {/* Username */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1.5">اسم المستخدم</label>
            <div className="relative">
              <User className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white transition"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full pr-10 pl-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white transition"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold p-2.5 rounded-lg text-center">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl active:scale-98 transition flex items-center justify-center gap-2 text-sm"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            تسجيل الدخول
            <ArrowRight className="w-5 h-5 rotate-180" />
          </button>

          <button
            type="button"
            onClick={onExit}
            className="w-full text-[11px] font-bold text-slate-600 hover:text-[#7A1F2B] py-2 transition"
          >
            ← العودة إلى تطبيق العميل
          </button>
        </form>
      </div>
    </div>
  );
};
