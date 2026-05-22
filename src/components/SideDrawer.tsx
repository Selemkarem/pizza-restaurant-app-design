import React from 'react';
import {
  X,
  MapPinned,
  ListOrdered,
  Percent,
  BookOpen,
  Settings,
  Headphones,
  ChevronDown,
  Bell,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { User } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { ThemeSwitch } from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';

export type DrawerNavItem =
  | 'track-order'
  | 'past-orders'
  | 'offers'
  | 'explore-menu'
  | 'settings'
  | 'rate'
  | 'faq'
  | 'support'
  | 'admin'
  | 'complaint';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onNavigate: (item: DrawerNavItem) => void;
  onLogout: () => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  user,
  onNavigate,
  onLogout,
}) => {
  const { t, language, setLanguage, isRTL } = useI18n();
  const { isDark } = useTheme();

  if (!isOpen) return null;

  // Main navigation items
  const mainNavItems: { id: DrawerNavItem; label: string; icon: React.ElementType }[] = [
    { id: 'track-order', label: t.trackOrder, icon: MapPinned },
    { id: 'past-orders', label: t.pastOrders, icon: ListOrdered },
    { id: 'offers', label: t.offers, icon: Percent },
    { id: 'explore-menu', label: t.exploreMenu, icon: BookOpen },
    { id: 'settings', label: t.settings, icon: Settings },
  ];

  const secondaryNavItems: { id: DrawerNavItem; label: string }[] = [
    { id: 'rate', label: t.rating },
    { id: 'faq', label: t.faq },
  ];

  // RTL: drawer slides from right. LTR: from left.
  const drawerPosition = isRTL ? 'ml-auto animate-slideInRight' : 'mr-auto animate-slideInLeft';

  return (
    <div className="absolute inset-0 z-[90] flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fadeIn"></div>

      <div
        className={`relative ${drawerPosition} bg-white dark:bg-slate-800 w-[85%] max-w-[340px] h-full overflow-y-auto shadow-2xl flex flex-col`}
        onClick={(e) => e.stopPropagation()}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* ===== Top Header ===== */}
        <div className="pt-4 px-5 pb-3 border-b border-slate-100 relative">
          <div className={`flex items-start justify-between gap-2 mb-3 ${isRTL ? '' : 'flex-row-reverse'}`}>
            {/* Notification + Close on opposite side */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
              <button className="w-9 h-9 rounded-full border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-700 transition relative">
                <Bell className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              </button>
            </div>

            {/* User Avatar + Name */}
            <div className={`flex items-center gap-2 ${isRTL ? '' : 'flex-row-reverse'}`}>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <h3 className="text-base font-black text-slate-800">{user.name}</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5" dir="ltr">
                  +20 {user.phone}
                </p>
              </div>
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white font-black text-xl shrink-0 shadow-md"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </div>

        {/* ===== Language Selector (WORKING!) ===== */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100">
          <span className="text-sm font-bold text-slate-700">{t.language} / Language</span>
          <div className="flex gap-1">
            <button
              onClick={() => setLanguage('ar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                language === 'ar'
                  ? 'border-2 text-[#7A1F2B] bg-[#7A1F2B]/5'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              style={language === 'ar' ? { borderColor: '#7A1F2B' } : {}}
            >
              عربي
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                language === 'en'
                  ? 'border-2 text-[#7A1F2B] bg-[#7A1F2B]/5'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              style={language === 'en' ? { borderColor: '#7A1F2B' } : {}}
            >
              English
            </button>
          </div>
        </div>

        {/* ===== Country Selector ===== */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100">
          <span className="text-sm font-bold text-slate-700">{t.country}</span>
          <button className="flex items-center gap-1.5 px-3 py-1 hover:bg-slate-50 rounded-lg transition">
            <ChevronDown className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">EGY</span>
            <span className="text-base">🇪🇬</span>
          </button>
        </div>

        {/* ===== Dark Mode Toggle Row ===== */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <span className="text-base">{isDark ? '🌙' : '☀️'}</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {isDark ? (language === 'ar' ? 'الوضع الداكن' : 'Dark Mode') : (language === 'ar' ? 'الوضع الفاتح' : 'Light Mode')}
            </span>
          </div>
          <ThemeSwitch />
        </div>

        {/* ===== Main Navigation Items ===== */}
        <nav className="flex-1 px-3 py-3 space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition group ${
                  isRTL ? '' : 'flex-row-reverse'
                }`}
              >
                <span className="text-sm font-bold text-slate-800 group-hover:text-[#7A1F2B]">
                  {item.label}
                </span>
                <div className="w-10 h-10 flex items-center justify-center rounded-full">
                  <Icon className="w-5 h-5 text-slate-700 group-hover:text-[#7A1F2B] stroke-2 transition" />
                </div>
              </button>
            );
          })}

          <div className="h-px bg-slate-100 my-3 mx-2"></div>

          {/* === الوسام CARE (الدعم والمساعدة) - الآن فوق === */}
          <div className="px-2 pt-2 pb-2">
            <button
              onClick={() => {
                onNavigate('support');
                onClose();
              }}
              className={`w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl px-3 py-3 transition flex items-center gap-2 active:scale-98 ${
                isRTL ? '' : 'flex-row-reverse'
              }`}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                <Headphones className="w-4 h-4 text-white" />
              </div>
              <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                <p className="text-sm font-black" style={{ color: '#7A1F2B' }}>
                  {language === 'ar' ? 'الوسام Care' : 'Al Wesam Care'}
                </p>
                <p className="text-[10px] text-slate-500 font-medium">
                  {t.helpAndSupport}
                </p>
              </div>
            </button>
          </div>

          {/* Secondary items */}
          {secondaryNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
              className={`w-full px-4 py-2.5 hover:bg-slate-50 rounded-xl transition ${
                isRTL ? 'text-right' : 'text-left'
              }`}
            >
              <span className="text-sm font-bold text-slate-700 underline decoration-slate-300 underline-offset-4">
                {item.label}
              </span>
            </button>
          ))}

          {/* Logout */}
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className={`w-full flex items-center justify-between p-3 rounded-xl hover:bg-red-50 transition mt-2 ${
              isRTL ? '' : 'flex-row-reverse'
            }`}
          >
            <span className="text-sm font-bold text-red-600">{t.logout}</span>
            <div className="w-10 h-10 flex items-center justify-center">
              <LogOut className="w-5 h-5 text-red-500 stroke-2" />
            </div>
          </button>
        </nav>

        {/* ===== Bottom: Admin Access Button + Version Footer ===== */}
        <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
          <div className={`flex items-center justify-between gap-2 ${isRTL ? '' : 'flex-row-reverse'}`}>
            {/* Version + Mascot */}
            <div className="flex flex-col items-center">
              <div className="text-3xl">🛵</div>
              <p className="text-[9px] text-slate-400 font-bold mt-1">v1.0.0</p>
            </div>

            {/* === ADMIN PANEL ACCESS BUTTON (now at the bottom) === */}
            <button
              onClick={() => {
                onNavigate('admin');
                onClose();
              }}
              className="flex-1 p-3 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition"
              style={{
                background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
                boxShadow: '0 6px 16px -4px rgba(122, 31, 43, 0.4)',
              }}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="leading-tight">{t.switchToAdmin}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
