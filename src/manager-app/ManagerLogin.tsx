import React, { useState } from 'react';
import { Lock, User as UserIcon, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';

interface ManagerLoginProps {
  onLogin: () => void;
}

export const ManagerLogin: React.FC<ManagerLoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') {
        onLogin();
      } else {
        setError('بيانات الدخول غير صحيحة');
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #7A1F2B 0%, #4a1018 50%, #2d0a10 100%)',
      }}
      dir="rtl"
    >
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl"></div>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative z-10">
        {/* Header */}
        <div
          className="text-white p-6 text-center relative"
          style={{ background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)' }}
        >
          <img
            src="/logo-elwesam.png"
            alt="مطعم الوسام"
            className="w-20 h-20 mx-auto rounded-2xl shadow-xl ring-4 ring-amber-300 mb-3"
          />
          <h1 className="text-2xl font-black">مطعم الوسام</h1>
          <p className="text-amber-200 text-sm font-bold mt-1">تطبيق إدارة المطعم</p>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-amber-100">
            <ShieldCheck className="w-4 h-4" />
            <span>محمي بأعلى معايير الأمان</span>
          </div>

          {/* Badge */}
          <div className="inline-block mt-3 bg-amber-400 text-amber-900 text-[10px] font-black px-3 py-1 rounded-full">
            🎛️ MANAGER PANEL
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div className="text-center mb-2">
            <h2 className="text-base font-black text-slate-800">تسجيل دخول المدير</h2>
            <p className="text-xs text-slate-500 mt-1">للموظفين المصرّح لهم فقط</p>
          </div>

          {/* Username */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم المستخدم</label>
            <div className="relative">
              <UserIcon className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white text-slate-800"
                placeholder="admin"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pr-10 pl-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white text-slate-800"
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
              ❌ {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl active:scale-98 transition flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                جاري الدخول...
              </>
            ) : (
              <>
                دخول لتطبيق الإدارة
                <ArrowLeft className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Switch to customer app */}
          <button
            type="button"
            onClick={() => {
              localStorage.setItem('elwesam_app_mode', 'customer');
              window.location.reload();
            }}
            className="w-full text-[11px] font-bold text-slate-600 hover:text-[#7A1F2B] py-2 transition"
          >
            ← الانتقال لتطبيق العميل
          </button>
        </form>

        {/* Footer */}
        <div className="bg-slate-50 p-3 text-center text-[10px] text-slate-500 border-t">
          مطعم الوسام • إدارة الحاج عزت • تأسس عام 2012
        </div>
      </div>
    </div>
  );
};
