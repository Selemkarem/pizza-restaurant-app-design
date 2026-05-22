import React, { useState } from 'react';
import { Smartphone, BadgePercent, Pizza, ChevronDown } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { Language } from '../i18n/translations';

interface WelcomeScreenProps {
  onContinueToLogin: () => void;
  onSkipLogin: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onContinueToLogin,
  onSkipLogin,
}) => {
  const { language, setLanguage, t, isRTL } = useI18n();
  const [country, setCountry] = useState('EG');

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <div className="flex-1 relative overflow-hidden bg-black" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* === Background: Food collage with dark overlay === */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(122, 31, 43, 0.85), rgba(40, 8, 14, 0.95)), url('https://images.pexels.com/photos/4109237/pexels-photo-4109237.jpeg?auto=compress&cs=tinysrgb&w=900')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      ></div>

      {/* Decorative blobs */}
      <div className="absolute top-10 right-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-32 left-10 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl"></div>

      {/* === Content === */}
      <div className="relative z-10 h-full overflow-y-auto flex flex-col">
        {/* Top: Brand Logo */}
        <div className="text-center pt-16 pb-6 px-6">
          <img
            src="/logo-elwesam.png"
            alt={t.brandName}
            className="w-28 h-28 mx-auto rounded-3xl shadow-2xl ring-4 ring-amber-300/40"
          />
        </div>

        {/* Middle: Welcome Text */}
        <div className="text-center px-6 mb-8">
          <p className="text-white text-lg font-bold">{t.loginToUnlock}</p>
          <h2 className="text-white text-2xl font-black mt-1">{t.exclusiveOffers}</h2>
        </div>

        {/* Features Row (3 icons with labels) */}
        <div className="px-8 mb-8">
          <div className="grid grid-cols-3 gap-3 text-white">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-white/15 backdrop-blur flex items-center justify-center mb-1.5">
                <Smartphone className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold leading-tight whitespace-pre-line">{t.easyOrder}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-white/15 backdrop-blur flex items-center justify-center mb-1.5">
                <BadgePercent className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold leading-tight whitespace-pre-line">{t.amazingOffers}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-white/15 backdrop-blur flex items-center justify-center mb-1.5">
                <Pizza className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold leading-tight whitespace-pre-line">{t.amazingFood}</p>
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1"></div>

        {/* === Bottom Section === */}
        <div className="px-4 pb-20 space-y-3">
          {/* Choose Language label */}
          <p className="text-white text-sm font-bold px-2">{t.chooseLanguage}</p>

          {/* Language Selector (2 cards) */}
          <div className="grid grid-cols-2 gap-3">
            {/* English card */}
            <button
              onClick={() => handleLanguageChange('en')}
              className={`relative overflow-hidden rounded-2xl p-3 transition-all active:scale-95 ${
                language === 'en' ? 'ring-2 ring-red-500' : 'ring-1 ring-white/20'
              }`}
              style={{
                background: 'linear-gradient(135deg, #fce7e7 0%, #f5d4d4 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-black text-slate-800">English</span>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                    language === 'en'
                      ? 'border-red-500 bg-white'
                      : 'border-slate-400 bg-transparent'
                  }`}
                >
                  {language === 'en' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  )}
                </div>
              </div>
              {/* Skyline decoration */}
              <div className="text-3xl mt-1 opacity-80">🇬🇧 🎡 🏛️</div>
            </button>

            {/* Arabic card */}
            <button
              onClick={() => handleLanguageChange('ar')}
              className={`relative overflow-hidden rounded-2xl p-3 transition-all active:scale-95 ${
                language === 'ar' ? 'ring-2 ring-red-500' : 'ring-1 ring-white/20'
              }`}
              style={{
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-black text-slate-800">عربي</span>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                    language === 'ar'
                      ? 'border-red-500 bg-white'
                      : 'border-slate-400 bg-transparent'
                  }`}
                >
                  {language === 'ar' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  )}
                </div>
              </div>
              <div className="text-3xl mt-1 opacity-80">🇪🇬 🕌 🏙️</div>
            </button>
          </div>

          {/* Country Selector */}
          <button
            onClick={() => {
              const next = country === 'EG' ? 'SA' : country === 'SA' ? 'AE' : 'EG';
              setCountry(next);
            }}
            className="w-full bg-white rounded-2xl px-4 py-3 flex items-center justify-between active:scale-98 transition"
          >
            <span className="text-red-500 text-sm font-bold">{t.changeCountry}</span>
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-slate-800">
                {country === 'EG' ? t.countryEgypt : country === 'SA' ? (language === 'ar' ? 'السعودية' : 'Saudi Arabia') : (language === 'ar' ? 'الإمارات' : 'UAE')}
              </span>
              <span className="text-xl">{country === 'EG' ? '🇪🇬' : country === 'SA' ? '🇸🇦' : '🇦🇪'}</span>
              <ChevronDown className="w-4 h-4 text-slate-500" />
            </div>
          </button>

          {/* Login Button - Red */}
          <button
            onClick={onContinueToLogin}
            className="w-full text-white font-black py-3.5 rounded-2xl shadow-2xl active:scale-98 transition text-base"
            style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 10px 30px -5px rgba(239, 68, 68, 0.5)',
            }}
          >
            {t.loginButton}
          </button>

          {/* Skip & Terms */}
          <div className="flex justify-between items-center px-2 pt-1">
            <button
              onClick={() => alert(language === 'ar' ? 'الشروط والأحكام...' : 'Terms & Conditions...')}
              className="text-blue-300 text-xs font-bold underline underline-offset-2"
            >
              {t.termsAndConditions}
            </button>
            <button
              onClick={onSkipLogin}
              className="text-white/90 text-xs font-bold hover:text-white transition"
            >
              {t.skipLogin}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
