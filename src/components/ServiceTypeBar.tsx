import React from 'react';
import { UtensilsCrossed, PackageOpen, Bike, ChevronDown, Bell, Menu as MenuIcon } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export type ServiceType = 'dine-in' | 'pickup' | 'delivery';

interface ServiceTypeBarProps {
  activeService: ServiceType;
  onChangeService: (type: ServiceType) => void;
  location: string;
  onLocationClick: () => void;
  onMenuClick: () => void;
  onNotificationsClick: () => void;
  unreadNotifications?: number;
}

export const ServiceTypeBar: React.FC<ServiceTypeBarProps> = ({
  activeService,
  onChangeService,
  location,
  onLocationClick,
  onMenuClick,
  onNotificationsClick,
  unreadNotifications = 0,
}) => {
  const { isRTL, language } = useI18n();

  const services: { id: ServiceType; label: string; labelEn: string; icon: React.ElementType }[] = [
    { id: 'dine-in', label: 'في المطعم', labelEn: 'Dine-In', icon: UtensilsCrossed },
    { id: 'pickup', label: 'الاستلام', labelEn: 'Pickup', icon: PackageOpen },
    { id: 'delivery', label: 'التوصيل', labelEn: 'Delivery', icon: Bike },
  ];

  return (
    <div className="bg-gray-50 dark:bg-slate-900 px-3 pt-3 pb-2 shrink-0" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* === Top Bar: Menu + Location + Notifications === */}
      <div className="flex items-center gap-2 mb-4">
        {/* Menu Button (left) */}
        <button
          onClick={onMenuClick}
          className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition shrink-0"
          aria-label="القائمة"
        >
          <MenuIcon className="w-5 h-5 text-slate-700 dark:text-slate-200" strokeWidth={2.5} />
        </button>

        {/* Location Picker - takes most space */}
        <button
          onClick={onLocationClick}
          className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 py-2 px-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-98 transition min-w-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, #c92e2e, #8b1818)' }}
            >
              <ChevronDown className="w-4 h-4 text-white" strokeWidth={3} />
            </div>
            <div className="text-right min-w-0">
              <p className="text-[10px] text-slate-500 font-medium">
                {language === 'ar' ? 'حدد الموقع' : 'Set Location'}
              </p>
              <p className="text-sm font-black text-slate-800 truncate">{location}</p>
            </div>
          </div>
        </button>

        {/* Notification Bell (right) */}
        <button
          onClick={onNotificationsClick}
          className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition shrink-0 relative"
          aria-label="الإشعارات"
        >
          <Bell className="w-5 h-5 text-slate-700 dark:text-slate-200" strokeWidth={2.5} />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
              {unreadNotifications > 9 ? '9+' : unreadNotifications}
            </span>
          )}
        </button>
      </div>

      {/* === Service Type Tabs === */}
      <div className="flex items-center justify-around gap-2 px-4">
        {services.map((service) => {
          const Icon = service.icon;
          const isActive = activeService === service.id;
          return (
            <button
              key={service.id}
              onClick={() => onChangeService(service.id)}
              className="flex flex-col items-center gap-1.5 flex-1 active:scale-95 transition group"
            >
              {/* Icon circle */}
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shrink-0 ${
                  isActive
                    ? 'shadow-lg'
                    : 'bg-white border border-slate-100 shadow-sm'
                }`}
                style={
                  isActive
                    ? {
                        background: 'white',
                        border: '2px solid #c92e2e',
                        boxShadow: '0 4px 12px -2px rgba(201, 46, 46, 0.25)',
                      }
                    : {}
                }
              >
                <Icon
                  className="w-6 h-6"
                  style={{ color: isActive ? '#7A1F2B' : '#475569' }}
                  strokeWidth={1.8}
                />
              </div>

              {/* Label */}
              <div className="flex items-center gap-0.5">
                {isActive && (
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" style={{ color: '#c92e2e' }}>
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span
                  className={`text-[10px] font-black whitespace-nowrap ${
                    isActive ? '' : 'text-slate-500'
                  }`}
                  style={isActive ? { color: '#7A1F2B' } : {}}
                >
                  {language === 'ar' ? service.label : service.labelEn}
                </span>
              </div>

              {/* Active underline */}
              {isActive && (
                <div
                  className="h-0.5 w-12 rounded-full -mt-0.5"
                  style={{ background: '#c92e2e' }}
                ></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
