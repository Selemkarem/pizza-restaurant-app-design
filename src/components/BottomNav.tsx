import React from 'react';
import { Search, BookOpen, Heart, ShoppingCart } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export type BottomNavTab = 'menu' | 'search' | 'offers' | 'favorites' | 'cart';

interface BottomNavProps {
  activeTab: BottomNavTab;
  onChangeTab: (tab: BottomNavTab) => void;
  cartCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, cartCount = 0 }) => {
  const { t, isRTL } = useI18n();

  // In RTL: right-to-left order. In LTR: left-to-right.
  // We define items in a logical order, and the flex direction handles visual ordering.
  const rightItems: { id: BottomNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'menu', label: t.navMenu, icon: BookOpen },
    { id: 'search', label: t.navSearch, icon: Search },
  ];

  const leftItems: { id: BottomNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'favorites', label: t.navFavorites, icon: Heart },
    { id: 'cart', label: t.navCart, icon: ShoppingCart, badge: cartCount },
  ];

  return (
    <div
      className="w-full pointer-events-none"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="relative pointer-events-auto">
        {/* Curved SVG background with notch in center */}
        <svg
          viewBox="0 0 412 80"
          preserveAspectRatio="none"
          className="w-full h-[85px] block drop-shadow-[0_-4px_12px_rgba(0,0,0,0.1)]"
        >
          <path
            d="
              M 0,20
              L 0,80
              L 412,80
              L 412,20
              Q 412,0 392,0
              L 260,0
              Q 240,0 232,15
              Q 220,40 206,40
              Q 192,40 180,15
              Q 172,0 152,0
              L 20,0
              Q 0,0 0,20
              Z
            "
            fill="white"
          />
        </svg>

        {/* Items overlay */}
        <div className="absolute inset-0 flex items-center justify-around px-3 pt-3">
          {/* Right (in RTL becomes visual right; LTR flex handles it) */}
          {rightItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 active:scale-90 transition relative"
              >
                <div className="relative">
                  <Icon
                    className="w-5 h-5 stroke-[1.8]"
                    style={{ color: isActive ? '#7A1F2B' : '#1f2937' }}
                  />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className="text-[10px] font-bold mt-0.5"
                  style={{ color: isActive ? '#7A1F2B' : '#374151' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Center placeholder (for floating button) */}
          <div className="w-16"></div>

          {/* Left items */}
          {leftItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isCartItem = item.id === 'cart';
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 active:scale-90 transition relative"
                data-cart-icon={isCartItem ? 'true' : undefined}
              >
                <div className="relative">
                  <Icon
                    className="w-5 h-5 stroke-[1.8]"
                    style={{ color: isActive ? '#7A1F2B' : '#1f2937' }}
                  />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className="text-[10px] font-bold mt-0.5"
                  style={{ color: isActive ? '#7A1F2B' : '#374151' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Floating Center Button (Offers - %) */}
        <button
          onClick={() => onChangeTab('offers')}
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition"
          style={{
            background: 'linear-gradient(135deg, #c92e2e 0%, #8b1818 100%)',
            boxShadow: '0 8px 24px -4px rgba(201, 46, 46, 0.5), 0 0 0 4px white',
          }}
          aria-label={t.navOffers}
        >
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-white/30"></div>
          <span className="text-white text-2xl font-black select-none">%</span>

          <span
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[10px] font-black whitespace-nowrap"
            style={{ color: activeTab === 'offers' ? '#7A1F2B' : '#374151' }}
          >
            {t.navOffers}
          </span>
        </button>
      </div>
    </div>
  );
};
