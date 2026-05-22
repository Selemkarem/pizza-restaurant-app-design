import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Receipt,
  ShoppingBag,
  CreditCard,
  Bike,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

type PeriodType = 'today' | 'week' | 'month' | 'all';

interface SalesDetailPageProps {
  orders: AdminOrder[];
  onBack: () => void;
}

export const SalesDetailPage: React.FC<SalesDetailPageProps> = ({ orders, onBack }) => {
  const [period, setPeriod] = useState<PeriodType>('today');

  // Filter orders by period
  const filteredOrders = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    if (period === 'all') return validOrders;

    const cutoff = new Date();
    if (period === 'today') {
      cutoff.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      cutoff.setDate(cutoff.getDate() - 7);
    } else if (period === 'month') {
      cutoff.setDate(cutoff.getDate() - 30);
    }
    return validOrders.filter((o) => new Date(o.createdAt) >= cutoff);
  }, [orders, period]);

  // Calculate stats
  const stats = useMemo(() => {
    const revenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = filteredOrders.length;
    const avgOrder = orderCount ? Math.round(revenue / orderCount) : 0;
    const deliveryCount = filteredOrders.filter((o) => !o.address.includes('استلام')).length;
    const pickupCount = orderCount - deliveryCount;
    const cashPayments = filteredOrders.filter((o) => o.paymentMethod === 'cash').length;
    const electronicPayments = orderCount - cashPayments;

    return {
      revenue,
      orderCount,
      avgOrder,
      deliveryCount,
      pickupCount,
      cashPayments,
      electronicPayments,
    };
  }, [filteredOrders]);

  // Compare with previous period
  const comparison = useMemo(() => {
    if (period === 'all') return null;
    const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
    const prevStart = new Date();
    prevStart.setDate(prevStart.getDate() - days * 2);
    const prevEnd = new Date();
    prevEnd.setDate(prevEnd.getDate() - days);

    const prevOrders = orders.filter(
      (o) =>
        o.status !== 'cancelled' &&
        new Date(o.createdAt) >= prevStart &&
        new Date(o.createdAt) < prevEnd
    );
    const prevRevenue = prevOrders.reduce((sum, o) => sum + o.total, 0);
    const change = prevRevenue ? Math.round(((stats.revenue - prevRevenue) / prevRevenue) * 100) : 0;
    return { prevRevenue, change };
  }, [orders, period, stats.revenue]);

  // Chart data
  const chartData = useMemo(() => {
    if (period === 'today') {
      // Hourly breakdown for today
      const hours: { [h: number]: number } = {};
      for (let i = 0; i < 24; i++) hours[i] = 0;
      filteredOrders.forEach((o) => {
        const h = new Date(o.createdAt).getHours();
        hours[h] = (hours[h] || 0) + o.total;
      });
      return Object.entries(hours).map(([hour, revenue]) => ({
        label: `${hour}:00`,
        revenue,
      }));
    } else {
      // Daily breakdown
      const days: { [day: string]: number } = {};
      filteredOrders.forEach((o) => {
        const day = new Date(o.createdAt).toLocaleDateString('en-EG', {
          day: '2-digit',
          month: 'short',
        });
        days[day] = (days[day] || 0) + o.total;
      });
      return Object.entries(days)
        .map(([label, revenue]) => ({ label, revenue }))
        .reverse();
    }
  }, [filteredOrders, period]);

  const periodLabels = {
    today: 'اليوم',
    week: 'هذا الأسبوع',
    month: 'هذا الشهر',
    all: 'كل الفترات',
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* === Header === */}
      <div
        className="text-white px-3 pt-3 pb-5 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-4 relative z-10">
          <button
            onClick={onBack}
            className="w-9 h-9 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/20 active:scale-95 transition"
          >
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <div className="text-center flex-1">
            <p className="text-[10px] text-amber-200 font-bold">📊 تقرير المبيعات</p>
            <h1 className="text-base font-black">تفاصيل المبيعات</h1>
          </div>
          <div className="w-9 h-9"></div>
        </div>

        {/* Period Selector */}
        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-1 flex gap-1 relative z-10">
          {([
            { id: 'today', label: 'يومي', icon: '📅' },
            { id: 'week', label: 'أسبوعي', icon: '📊' },
            { id: 'month', label: 'شهري', icon: '📈' },
            { id: 'all', label: 'الكل', icon: '∞' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              onClick={() => setPeriod(opt.id)}
              className={`flex-1 py-2 rounded-xl text-[11px] font-black transition active:scale-95 flex items-center justify-center gap-1 ${
                period === opt.id
                  ? 'bg-white text-[#7A1F2B] shadow-lg'
                  : 'text-amber-100 hover:bg-white/10'
              }`}
            >
              <span className="text-sm">{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 p-3 space-y-3 pb-6">
        {/* Main Revenue Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow"
                style={{ background: 'linear-gradient(135deg, #059669, #047857)' }}
              >
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                  إجمالي المبيعات
                </p>
                <p className="text-[9px] text-slate-400">{periodLabels[period]}</p>
              </div>
            </div>
            {comparison && comparison.change !== 0 && (
              <span
                className={`text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-0.5 ${
                  comparison.change >= 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {comparison.change >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {Math.abs(comparison.change)}%
              </span>
            )}
          </div>
          <p className="text-3xl font-black text-slate-800 dark:text-white">
            {stats.revenue.toLocaleString()} <span className="text-base font-bold">ج.م</span>
          </p>
          {comparison && comparison.prevRevenue > 0 && (
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              الفترة السابقة: {comparison.prevRevenue.toLocaleString()} ج.م
            </p>
          )}
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-2 gap-2">
          <MiniKPI
            icon={Package}
            label="عدد الطلبات"
            value={stats.orderCount}
            color="from-blue-500 to-blue-700"
          />
          <MiniKPI
            icon={TrendingUp}
            label="متوسط الفاتورة"
            value={stats.avgOrder}
            unit="ج.م"
            color="from-amber-500 to-orange-600"
          />
          <MiniKPI
            icon={Bike}
            label="طلبات توصيل"
            value={stats.deliveryCount}
            color="from-purple-500 to-purple-700"
          />
          <MiniKPI
            icon={ShoppingBag}
            label="طلبات استلام"
            value={stats.pickupCount}
            color="from-emerald-500 to-teal-700"
          />
        </div>

        {/* === Chart Section === */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-slate-800 dark:text-white">
              {period === 'today' ? '⏰ المبيعات بالساعة' : '📅 المبيعات اليومية'}
            </h3>
            <span className="text-[10px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
              {periodLabels[period]}
            </span>
          </div>

          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              {period === 'today' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" stroke="#94a3b8" style={{ fontSize: '8px' }} interval={2} />
                  <YAxis stroke="#94a3b8" style={{ fontSize: '9px' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#1e293b',
                      border: 'none',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="revenue" fill="#7A1F2B" radius={[6, 6, 0, 0]} name="المبيعات (ج.م)" />
                </BarChart>
              ) : (
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7A1F2B" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#7A1F2B" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" stroke="#94a3b8" style={{ fontSize: '9px' }} />
                  <YAxis stroke="#94a3b8" style={{ fontSize: '9px' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#1e293b',
                      border: 'none',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#7A1F2B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                    name="المبيعات (ج.م)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              لا توجد بيانات لهذه الفترة
            </div>
          )}
        </div>

        {/* === Payment Methods Breakdown === */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
              <CreditCard className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white">طرق الدفع</h3>
          </div>

          <div className="space-y-2">
            <PaymentBar
              label="💵 كاش عند الاستلام"
              count={stats.cashPayments}
              total={stats.orderCount}
              color="bg-emerald-500"
            />
            <PaymentBar
              label="💳 إلكتروني (محافظ/فيزا)"
              count={stats.electronicPayments}
              total={stats.orderCount}
              color="bg-blue-500"
            />
          </div>
        </div>

        {/* === Top Days/Hours === */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white">
              <Receipt className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white">
              {period === 'today' ? '🏆 أفضل ساعات المبيعات' : '🏆 أفضل أيام المبيعات'}
            </h3>
          </div>

          <div className="space-y-1.5">
            {[...chartData]
              .sort((a, b) => b.revenue - a.revenue)
              .slice(0, 5)
              .map((item, idx) => {
                const max = Math.max(...chartData.map((d) => d.revenue));
                const pct = max ? (item.revenue / max) * 100 : 0;
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-[10px] font-black w-5 text-slate-600 dark:text-slate-300">
                      {['🥇', '🥈', '🥉', '4.', '5.'][idx]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                          {item.label}
                        </span>
                        <span className="text-[11px] font-black" style={{ color: '#7A1F2B' }}>
                          {item.revenue.toLocaleString()} ج.م
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: 'linear-gradient(90deg, #7A1F2B, #5c1620)',
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

// === Mini KPI Card ===
const MiniKPI: React.FC<{
  icon: React.ElementType;
  label: string;
  value: number;
  unit?: string;
  color: string;
}> = ({ icon: Icon, label, value, unit, color }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5 border border-slate-100 dark:border-slate-700">
    <div className="flex items-center gap-1.5 mb-1">
      <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-white`}>
        <Icon className="w-3 h-3" />
      </div>
      <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400">{label}</p>
    </div>
    <p className="text-lg font-black text-slate-800 dark:text-white">
      {value.toLocaleString()} <span className="text-[10px] font-bold text-slate-500">{unit}</span>
    </p>
  </div>
);

// === Payment Bar ===
const PaymentBar: React.FC<{
  label: string;
  count: number;
  total: number;
  color: string;
}> = ({ label, count, total, color }) => {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{label}</span>
        <span className="text-[11px] font-black text-slate-800 dark:text-white">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
};
