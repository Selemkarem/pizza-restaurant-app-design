import React, { useMemo, useState, useEffect } from 'react';
import {
  Bell,
  Package,
  TrendingUp,
  Clock,
  LogOut,
  Users,
  Pizza,
  Radio,
  MessageSquareWarning,
  Settings,
  BarChart3,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { SalesDetailPage } from '../admin/SalesDetailPage';
import { CustomersMobilePage } from '../admin/CustomersMobilePage';
import { LiveOrdersMobilePage } from '../admin/LiveOrdersMobilePage';
import { MenuMobilePage } from '../admin/MenuMobilePage';
import { ComplaintsPage } from './ComplaintsPage';
import { OffersManagementPage } from '../manager/OffersManagementPage';
import { SharedStateManager, Complaint } from '../sync/crossAppSync';

interface ManagerHomeProps {
  onLogout: () => void;
}

type Page = 'home' | 'orders' | 'sales' | 'customers' | 'menu' | 'complaints' | 'offers' | 'settings';

export const ManagerHome: React.FC<ManagerHomeProps> = ({ onLogout }) => {
  const { adminOrders: orders, customers, offers } = useAppData();
  const activeOffersCount = offers.filter((o) => o.isActive).length;
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [complaints, setComplaints] = useState<Complaint[]>(() =>
    SharedStateManager.load<Complaint[]>('complaints', [])
  );

  // Refresh complaints periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setComplaints(SharedStateManager.load<Complaint[]>('complaints', []));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // === Calculate Today's Stats ===
  const todayStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orders.filter((o) => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= today && o.status !== 'cancelled';
    });

    const inProgress = orders.filter((o) =>
      ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
    );

    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

    const lastOrder = todayOrders[0];
    const lastOrderTime = lastOrder
      ? new Date(lastOrder.createdAt).toLocaleTimeString('en-EG', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).replace('AM', 'ص').replace('PM', 'م')
      : '—';

    const newOrdersCount = orders.filter((o) => o.status === 'new').length;
    const openComplaints = complaints.filter((c) => c.status === 'new' || c.status === 'in-progress').length;

    return {
      todayRevenue,
      todayOrdersCount: todayOrders.length,
      inProgressCount: inProgress.length,
      lastOrderTime,
      newOrdersCount,
      openComplaints,
    };
  }, [orders, complaints]);

  // === Page Routing ===
  if (currentPage === 'orders') {
    return <LiveOrdersMobilePage onBack={() => setCurrentPage('home')} />;
  }
  if (currentPage === 'sales') {
    return <SalesDetailPage orders={orders} onBack={() => setCurrentPage('home')} />;
  }
  if (currentPage === 'customers') {
    return <CustomersMobilePage orders={orders} onBack={() => setCurrentPage('home')} />;
  }
  if (currentPage === 'menu') {
    return <MenuMobilePage onBack={() => setCurrentPage('home')} />;
  }
  if (currentPage === 'complaints') {
    return <ComplaintsPage onBack={() => setCurrentPage('home')} />;
  }
  if (currentPage === 'offers') {
    return <OffersManagementPage onBack={() => setCurrentPage('home')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* === Header === */}
      <div
        className="text-white px-4 pt-4 pb-6 relative overflow-hidden shrink-0"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 50%, #4a1018 100%)',
          borderBottomLeftRadius: '28px',
          borderBottomRightRadius: '28px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <img
              src="/logo-elwesam.png"
              alt="مطعم الوسام"
              className="w-10 h-10 rounded-xl shadow-lg ring-2 ring-amber-300"
            />
            <div>
              <p className="text-[9px] text-amber-200 font-bold">تطبيق إدارة المطعم</p>
              <h1 className="text-base font-black">مطعم الوسام</h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Notifications badge */}
            <button className="w-9 h-9 bg-white rounded-xl shadow flex items-center justify-center relative">
              <Bell className="w-4 h-4 text-slate-800" />
              {todayStats.newOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                  {todayStats.newOrdersCount}
                </span>
              )}
            </button>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="w-9 h-9 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/25 active:scale-95 transition"
              title="تسجيل خروج"
            >
              <LogOut className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Welcome */}
        <div className="mb-3 relative z-10">
          <p className="text-amber-200 text-xs font-bold">مرحباً، الحاج عزت 👋</p>
          <p className="text-[10px] text-amber-100 mt-0.5">
            🕐 آخر طلب اليوم: <span className="font-black">{todayStats.lastOrderTime}</span>
          </p>
        </div>

        {/* === Stats Cards === */}
        <div className="grid grid-cols-2 gap-2 relative z-10">
          <StatCard
            icon={TrendingUp}
            iconBg="bg-gradient-to-br from-orange-500 to-orange-600"
            label="مبيعات اليوم"
            value={`${todayStats.todayRevenue.toLocaleString()}`}
            unit="ج.م"
            onClick={() => setCurrentPage('sales')}
          />
          <StatCard
            icon={Package}
            iconBg="bg-gradient-to-br from-blue-500 to-blue-700"
            label="أوردرات اليوم"
            value={`${todayStats.todayOrdersCount}`}
          />
          <StatCard
            icon={Clock}
            iconBg="bg-gradient-to-br from-amber-500 to-amber-600"
            label="قيد التنفيذ"
            value={`${todayStats.inProgressCount}`}
            highlight={todayStats.inProgressCount > 0}
          />
          <StatCard
            icon={Users}
            iconBg="bg-gradient-to-br from-purple-500 to-purple-700"
            label="عدد العملاء"
            value={`${customers.length}`}
            onClick={() => setCurrentPage('customers')}
          />
        </div>
      </div>

      {/* === Body: Action Cards === */}
      <div className="flex-1 bg-white dark:bg-slate-900 -mt-3 rounded-t-3xl pt-4 pb-6 px-3 relative z-10 shadow-xl">
        <div className="text-center mb-3">
          <h2 className="text-sm font-black text-slate-800 dark:text-white">⚡ مركز التحكم</h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            كل ما تحتاجه لإدارة المطعم في مكان واحد
          </p>
        </div>

        <div className="space-y-2.5">
          {/* 🔴 Live Orders (Big Card) */}
          <ActionCard
            onClick={() => setCurrentPage('orders')}
            title="🔴 متابعة الأوردرات المباشرة"
            subtitle="عرض الطلبات النشطة وإدارتها"
            badge={todayStats.inProgressCount}
            badgeLabel="نشط"
            icon={Radio}
            primary
            pulse={todayStats.newOrdersCount > 0}
          />

          {/* Two row grid */}
          <div className="grid grid-cols-2 gap-2">
            <SmallActionCard
              icon={Pizza}
              label="إدارة القائمة"
              sublabel="منتجات / أقسام"
              color="from-amber-500 to-orange-600"
              onClick={() => setCurrentPage('menu')}
            />
            <SmallActionCard
              icon={ShoppingBag}
              label="جميع الأوردرات"
              sublabel={`${orders.length} طلب`}
              color="from-blue-500 to-blue-700"
              onClick={() => setCurrentPage('orders')}
            />

            <SmallActionCard
              icon={BarChart3}
              label="تقارير المبيعات"
              sublabel="يومي / أسبوعي"
              color="from-emerald-500 to-teal-700"
              onClick={() => setCurrentPage('sales')}
            />
            <SmallActionCard
              icon={Users}
              label="قاعدة العملاء"
              sublabel={`${customers.length} عميل`}
              color="from-purple-500 to-purple-700"
              onClick={() => setCurrentPage('customers')}
            />

            {/* Complaints */}
            <SmallActionCard
              icon={MessageSquareWarning}
              label="الشكاوي"
              sublabel={
                todayStats.openComplaints > 0
                  ? `${todayStats.openComplaints} شكوى مفتوحة`
                  : 'لا شكاوي'
              }
              color="from-red-500 to-red-700"
              onClick={() => setCurrentPage('complaints')}
              highlight={todayStats.openComplaints > 0}
            />

            {/* Offers Management */}
            <SmallActionCard
              icon={Tag}
              label="🎁 إدارة العروض"
              sublabel={`${activeOffersCount} عرض نشط`}
              color="from-amber-500 to-orange-600"
              onClick={() => setCurrentPage('offers')}
            />

            <SmallActionCard
              icon={Settings}
              label="الإعدادات"
              sublabel="مواعيد العمل"
              color="from-slate-500 to-slate-700"
              onClick={() => alert('قريباً')}
            />
          </div>
        </div>

        {/* === Sync Status === */}
        <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-3 flex items-center gap-2">
          <div className="relative">
            <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
            <div className="absolute inset-0 w-3 h-3 bg-emerald-500 rounded-full animate-ping opacity-75"></div>
          </div>
          <div className="flex-1">
            <p className="text-xs font-black text-emerald-900 dark:text-emerald-300">
              🔗 متصل بتطبيق العميل
            </p>
            <p className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
              تستقبل كل الأوردرات والشكاوي بشكل مباشر
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// === Stat Card ===
const StatCard: React.FC<{
  icon: React.ElementType;
  iconBg: string;
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  onClick?: () => void;
}> = ({ icon: Icon, iconBg, label, value, unit, highlight, onClick }) => {
  const isClickable = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!isClickable}
      className={`text-right bg-white/15 backdrop-blur-md rounded-xl p-2.5 border border-white/20 transition relative ${
        highlight ? 'ring-2 ring-amber-300 animate-pulse' : ''
      } ${isClickable ? 'hover:bg-white/25 active:scale-95 cursor-pointer' : 'cursor-default'}`}
    >
      <div className={`w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center shadow mb-2`}>
        <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
      </div>
      <p className="text-[10px] text-amber-100 font-bold mb-0.5 leading-tight">{label}</p>
      <div className="flex items-baseline gap-1">
        <p className="text-lg font-black text-white leading-none">{value}</p>
        {unit && <p className="text-[10px] text-amber-200 font-bold">{unit}</p>}
      </div>
    </button>
  );
};

// === Action Card (Big) ===
const ActionCard: React.FC<{
  onClick: () => void;
  title: string;
  subtitle: string;
  badge: number;
  badgeLabel: string;
  icon: React.ElementType;
  primary?: boolean;
  pulse?: boolean;
}> = ({ onClick, title, subtitle, badge, badgeLabel, icon: Icon, primary, pulse }) => (
  <button
    onClick={onClick}
    className={`w-full relative overflow-hidden rounded-2xl p-4 text-white shadow-lg active:scale-98 transition ${
      pulse ? 'ring-2 ring-amber-300 animate-pulse' : ''
    }`}
    style={{
      background: primary
        ? 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)'
        : 'linear-gradient(135deg, #475569 0%, #1e293b 100%)',
      boxShadow: '0 10px 30px -8px rgba(122, 31, 43, 0.5)',
    }}
  >
    <div className="absolute -top-6 -left-6 w-28 h-28 bg-amber-500/20 rounded-full blur-2xl"></div>
    <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-orange-500/20 rounded-full blur-2xl"></div>

    <div className="relative flex items-center justify-between gap-3">
      <div className="text-right flex-1">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
          <p className="text-[10px] font-bold text-amber-200">مباشر الآن</p>
        </div>
        <h3 className="text-base font-black leading-tight">{title}</h3>
        <p className="text-[10px] text-amber-100 mt-1">{subtitle}</p>
      </div>
      <div className="text-center bg-white/20 backdrop-blur rounded-2xl p-3 min-w-[75px] border border-white/30">
        <Icon className="w-5 h-5 mx-auto mb-1 text-white" />
        <p className="text-2xl font-black leading-none">{badge}</p>
        <p className="text-[8px] text-amber-200 font-bold mt-0.5">{badgeLabel}</p>
      </div>
    </div>
  </button>
);

// === Small Action Card ===
const SmallActionCard: React.FC<{
  icon: React.ElementType;
  label: string;
  sublabel: string;
  color: string;
  onClick: () => void;
  highlight?: boolean;
}> = ({ icon: Icon, label, sublabel, color, onClick, highlight }) => (
  <button
    onClick={onClick}
    className={`bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 ${
      highlight
        ? 'border-red-300 dark:border-red-700 ring-2 ring-red-100 dark:ring-red-900/50 animate-pulse'
        : 'border-slate-100 dark:border-slate-700'
    } text-center active:scale-95 transition hover:shadow-md`}
  >
    <div
      className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-2 shadow`}
    >
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-xs font-black text-slate-800 dark:text-white">{label}</p>
    <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>
  </button>
);
