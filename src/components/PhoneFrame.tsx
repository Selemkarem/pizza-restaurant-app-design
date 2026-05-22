import React, { useEffect, useState } from 'react';
import { Wifi, Battery, Signal, ArrowLeft, Menu as MenuIcon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';

interface PhoneFrameProps {
  children: React.ReactNode;
  title?: string;
  onBack?: () => void;
  showBack?: boolean;
  onSecretTap?: () => void;
  onMenuClick?: () => void;
  showMenu?: boolean;
  bottomNav?: React.ReactNode; // optional fixed bottom navigation
  sideDrawer?: React.ReactNode; // optional side drawer overlay
  showHeader?: boolean; // hide header for full-screen welcome
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  title = 'مطعم الوسام',
  onBack,
  showBack = false,
  onSecretTap,
  onMenuClick,
  showMenu = false,
  bottomNav,
  sideDrawer,
  showHeader = true,
}) => {
  const { dir, language, t } = useI18n();
  const { isDark } = useTheme();
  const [time, setTime] = useState('12:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'م' : 'ص';
      hours = hours % 12 || 12;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-2 md:p-6 select-none font-sans transition-colors duration-500"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #020617 100%)'
          : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #f5d2a8 100%)',
      }}
      dir={dir}
    >
      {/* Simulation instructions header */}
      <div className="text-center mb-4 max-w-md flex flex-col items-center">
        <img
          src="/logo-elwesam.png"
          alt={t.brandName}
          onClick={onSecretTap}
          className="w-16 h-16 rounded-2xl shadow-xl mb-2 ring-2 ring-amber-400 ring-offset-2 ring-offset-amber-100 cursor-pointer select-none active:scale-95 transition"
        />
        <h1 className="text-xl md:text-2xl font-extrabold mb-1" style={{ color: isDark ? '#fbbf24' : '#7A1F2B' }}>
          📱 {language === 'ar' ? 'تطبيق مطعم الوسام للبيتزا' : 'Al Wesam Restaurant App'}
        </h1>
        <p className="text-xs md:text-sm font-medium" style={{ color: isDark ? '#fcd34d' : '#92400e' }}>
          {t.brandSubtitle} — {t.brandFounded}
        </p>
      </div>

      {/* Smartphone Device Frame */}
      <div className="relative w-full max-w-[412px] h-[840px] bg-neutral-900 rounded-[50px] p-3 shadow-2xl border-4 border-neutral-800 ring-12 ring-neutral-700/50 overflow-hidden flex flex-col">
        {/* Speaker & Sensor Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-neutral-900 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-16 h-1 bg-neutral-700 rounded-full mb-1"></div>
          <div className="w-2.5 h-2.5 bg-neutral-800 rounded-full absolute right-6 top-2 border border-neutral-700"></div>
        </div>

        {/* Inner Content Area */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-[38px] overflow-hidden flex flex-col relative">
          {/* Status Bar */}
          <div className="bg-neutral-900 text-white text-xs px-6 pt-3 pb-2 flex justify-between items-center z-40 select-none">
            <span className="font-semibold">{time}</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-bold">5G</span>
              <Wifi className="w-3.5 h-3.5 text-white" />
              <div className="flex items-center gap-0.5">
                <span className="text-[9px]">98%</span>
                <Battery className="w-4 h-4 text-emerald-400 fill-emerald-400 rotate-180" />
              </div>
            </div>
          </div>

          {/* App Header (Custom Action Bar) */}
          {showHeader && (
            <header
              className="text-white px-4 py-3 flex items-center justify-between shadow-md relative z-30 shrink-0"
              style={{
                background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
              }}
            >
              <div className="flex items-center gap-2">
                {showBack && (
                  <button
                    onClick={onBack}
                    className="p-1 rounded-full hover:bg-black/20 active:scale-95 transition"
                    aria-label="رجوع"
                  >
                    <ArrowLeft className="w-6 h-6 transform rotate-180" />
                  </button>
                )}
                {showMenu && !showBack && (
                  <button
                    onClick={onMenuClick}
                    className="p-1.5 rounded-lg hover:bg-black/20 active:scale-95 transition border border-white/20"
                    aria-label="القائمة"
                  >
                    <MenuIcon className="w-5 h-5" />
                  </button>
                )}
                <h2 className="font-bold text-base tracking-wide">{title}</h2>
              </div>
              <div className="flex items-center gap-2" onClick={onSecretTap}>
                <BrandLogo size="sm" rounded={true} className="!w-9 !h-9 ring-1 ring-amber-300/60 cursor-pointer active:scale-95 transition" />
              </div>
            </header>
          )}

          {/* Scrollable Content Area (flex-1 ensures it takes remaining space) */}
          <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-900 flex flex-col relative">
            {children}
            {/* Spacer to prevent content being hidden behind bottom nav */}
            {bottomNav && <div className="h-24 shrink-0"></div>}
          </div>

          {/* Fixed Bottom Navigation - positioned directly ABOVE Android nav bar */}
          {bottomNav && (
            <div className="absolute bottom-14 left-0 right-0 z-40">
              {bottomNav}
            </div>
          )}

          {/* Side Drawer (overlay, doesn't affect scroll) */}
          {sideDrawer}

          {/* Android Navigation Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-neutral-950/95 flex items-center justify-around px-8 py-2 z-40 border-t border-neutral-900 rounded-b-[38px]">
            <button
              onClick={onBack}
              className="text-neutral-400 hover:text-white active:scale-90 transition p-2"
              title="رجوع"
            >
              <div className="w-3 h-3 border-t-2 border-r-2 border-neutral-400 transform -rotate-135"></div>
            </button>
            <button
              onClick={() => window.location.reload()}
              className="text-neutral-400 hover:text-white active:scale-90 transition p-2"
              title="الرئيسية"
            >
              <div className="w-3.5 h-3.5 border-2 border-neutral-400 rounded-full"></div>
            </button>
            <button
              className="text-neutral-400 hover:text-white active:scale-90 transition p-2"
              title="التطبيقات النشطة"
            >
              <div className="w-3 h-3 border-2 border-neutral-400 rounded-sm"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
