import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Star, Clock, ChevronLeft } from 'lucide-react';
import { Product, User, ProductCategory } from '../types';
import { useAppData } from '../context/AppDataContext';
import { getStoreStatus } from '../data/storeSettings';
import { useI18n } from '../i18n/I18nContext';
import { toArabicNumerals } from '../utils/arabicNumerals';
import { ServiceTypeBar, ServiceType } from './ServiceTypeBar';
import { AddressModal, AddressData } from './AddressModal';
import { NotificationPermissionBanner } from './NotificationPermissionBanner';

interface HomeProps {
  user: User;
  onSelectProduct: (product: Product) => void;
  cartCount: number;
  onGoToCart: () => void;
  onGoToProfile: () => void;
  onMenuClick: () => void;
  onNotificationsClick: () => void;
  unreadNotifications?: number;
}

type CategoryFilter = 'all' | ProductCategory;

export const Home: React.FC<HomeProps> = ({
  onSelectProduct,
  onMenuClick,
  onNotificationsClick,
  unreadNotifications = 0,
}) => {
  const { products: allProducts, categories: dynamicCategories, storeSettings, offers: dynamicOffers } = useAppData();
  const { t, language, isRTL } = useI18n();
  const storeStatus = getStoreStatus(storeSettings);

  const [searchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [activeService, setActiveService] = useState<ServiceType>('delivery');
  const [bannerIndex, setBannerIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const pauseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<AddressData>({
    area: 'الطيران',
    buildingName: '',
    apartmentNumber: '',
    howToReach: '',
    locationType: 'home',
  });

  // === Use dynamic offers from manager (live!) ===
  // Falls back to static banners if no offers are configured
  const activeOffers = dynamicOffers.filter((o) => {
    if (!o.isActive) return false;
    if (o.validUntil && new Date(o.validUntil) < new Date()) return false;
    return true;
  });

  const banners = activeOffers.length > 0
    ? activeOffers.slice(0, 5).map((o) => ({
        title: o.title,
        desc: o.description,
        bgColor: o.bgColor,
        emoji: o.emoji,
      }))
    : (language === 'ar' ? [
        { title: 'اطلب من تطبيق الوسام', desc: 'أشهى البيتزا بنكهة عائلية', bgColor: 'from-rose-700 to-rose-900', emoji: '🍕' },
      ] : [
        { title: 'Order from Al Wesam app', desc: 'Best family-style pizza in town', bgColor: 'from-rose-700 to-rose-900', emoji: '🍕' },
      ]);

  // === Auto-rotate banners every 4 seconds (pauses when user interacts) ===
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % banners.length);
    }, 4000); // 4 seconds per banner
    return () => clearInterval(interval);
  }, [isPaused, banners.length]);

  // === Pause auto-rotation when user interacts, resume after 8 seconds ===
  const handleBannerInteraction = (newIndex?: number) => {
    if (typeof newIndex === 'number') {
      setBannerIndex(newIndex);
    } else {
      setBannerIndex((prev) => (prev + 1) % banners.length);
    }
    setIsPaused(true);
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => setIsPaused(false), 8000);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  const categories: { id: CategoryFilter; name: string; emoji: string }[] = [
    { id: 'all', name: t.categoryAll, emoji: '🍽️' },
    ...dynamicCategories.filter((c) => c.isActive).map((c) => ({ id: c.id, name: c.name, emoji: c.emoji })),
  ];

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, allProducts]);

  const locationDisplay = currentAddress.area + (currentAddress.buildingName ? ` - ${currentAddress.buildingName}` : '');

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900 pb-24" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* === New Header: Service Type Bar (Pizza Hut Style) === */}
      <ServiceTypeBar
        activeService={activeService}
        onChangeService={setActiveService}
        location={locationDisplay}
        onLocationClick={() => setAddressModalOpen(true)}
        onMenuClick={onMenuClick}
        onNotificationsClick={onNotificationsClick}
        unreadNotifications={unreadNotifications}
      />

      {/* === Notification Permission Banner (asks user to enable phone notifications) === */}
      <NotificationPermissionBanner />

      {/* === Body === */}
      <div className="px-3 space-y-4 mt-2">
        {/* Store Status Indicator */}
        {!storeStatus.isOpen && (
          <div className="rounded-2xl p-3 shadow-md flex items-center gap-2 bg-red-50 border border-red-200 animate-pulse">
            <span className="block w-3 h-3 rounded-full bg-red-500"></span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-red-800">🔴 {t.storeClosed}</p>
              <p className="text-[10px] mt-0.5 text-red-700 font-bold leading-tight">{storeStatus.message}</p>
            </div>
          </div>
        )}

        {/* === Promo Banner Carousel (Auto-rotating every 4s) === */}
        <div
          onClick={() => handleBannerInteraction()}
          className={`cursor-pointer bg-gradient-to-r ${banners[bannerIndex].bgColor} text-white p-5 rounded-2xl shadow-md transition-all duration-700 ease-in-out flex justify-between items-center relative overflow-hidden min-h-[120px]`}
        >
          {/* Decorative blob */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

          {/* Animated content (re-renders smoothly when bannerIndex changes) */}
          <div key={`banner-${bannerIndex}`} className="space-y-1.5 z-10 flex-1 animate-slideDown">
            <span className="text-[9px] bg-white/20 backdrop-blur px-2 py-0.5 rounded-full font-black uppercase tracking-wider inline-block">
              {language === 'ar' ? 'عرض خاص وحصري' : 'Exclusive Offer'}
            </span>
            <h5 className="font-black text-sm leading-tight">{banners[bannerIndex].title}</h5>
            <p className="text-[11px] text-white/90 leading-relaxed">{banners[bannerIndex].desc}</p>
            <button className="mt-2 text-[10px] bg-white text-slate-800 font-black px-3 py-1.5 rounded-lg shadow active:scale-95 transition">
              {language === 'ar' ? 'اطلب دلوقتي' : 'Order Now'}
            </button>
          </div>

          {/* Animated emoji (changes with bouncing effect) */}
          <span
            key={`emoji-${bannerIndex}`}
            className="text-5xl ml-2 animate-cheeseDrop"
          >
            {banners[bannerIndex].emoji}
          </span>

          {/* Auto-rotation progress bar at the bottom of banner */}
          {!isPaused && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
              <div
                key={`progress-${bannerIndex}`}
                className="h-full bg-white/70 rounded-r-full"
                style={{
                  animation: 'shrinkBar 4s linear forwards',
                  width: '100%',
                }}
              ></div>
            </div>
          )}
        </div>

        {/* === Banner indicators (active one expands) === */}
        <div className="flex justify-center gap-1.5">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => handleBannerInteraction(idx)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                idx === bannerIndex
                  ? 'w-8 bg-[#c92e2e] shadow-md'
                  : 'w-1.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'
              }`}
              aria-label={`Show banner ${idx + 1}`}
            ></button>
          ))}
        </div>

        {/* Optional: small "paused" indicator when user has interacted */}
        {isPaused && (
          <div className="flex justify-center -mt-2">
            <span className="text-[9px] text-slate-400 font-medium animate-pulse">
              ⏸ {language === 'ar' ? 'التبديل التلقائي متوقف مؤقتاً' : 'Auto-rotation paused'}
            </span>
          </div>
        )}

        {/* === Categories Section header === */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <h5 className="text-sm font-black text-slate-800">
              {language === 'ar' ? '🍕 استكشف القائمة' : '🍕 Explore Menu'}
            </h5>
          </div>
          <button className="text-xs font-bold flex items-center gap-0.5" style={{ color: '#c92e2e' }}>
            <ChevronLeft className="w-3.5 h-3.5" />
            {language === 'ar' ? 'عرض الكل' : 'View All'}
          </button>
        </div>

        {/* === Category Filter Pills === */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-100'
              }`}
              style={
                selectedCategory === cat.id
                  ? { background: 'linear-gradient(135deg, #c92e2e, #8b1818)' }
                  : {}
              }
            >
              <span>{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>

        {/* === Featured Products Carousel (Horizontal) - Pizza Hut style === */}
        <div className="overflow-x-auto pb-2 scrollbar-none">
          <div className="flex gap-3">
            {filteredProducts.slice(0, 5).map((product, idx) => {
              const colors = [
                { underline: 'bg-rose-500', badge: 'عروض حصرية', badgeColor: 'bg-rose-600' },
                { underline: 'bg-amber-500', badge: '', badgeColor: '' },
                { underline: 'bg-rose-500', badge: '', badgeColor: '' },
                { underline: 'bg-emerald-500', badge: 'جديد', badgeColor: 'bg-emerald-600' },
                { underline: 'bg-blue-500', badge: '', badgeColor: '' },
              ];
              const color = colors[idx % colors.length];

              return (
                <div
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer w-44 shrink-0 flex flex-col hover:shadow-md transition active:scale-98 relative"
                >
                  {color.badge && (
                    <div
                      className={`absolute top-3 right-0 ${color.badgeColor} text-white text-[10px] font-black px-3 py-1 rounded-l-lg z-10 shadow`}
                    >
                      {color.badge}
                    </div>
                  )}
                  <div className="h-32 overflow-hidden bg-slate-50 flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <h6 className="text-xs font-black text-slate-800 truncate">{product.name}</h6>
                    <div className={`mx-auto mt-2 h-1 w-12 ${color.underline} rounded-full`}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* === All Products Grid === */}
        <div>
          <h5 className="text-sm font-black text-slate-800 mb-3">
            {language === 'ar' ? 'كل المنتجات' : 'All Products'}
          </h5>
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition duration-300 border border-gray-100 cursor-pointer flex flex-col group"
              >
                <div className="relative h-28 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/55 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                    <span>{product.rating}</span>
                  </div>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h6 className="font-extrabold text-xs text-gray-800 line-clamp-1">{product.name}</h6>
                    <p className="text-[10px] text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-50">
                    <span className="text-xs font-black" style={{ color: '#c92e2e' }}>
                      {language === 'ar' ? toArabicNumerals(product.basePrice) : product.basePrice} {t.currency}
                    </span>
                    <div className="flex items-center gap-1 text-[9px] text-gray-500">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{language === 'ar' ? toArabicNumerals(product.prepTime) : product.prepTime} {language === 'ar' ? 'د' : 'min'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === Address Modal === */}
      <AddressModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSave={(addr) => {
          setCurrentAddress(addr);
        }}
        initialArea={currentAddress.area}
      />
    </div>
  );
};
