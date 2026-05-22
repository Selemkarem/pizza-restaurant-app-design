import React, { useMemo, useState } from 'react';
import {
  Bell,
  Menu as MenuIcon,
  Package,
  TrendingUp,
  Clock,
  ArrowLeft,
  Users,
  Pizza,
  Radio,
  Folder,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { SalesDetailPage } from './SalesDetailPage';
import { CustomersMobilePage } from './CustomersMobilePage';
import { LiveOrdersMobilePage } from './LiveOrdersMobilePage';
import { MenuMobilePage } from './MenuMobilePage';

interface AdminMobileDashboardProps {
  onExitToCustomer: () => void;
  onOpenDrawer: () => void;
}

export const AdminMobileDashboard: React.FC<AdminMobileDashboardProps> = ({
  onExitToCustomer,
  onOpenDrawer,
}) => {
  const { adminOrders: orders, customers } = useAppData();
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'sales' | 'customers' | 'orders' | 'menu'>('dashboard');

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

    return {
      todayRevenue,
      todayOrdersCount: todayOrders.length,
      inProgressCount: inProgress.length,
      lastOrderTime,
      newOrdersCount,
    };
  }, [orders]);

  // === Page Routing ===
  if (currentPage === 'sales') {
    return <SalesDetailPage orders={orders} onBack={() => setCurrentPage('dashboard')} />;
  }
  if (currentPage === 'customers') {
    return <CustomersMobilePage orders={orders} onBack={() => setCurrentPage('dashboard')} />;
  }
  if (currentPage === 'orders') {
    return <LiveOrdersMobilePage onBack={() => setCurrentPage('dashboard')} />;
  }
  if (currentPage === 'menu') {
    return <MenuMobilePage onBack={() => setCurrentPage('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* === Burgundy Hero Header (Compact) === */}
      <div
        className="text-white px-3 pt-3 pb-5 relative overflow-hidden shrink-0"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 50%, #4a1018 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <button
            onClick={onOpenDrawer}
            className="w-9 h-9 bg-white rounded-xl shadow flex items-center justify-center hover:bg-slate-50 active:scale-95 transition shrink-0"
          >
            <MenuIcon className="w-4 h-4 text-slate-800" strokeWidth={2.5} />
          </button>

          <div className="text-center flex-1 min-w-0">
            <p className="text-[9px] text-amber-200 font-bold">لوحة تحكم الإدارة</p>
            <h1 className="text-sm font-black leading-tight truncate">
              متابعة أوردرات الوسام
            </h1>
          </div>

          <button className="w-9 h-9 bg-white rounded-xl shadow flex items-center justify-center hover:bg-slate-50 active:scale-95 transition relative shrink-0">
            <Bell className="w-4 h-4 text-slate-800" strokeWidth={2.5} />
            {todayStats.newOrdersCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                {todayStats.newOrdersCount}
              </span>
            )}
          </button>
        </div>

        {/* Last Order Time Banner */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl px-3 py-1.5 flex items-center justify-between mb-3 border border-white/20">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-amber-200" />
            <span className="text-[10px] text-amber-100 font-bold">آخر طلب اليوم:</span>
          </div>
          <span className="text-xs font-black">{todayStats.lastOrderTime}</span>
        </div>

        {/* === 4 KPI Cards (2x2 Grid) - Compact === */}
        <div className="grid grid-cols-2 gap-2 relative z-10">
          {/* Today Sales - CLICKABLE */}
          <KPICard
            icon={TrendingUp}
            iconBg="bg-gradient-to-br from-orange-500 to-orange-600"
            label="مبيعات اليوم"
            value={`${todayStats.todayRevenue.toLocaleString()}`}
            unit="ج.م"
            onClick={() => setCurrentPage('sales')}
            tapHint="اضغط للتفاصيل ←"
          />

          {/* Total Orders Today */}
          <KPICard
            icon={Package}
            iconBg="bg-gradient-to-br from-purple-500 to-purple-600"
            label="عدد الأوردرات"
            value={`${todayStats.todayOrdersCount}`}
          />

          {/* Customers - CLICKABLE */}
          <KPICard
            icon={Users}
            iconBg="bg-gradient-to-br from-blue-500 to-blue-700"
            label="عدد العملاء"
            value={`${customers.length}`}
            onClick={() => setCurrentPage('customers')}
            tapHint="اضغط للقائمة ←"
          />

          {/* In Progress */}
          <KPICard
            icon={Clock}
            iconBg="bg-gradient-to-br from-amber-500 to-amber-600"
            label="قيد التنفيذ"
            value={`${todayStats.inProgressCount}`}
            highlight={todayStats.inProgressCount > 0}
          />
        </div>
      </div>

      {/* === Body: Quick Action Cards === */}
      <div className="flex-1 bg-white dark:bg-slate-900 -mt-3 rounded-t-3xl pt-4 pb-6 px-3 relative z-10 shadow-xl">
        {/* Title */}
        <div className="mb-3 text-center">
          <h2 className="text-sm font-black text-slate-800 dark:text-white">⚡ الإجراءات السريعة</h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            اختر القسم اللي تحب تدخل عليه
          </p>
        </div>

        {/* === BIG ACTION CARDS === */}
        <div className="space-y-2.5">
          {/* 🔴 Live Orders - BIG CARD (Full Width) */}
          <button
            onClick={() => setCurrentPage('orders')}
            className="w-full relative overflow-hidden rounded-2xl p-4 text-white shadow-lg active:scale-98 transition"
            style={{
              background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
              boxShadow: '0 10px 30px -8px rgba(122, 31, 43, 0.5)',
            }}
          >
            {/* Decorative */}
            <div className="absolute -top-6 -left-6 w-28 h-28 bg-amber-500/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-orange-500/20 rounded-full blur-2xl"></div>

            <div className="relative flex items-center justify-between gap-3">
              <div className="text-right flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
                  <p className="text-[10px] font-bold text-amber-200">مباشر الآن</p>
                </div>
                <h3 className="text-base font-black leading-tight">🔴 متابعة الأوردرات</h3>
                <p className="text-[10px] text-amber-100 mt-1">عرض الطلبات النشطة وإدارتها</p>
              </div>
              <div className="text-center bg-white/20 backdrop-blur rounded-2xl p-3 min-w-[75px] border border-white/30">
                <Radio className="w-5 h-5 mx-auto mb-1 text-white" />
                <p className="text-2xl font-black leading-none">{todayStats.inProgressCount}</p>
                <p className="text-[8px] text-amber-200 font-bold mt-0.5">طلب نشط</p>
              </div>
            </div>
          </button>

          {/* Menu Management + Categories (side by side) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setCurrentPage('menu')}
              className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-slate-100 dark:border-slate-700 text-center active:scale-95 transition hover:shadow-md hover:border-amber-300"
            >
              <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white mb-2 shadow">
                <Pizza className="w-5 h-5" />
              </div>
              <p className="text-xs font-black text-slate-800 dark:text-white">إدارة القائمة</p>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                إضافة / حذف منتجات
              </p>
            </button>

            <button
              onClick={() => setCurrentPage('menu')}
              className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-slate-100 dark:border-slate-700 text-center active:scale-95 transition hover:shadow-md hover:border-blue-300"
            >
              <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white mb-2 shadow">
                <Folder className="w-5 h-5" />
              </div>
              <p className="text-xs font-black text-slate-800 dark:text-white">الأقسام</p>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">إنشاء / تعديل</p>
            </button>
          </div>

          {/* Sales + Customers */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setCurrentPage('sales')}
              className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-slate-100 dark:border-slate-700 text-center active:scale-95 transition hover:shadow-md hover:border-emerald-300"
            >
              <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white mb-2 shadow">
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="text-xs font-black text-slate-800 dark:text-white">تقرير المبيعات</p>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">يومي / أسبوعي</p>
            </button>

            <button
              onClick={() => setCurrentPage('customers')}
              className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-slate-100 dark:border-slate-700 text-center active:scale-95 transition hover:shadow-md hover:border-purple-300"
            >
              <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white mb-2 shadow">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-xs font-black text-slate-800 dark:text-white">قاعدة العملاء</p>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">{customers.length} عميل</p>
            </button>
          </div>
        </div>

        {/* Exit to Customer App */}
        <button
          onClick={onExitToCustomer}
          className="w-full mt-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          العودة لتطبيق العميل
        </button>
      </div>
    </div>
  );
};

// === KPI Card Component ===
interface KPICardProps {
  icon: React.ElementType;
  iconBg: string;
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  onClick?: () => void;
  tapHint?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  icon: Icon,
  iconBg,
  label,
  value,
  unit,
  highlight,
  onClick,
  tapHint,
}) => {
  const isClickable = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!isClickable}
      className={`text-right bg-white/15 backdrop-blur-md rounded-xl p-2.5 border border-white/20 transition relative ${
        highlight ? 'ring-1 ring-amber-300 animate-pulse' : ''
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
      {tapHint && (
        <p className="text-[8px] text-amber-200/80 font-bold mt-1 leading-tight">{tapHint}</p>
      )}
    </button>
  );
};
