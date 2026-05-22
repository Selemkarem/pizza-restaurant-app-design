/**
 * App.tsx - Customer App Entry Point
 *
 * هذا هو التطبيق الوحيد - تطبيق العميل
 * المدير يدخل من جوّاه عبر الشريط الجانبي (Side Drawer)
 */

import { useState, useEffect, useRef } from 'react';
import { PhoneFrame } from './components/PhoneFrame';
import { Auth } from './components/Auth';
import { Home } from './components/Home';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { OrderTracking } from './components/OrderTracking';
import { Profile } from './components/Profile';
import { StoreClosedModal } from './components/StoreClosedModal';
import { SideDrawer, DrawerNavItem } from './components/SideDrawer';
import { BottomNav, BottomNavTab } from './components/BottomNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  OffersPage,
  SearchPage,
  FavoritesPage,
  FAQPage,
  SupportPage,
  RatingPage,
} from './components/SimplePages';
import { PastOrdersPage } from './components/PastOrdersPage';
import { CustomerComplaintForm } from './components/CustomerComplaintForm';
import { AdminApp } from './admin/AdminApp';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { I18nProvider } from './i18n/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { NotificationToast } from './components/NotificationToast';
import { CartFlyAnimationProvider } from './components/CartFlyAnimation';
import { ConfettiEffect } from './components/MozzarellaLoader';
import { getStoreStatus } from './data/storeSettings';
import { getOrderStatusNotification } from './utils/notifications';
import {
  registerServiceWorker,
  sendPushNotification,
  vibratePhone,
  orderNotificationTemplates,
} from './utils/pushNotifications';
import { Product, CartItem, Order, User } from './types';

type AppMode = 'customer' | 'admin';

// === Outer App: Providers ===
function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppDataProvider>
          <NotificationProvider>
            <CartFlyAnimationProvider>
              <AppContent />
            </CartFlyAnimationProvider>
          </NotificationProvider>
        </AppDataProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

// === Inner App Content ===
function AppContent() {
  const { storeSettings, addCustomerOrder, adminOrders, registerOrUpdateCustomer, recordCustomerOrder, addOrderToHistory } = useAppData();
  const { notifications, addNotification, dismissNotification, unreadCount } = useNotifications();

  const [appMode, setAppMode] = useState<AppMode>('customer');
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<
    | 'home'
    | 'pizza-detail'
    | 'cart'
    | 'order-tracking'
    | 'profile'
    | 'past-orders'
    | 'offers'
    | 'search'
    | 'favorites'
    | 'faq'
    | 'support'
    | 'rate'
  >('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [showClosedModal, setShowClosedModal] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomNavTab>('menu');
  const [showWelcome, setShowWelcome] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [lastNotifiedStatus, setLastNotifiedStatus] = useState<string>('');

  // === Secret Admin Access State ===
  const [logoTapCount, setLogoTapCount] = useState(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showSecretPrompt, setShowSecretPrompt] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [secretError, setSecretError] = useState('');

  // === URL-based admin access (?admin=true) ===
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true' || window.location.hash === '#admin') {
      setAppMode('admin');
    }
  }, []);

  // === Keyboard shortcut: Ctrl+Shift+A ===
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        setShowSecretPrompt(true);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // === Secret logo tap (7 taps) ===
  const handleSecretLogoTap = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    const newCount = logoTapCount + 1;
    setLogoTapCount(newCount);

    if (newCount >= 7) {
      setLogoTapCount(0);
      setShowSecretPrompt(true);
      return;
    }
    tapTimerRef.current = setTimeout(() => setLogoTapCount(0), 2000);
  };

  const handleVerifySecretCode = () => {
    if (secretCode === '2012' || secretCode === '1234') {
      setShowSecretPrompt(false);
      setSecretCode('');
      setSecretError('');
      setAppMode('admin');
    } else {
      setSecretError('الرمز السري غير صحيح');
    }
  };

  // Register service worker
  useEffect(() => {
    registerServiceWorker().catch(() => {});
  }, []);

  // Auto-show "store closed" modal
  useEffect(() => {
    if (user && currentView === 'home') {
      const status = getStoreStatus(storeSettings);
      if (!status.isOpen) setShowClosedModal(true);
    }
  }, [user, currentView, storeSettings]);

  // Track order status changes for notifications
  useEffect(() => {
    if (!currentOrder || !user) return;
    const liveOrder = adminOrders.find((o) => o.id === currentOrder.id);
    if (!liveOrder) return;

    const newStatus = liveOrder.status;
    if (newStatus !== lastNotifiedStatus && newStatus !== 'new') {
      const notif = getOrderStatusNotification(newStatus, currentOrder.id, false);
      addNotification(notif);

      let pushPayload;
      switch (newStatus) {
        case 'preparing':
          pushPayload = orderNotificationTemplates.orderPreparing(currentOrder.id);
          break;
        case 'baking':
          pushPayload = orderNotificationTemplates.orderBaking(currentOrder.id);
          break;
        case 'delivering':
          pushPayload = orderNotificationTemplates.orderDelivering(currentOrder.id, 'الكابتن خالد');
          vibratePhone([400, 200, 400, 200, 400]);
          break;
        case 'delivered':
          pushPayload = orderNotificationTemplates.orderDelivered(currentOrder.id);
          vibratePhone([200, 100, 200, 100, 200, 100, 400]);
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 3000);
          break;
      }
      if (pushPayload) {
        sendPushNotification(pushPayload).catch(() => {});
      }

      setLastNotifiedStatus(newStatus);
    }
  }, [adminOrders, currentOrder, user, lastNotifiedStatus, addNotification]);

  // === Auth Handling ===
  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
    setCurrentView('home');
    registerOrUpdateCustomer({
      name: userData.name,
      phone: userData.phone,
      email: userData.email,
      address: userData.savedAddresses?.[0] || 'لم يحدد عنوان بعد',
    });
  };

  const handleLogout = () => {
    setUser(null);
    setCart([]);
    setCurrentOrder(null);
    setCurrentView('home');
  };

  // === Cart Management ===
  const handleAddToCart = (newItem: CartItem) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === newItem.id);
      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingIndex].quantity += newItem.quantity;
        updatedCart[existingIndex].totalPrice += newItem.totalPrice;
        return updatedCart;
      }
      return [...prevCart, newItem];
    });
  };

  const handleUpdateQuantity = (id: string, newQty: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === id) {
          const singlePrice = item.totalPrice / item.quantity;
          return { ...item, quantity: newQty, totalPrice: singlePrice * newQty };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const handlePlaceOrder = (order: Order) => {
    const status = getStoreStatus(storeSettings);
    if (!status.isOpen) {
      setShowClosedModal(true);
      return;
    }

    setCurrentOrder(order);
    setCart([]);
    if (user) {
      setUser({ ...user, points: user.points + Math.round(order.subtotal / 2) });

      // Push to shared admin orders state (so admin can see and manage)
      addCustomerOrder({
        id: order.id,
        customerName: user.name,
        customerPhone: user.phone,
        items: order.items.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          price: item.totalPrice / item.quantity,
        })),
        total: order.total,
        paymentMethod: order.paymentMethod,
        status: 'new',
        address: order.deliveryAddress,
        branch: 'فرع المعادي الرئيسي',
        createdAt: new Date().toISOString(),
      });

      // Save in customer's history
      addOrderToHistory({
        id: order.id,
        date: new Date().toISOString(),
        items: order.items.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          price: Math.round(item.totalPrice / item.quantity),
          notes: item.notes,
        })),
        total: order.total,
        status: 'pending',
        paymentMethod: order.paymentMethod,
        deliveryAddress: order.deliveryAddress,
        customerPhone: user.phone,
      });

      // Update customer record
      registerOrUpdateCustomer({
        name: user.name,
        phone: user.phone,
        email: user.email,
        address: order.deliveryAddress,
      });
      recordCustomerOrder(user.phone, order.total);

      // Notifications
      addNotification({
        type: 'order-new',
        title: '✅ تم استلام طلبك بنجاح!',
        message: `طلبك رقم ${order.id.slice(-6)} الآن في الإدارة`,
        icon: '✅',
      });

      sendPushNotification(orderNotificationTemplates.orderConfirmed(order.id)).catch(() => {});
      vibratePhone([200, 100, 200]);

      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
      setLastNotifiedStatus('new');
    }
    setCurrentView('order-tracking');
  };

  // === Navigation ===
  const handleBack = () => {
    if (currentView === 'pizza-detail') {
      setCurrentView('home');
      setSelectedProduct(null);
    } else {
      setCurrentView('home');
      setBottomTab('menu');
    }
  };

  const handleDrawerNavigate = (item: DrawerNavItem) => {
    switch (item) {
      case 'track-order':
        if (currentOrder) setCurrentView('order-tracking');
        else setCurrentView('past-orders');
        break;
      case 'past-orders':
        setCurrentView('past-orders');
        break;
      case 'offers':
        setCurrentView('offers');
        setBottomTab('offers');
        break;
      case 'explore-menu':
        setCurrentView('home');
        setBottomTab('menu');
        break;
      case 'settings':
        setCurrentView('profile');
        break;
      case 'rate':
        setCurrentView('rate');
        break;
      case 'faq':
        setCurrentView('faq');
        break;
      case 'support':
        setCurrentView('support');
        break;
      case 'complaint':
        setShowComplaintForm(true);
        break;
      case 'admin':
        // Open admin panel from within the app
        setAppMode('admin');
        break;
    }
  };

  const handleBottomNavChange = (tab: BottomNavTab) => {
    setBottomTab(tab);
    switch (tab) {
      case 'menu': setCurrentView('home'); break;
      case 'search': setCurrentView('search'); break;
      case 'offers': setCurrentView('offers'); break;
      case 'favorites': setCurrentView('favorites'); break;
      case 'cart': setCurrentView('cart'); break;
    }
  };

  const getHeaderTitle = () => {
    if (!user) return 'تسجيل الدخول';
    switch (currentView) {
      case 'home': return 'مطعم الوسام';
      case 'pizza-detail': return selectedProduct?.name || 'تفاصيل المنتج';
      case 'cart': return 'سلة الطلبات';
      case 'order-tracking': return 'متابعة التوصيل';
      case 'profile': return 'الإعدادات';
      case 'past-orders': return 'الطلبات السابقة';
      case 'offers': return 'العروض';
      case 'search': return 'البحث';
      case 'favorites': return 'المفضلة';
      case 'faq': return 'الأسئلة المتداولة';
      case 'support': return 'الدعم والمساعدة';
      case 'rate': return 'تقييم الخدمة';
      default: return 'مطعم الوسام';
    }
  };

  // === Render Customer Content ===
  const renderContent = () => {
    if (showWelcome && !user) {
      return (
        <WelcomeScreen
          onContinueToLogin={() => setShowWelcome(false)}
          onSkipLogin={() => {
            setUser({
              name: 'ضيف',
              phone: '01000000000',
              email: 'guest@elwesam.com',
              points: 0,
              savedAddresses: ['القاهرة، حي المعادي'],
            });
            setShowWelcome(false);
          }}
        />
      );
    }

    if (!user) return <Auth onAuthSuccess={handleAuthSuccess} />;

    switch (currentView) {
      case 'home':
        return (
          <Home
            user={user}
            onSelectProduct={(p) => { setSelectedProduct(p); setCurrentView('pizza-detail'); }}
            cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
            onGoToCart={() => setCurrentView('cart')}
            onGoToProfile={() => setCurrentView('profile')}
            onMenuClick={() => setDrawerOpen(true)}
            onNotificationsClick={() => alert(`لديك ${unreadCount} إشعار`)}
            unreadNotifications={unreadCount}
          />
        );
      case 'pizza-detail':
        if (!selectedProduct) return null;
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={() => { setCurrentView('home'); setSelectedProduct(null); }}
            onAddToCart={handleAddToCart}
          />
        );
      case 'cart':
        return (
          <Cart
            cartItems={cart}
            user={user}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onPlaceOrder={handlePlaceOrder}
            onBackToMenu={() => setCurrentView('home')}
          />
        );
      case 'order-tracking': {
        if (!currentOrder) return null;
        const liveAdminOrder = adminOrders.find((o) => o.id === currentOrder.id);
        const liveStatus = liveAdminOrder?.status;
        const syncedOrder: Order = {
          ...currentOrder,
          status:
            liveStatus === 'new' ? 'pending' :
            liveStatus === 'preparing' ? 'preparing' :
            liveStatus === 'baking' ? 'baking' :
            liveStatus === 'delivering' ? 'delivering' :
            liveStatus === 'delivered' ? 'delivered' :
            currentOrder.status,
        };
        return (
          <OrderTracking
            order={syncedOrder}
            onNewOrder={() => { setCurrentOrder(null); setCurrentView('home'); }}
          />
        );
      }
      case 'profile':
        return (
          <Profile
            user={user}
            onLogout={handleLogout}
            onUpdateAddresses={(newAddresses) =>
              setUser((prev) => prev ? { ...prev, savedAddresses: newAddresses } : null)
            }
            onBack={() => setCurrentView('home')}
          />
        );
      case 'past-orders': return <PastOrdersPage user={user} />;
      case 'offers': return <OffersPage />;
      case 'search':
        return <SearchPage onSelectProduct={(p) => { setSelectedProduct(p); setCurrentView('pizza-detail'); }} />;
      case 'favorites':
        return <FavoritesPage onSelectProduct={(p) => { setSelectedProduct(p); setCurrentView('pizza-detail'); }} />;
      case 'faq': return <FAQPage />;
      case 'support': return <SupportPage />;
      case 'rate': return <RatingPage />;
    }
  };

  const showBottomNav = user && !['pizza-detail', 'cart', 'order-tracking'].includes(currentView);

  // === Admin App Mode ===
  if (appMode === 'admin') {
    return <AdminApp onExitToCustomer={() => setAppMode('customer')} />;
  }

  // === Customer App ===
  return (
    <>
      <PhoneFrame
        title={getHeaderTitle()}
        showBack={!!user && currentView !== 'home'}
        showMenu={false}
        onMenuClick={() => setDrawerOpen(true)}
        onBack={handleBack}
        onSecretTap={handleSecretLogoTap}
        showHeader={(!showWelcome && !!user) && currentView !== 'home'}
        bottomNav={
          showBottomNav ? (
            <BottomNav
              activeTab={bottomTab}
              onChangeTab={handleBottomNavChange}
              cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
            />
          ) : undefined
        }
        sideDrawer={
          user ? (
            <SideDrawer
              isOpen={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              user={user}
              onNavigate={handleDrawerNavigate}
              onLogout={handleLogout}
            />
          ) : undefined
        }
      >
        {renderContent()}

        <NotificationToast notifications={notifications} onDismiss={dismissNotification} />
        {showConfetti && <ConfettiEffect count={40} />}
      </PhoneFrame>

      {/* Store Closed Modal */}
      {showClosedModal && user && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center pointer-events-none">
          <div className="relative max-w-[412px] w-full h-[840px] pointer-events-auto">
            <StoreClosedModal
              status={getStoreStatus(storeSettings)}
              onClose={() => setShowClosedModal(false)}
              onScheduleForLater={() => setCurrentView('home')}
            />
          </div>
        </div>
      )}

      {/* Complaint Form */}
      {showComplaintForm && user && (
        <CustomerComplaintForm
          user={user}
          onClose={() => setShowComplaintForm(false)}
        />
      )}

      {/* Tap counter feedback (subtle hint after 3 taps) */}
      {logoTapCount >= 3 && logoTapCount < 7 && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-black/80 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg animate-pulse">
          استمر... {7 - logoTapCount} نقرات متبقية
        </div>
      )}

      {/* Secret PIN Modal for Admin Access */}
      {showSecretPrompt && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
          onClick={() => {
            setShowSecretPrompt(false);
            setSecretCode('');
            setSecretError('');
          }}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <div className="text-center mb-4">
              <div
                className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white text-3xl mb-3 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                🔐
              </div>
              <h3 className="text-lg font-black text-slate-800">دخول الإدارة</h3>
              <p className="text-xs text-slate-500 mt-1">أدخل الرمز السري للموظفين</p>
            </div>

            <input
              type="password"
              maxLength={6}
              placeholder="••••"
              value={secretCode}
              onChange={(e) => {
                setSecretCode(e.target.value.replace(/\D/g, ''));
                setSecretError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifySecretCode()}
              autoFocus
              className="w-full text-center text-2xl tracking-[0.5em] font-black py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-[#7A1F2B] bg-slate-50"
            />

            {secretError && (
              <p className="text-red-500 text-xs font-bold text-center mt-2">{secretError}</p>
            )}

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setShowSecretPrompt(false);
                  setSecretCode('');
                  setSecretError('');
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                إلغاء
              </button>
              <button
                onClick={handleVerifySecretCode}
                className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold transition active:scale-95"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                دخول
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
