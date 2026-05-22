import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  BarChart3,
  Users,
  Pizza as PizzaIcon,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu as MenuIcon,
  X,
  ChevronDown,
  Clock,
  Radio,
} from 'lucide-react';

export type AdminView = 'dashboard' | 'live-orders' | 'orders' | 'reports' | 'customers' | 'menu' | 'hours' | 'settings';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentView: AdminView;
  onChangeView: (view: AdminView) => void;
  onExitAdmin: () => void;
  notifications: number;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  currentView,
  onChangeView,
  onExitAdmin,
  notifications,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'live-orders', label: '🔴 الطلبات المباشرة', icon: Radio, badge: notifications, highlight: true },
    { id: 'orders', label: 'كل الأوردرات', icon: ShoppingBag },
    { id: 'reports', label: 'تقارير المبيعات', icon: BarChart3 },
    { id: 'customers', label: 'قاعدة العملاء', icon: Users },
    { id: 'menu', label: 'إدارة القائمة', icon: PizzaIcon },
    { id: 'hours', label: 'مواعيد العمل', icon: Clock },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex" dir="rtl">
      {/* Sidebar (Desktop always visible, mobile toggled) */}
      <aside
        className={`fixed lg:static inset-y-0 right-0 z-50 w-64 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'linear-gradient(180deg, #7A1F2B 0%, #4a1018 100%)' }}
      >
        {/* Logo Block */}
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <img
            src="/logo-elwesam.png"
            alt="الوسام"
            className="w-12 h-12 rounded-xl ring-2 ring-amber-300 shadow-lg"
          />
          <div>
            <h1 className="text-white font-black text-lg">مطعم الوسام</h1>
            <p className="text-amber-200 text-[10px] font-bold">لوحة تحكم الإدارة</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden mr-auto text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id as AdminView);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold ${
                  isActive
                    ? 'bg-white text-[#7A1F2B] shadow-lg'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="flex-1 text-right">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="bg-amber-400 text-[#7A1F2B] text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer of sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10">
          <button
            onClick={onExitAdmin}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-amber-200 hover:bg-white/10 hover:text-white transition text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            <span>الخروج إلى تطبيق العميل</span>
          </button>
          <p className="text-center text-amber-200/60 text-[9px] mt-2">
            v1.0.0 © 2026 مطعم الوسام
          </p>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -m-2 text-slate-700"
            >
              <MenuIcon className="w-5 h-5" />
            </button>

            {/* Search bar */}
            <div className="relative max-w-md w-full">
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن طلب أو عميل أو منتج..."
                className="w-full pr-10 pl-3 py-2 bg-slate-100 border-0 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfile(false);
                }}
                className="relative p-2 rounded-xl hover:bg-slate-100 transition"
              >
                <Bell className="w-5 h-5 text-slate-700" />
                {notifications > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                    {notifications}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                  <div className="p-3 border-b border-slate-100 bg-slate-50">
                    <h6 className="font-black text-xs text-slate-800">الإشعارات الجديدة</h6>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer">
                        <p className="text-xs font-bold text-slate-800">طلب جديد #ORD-1000{i + 5}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">من {['أحمد', 'فاطمة', 'محمد'][i - 1]} • منذ {i * 3} دقائق</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 p-1 hover:bg-slate-100 rounded-xl transition"
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-xs"
                  style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                >
                  ع.ح
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-slate-800">الحاج عزت</p>
                  <p className="text-[9px] text-slate-500">المدير العام</p>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {showProfile && (
                <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                  <div className="p-3 border-b border-slate-100">
                    <p className="font-bold text-xs text-slate-800">الحاج عزت محمد</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">المدير العام والمؤسس</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => onChangeView('settings')}
                      className="w-full text-right px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-lg"
                    >
                      إعدادات الحساب
                    </button>
                    <button
                      onClick={onExitAdmin}
                      className="w-full text-right px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg font-bold"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
