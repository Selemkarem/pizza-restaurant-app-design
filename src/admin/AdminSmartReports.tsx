import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Clock,
  DollarSign,
  Bike,
  Calendar,
  Trophy,
  AlertCircle,
  Download,
  Star,
  Package,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import { initialDrivers } from '../data/drivers';

interface AdminSmartReportsProps {
  orders: AdminOrder[];
}

type TimeRange = 'today' | '7days' | '30days' | 'all';

export const AdminSmartReports: React.FC<AdminSmartReportsProps> = ({ orders }) => {
  const [range, setRange] = useState<TimeRange>('7days');

  // === Filter orders by time range ===
  const filteredOrders = useMemo(() => {
    if (range === 'all') return orders.filter((o) => o.status !== 'cancelled');

    const cutoff = new Date();
    if (range === 'today') {
      cutoff.setHours(0, 0, 0, 0);
    } else if (range === '7days') {
      cutoff.setDate(cutoff.getDate() - 7);
    } else if (range === '30days') {
      cutoff.setDate(cutoff.getDate() - 30);
    }
    return orders.filter((o) => new Date(o.createdAt) >= cutoff && o.status !== 'cancelled');
  }, [orders, range]);

  // === Summary KPIs ===
  const summary = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = filteredOrders.length;
    const avgOrder = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
    const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;
    const cancellationRate = orders.length ? Math.round((cancelledCount / orders.length) * 100) : 0;

    return { totalRevenue, totalOrders, avgOrder, cancelledCount, cancellationRate };
  }, [filteredOrders, orders]);

  // === Best Hours Analysis (Hour-by-hour heatmap) ===
  const hourlyData = useMemo(() => {
    const hours: { [hour: number]: { hour: string; orders: number; revenue: number } } = {};
    for (let i = 0; i < 24; i++) {
      hours[i] = { hour: `${i}:00`, orders: 0, revenue: 0 };
    }
    filteredOrders.forEach((order) => {
      const hour = new Date(order.createdAt).getHours();
      hours[hour].orders += 1;
      hours[hour].revenue += order.total;
    });
    return Object.values(hours);
  }, [filteredOrders]);

  // Peak hours
  const peakHours = useMemo(() => {
    const sorted = [...hourlyData].sort((a, b) => b.orders - a.orders).slice(0, 3);
    return sorted.filter((h) => h.orders > 0);
  }, [hourlyData]);

  // === Daily Trend ===
  const dailyTrend = useMemo(() => {
    const map: { [key: string]: { day: string; orders: number; revenue: number } } = {};
    filteredOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      const key = date.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short' });
      if (!map[key]) map[key] = { day: key, orders: 0, revenue: 0 };
      map[key].orders += 1;
      map[key].revenue += order.total;
    });
    return Object.values(map).reverse();
  }, [filteredOrders]);

  // === Drivers Performance ===
  const driverPerformance = useMemo(() => {
    const map: { [name: string]: { name: string; deliveries: number; revenue: number; avgValue: number } } = {};

    // Initialize with all drivers
    initialDrivers.forEach((d) => {
      map[d.name] = { name: d.name, deliveries: 0, revenue: 0, avgValue: 0 };
    });

    // Count deliveries from orders
    filteredOrders.forEach((order) => {
      if (order.driver && order.status === 'delivered') {
        if (!map[order.driver]) {
          map[order.driver] = { name: order.driver, deliveries: 0, revenue: 0, avgValue: 0 };
        }
        map[order.driver].deliveries += 1;
        map[order.driver].revenue += order.total;
      }
    });

    return Object.values(map)
      .map((d) => ({ ...d, avgValue: d.deliveries ? Math.round(d.revenue / d.deliveries) : 0 }))
      .filter((d) => d.deliveries > 0)
      .sort((a, b) => b.deliveries - a.deliveries);
  }, [filteredOrders]);

  // === Service Type Distribution (Delivery vs Pickup) ===
  const serviceData = useMemo(() => {
    const delivery = filteredOrders.filter((o) => o.address && !o.address.includes('استلام')).length;
    const pickup = filteredOrders.filter((o) => o.address?.includes('استلام')).length;
    return [
      { name: 'توصيل للمنزل', value: delivery, color: '#7A1F2B' },
      { name: 'استلام من الفرع', value: pickup, color: '#f59e0b' },
    ];
  }, [filteredOrders]);

  // === Top Branches ===
  const branchData = useMemo(() => {
    const map: { [name: string]: number } = {};
    filteredOrders.forEach((order) => {
      map[order.branch] = (map[order.branch] || 0) + order.total;
    });
    return Object.entries(map).map(([branch, revenue]) => ({ branch, revenue }));
  }, [filteredOrders]);

  // === Average preparation time (mock based on order status duration)
  const avgPrepTime = 22; // minutes

  // === Export CSV ===
  const handleExport = () => {
    const csv = [
      ['التقرير', 'القيمة'].join(','),
      ['إجمالي الإيرادات', summary.totalRevenue],
      ['عدد الطلبات', summary.totalOrders],
      ['متوسط الطلب', summary.avgOrder],
      ['نسبة الإلغاء', `${summary.cancellationRate}%`],
      [''],
      ['أفضل ساعات الذروة', ''],
      ...peakHours.map((h, i) => [`${i + 1}. الساعة ${h.hour}`, `${h.orders} طلب`]),
      [''],
      ['أداء المندوبين', ''],
      ...driverPerformance.map((d) => [d.name, `${d.deliveries} توصيلة`]),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elwesam-smart-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4 pb-4" dir="rtl">
      {/* === Header === */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            📊 التقارير الذكية
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            تحليلات احترافية لأداء المطعم والمبيعات
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Time Range Picker */}
          <div className="flex gap-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-1">
            {([
              { id: 'today', label: 'اليوم' },
              { id: '7days', label: '7 أيام' },
              { id: '30days', label: 'شهر' },
              { id: 'all', label: 'الكل' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  range === opt.id
                    ? 'text-white shadow'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
                style={range === opt.id ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' } : {}}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-xl shadow flex items-center gap-1 active:scale-95 transition"
          >
            <Download className="w-3 h-3" />
            تصدير
          </button>
        </div>
      </div>

      {/* === Summary KPIs (2x2 on mobile, 4 cols on desktop) === */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPISummary
          icon={DollarSign}
          label="إجمالي الإيرادات"
          value={summary.totalRevenue.toLocaleString()}
          unit="ج.م"
          color="from-emerald-500 to-teal-600"
        />
        <KPISummary
          icon={Package}
          label="عدد الأوردرات"
          value={summary.totalOrders}
          color="from-blue-500 to-blue-700"
        />
        <KPISummary
          icon={TrendingUp}
          label="متوسط الفاتورة"
          value={summary.avgOrder}
          unit="ج.م"
          color="from-amber-500 to-orange-600"
        />
        <KPISummary
          icon={Clock}
          label="متوسط وقت التحضير"
          value={avgPrepTime}
          unit="دقيقة"
          color="from-purple-500 to-purple-700"
        />
      </div>

      {/* === Best Hours Section (PEAK HOURS) === */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 dark:text-white">⏰ أفضل أوقات الطلب</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">ساعات الذروة - أعلى الطلبات</p>
            </div>
          </div>
        </div>

        {/* Top 3 Peak Hours Cards */}
        {peakHours.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 mb-4">
            {peakHours.map((h, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border-2 text-center ${
                  idx === 0
                    ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300'
                    : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
                }`}
              >
                <div className="text-2xl mb-1">
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                </div>
                <p className="text-xs font-black text-slate-800 dark:text-white">{h.hour}</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-300 font-bold mt-1">
                  {h.orders} طلب
                </p>
                <p className="text-[9px] text-emerald-700 font-bold">
                  {h.revenue} ج.م
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-slate-400 py-4">لا توجد بيانات كافية بعد</p>
        )}

        {/* Hourly Heatmap Chart */}
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="hour" stroke="#94a3b8" style={{ fontSize: '8px' }} interval={2} />
            <YAxis stroke="#94a3b8" style={{ fontSize: '9px' }} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: 'white', fontSize: '11px' }}
            />
            <Bar dataKey="orders" fill="#f59e0b" radius={[6, 6, 0, 0]} name="عدد الطلبات" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* === Daily Orders Trend === */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white">📅 الطلبات اليومية</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">تطور الإيرادات والطلبات</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={dailyTrend}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7A1F2B" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#7A1F2B" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" stroke="#94a3b8" style={{ fontSize: '9px' }} />
            <YAxis stroke="#94a3b8" style={{ fontSize: '9px' }} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: 'white', fontSize: '11px' }}
            />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#7A1F2B"
              fillOpacity={1}
              fill="url(#colorRev)"
              strokeWidth={2}
              name="الإيرادات (ج.م)"
            />
            <Line type="monotone" dataKey="orders" stroke="#f59e0b" strokeWidth={2} name="عدد الطلبات" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* === Service Type + Branches === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Service Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 dark:text-white">🛵 خدمة التوصيل</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">توزيع الطلبات حسب الخدمة</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={serviceData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={70}
                innerRadius={40}
              >
                {serviceData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {serviceData.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded" style={{ background: s.color }}></span>
                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                  {s.name}: <strong>{s.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Branches */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-800 dark:text-white">🏪 إيرادات الفروع</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">حسب كل فرع</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={branchData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" stroke="#94a3b8" style={{ fontSize: '9px' }} />
              <YAxis type="category" dataKey="branch" stroke="#475569" style={{ fontSize: '9px' }} width={80} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#7A1F2B" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* === Drivers Performance === */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white">
            <Bike className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white">🛵 أداء مندوبي التوصيل</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">إحصائيات كل مندوب</p>
          </div>
        </div>

        {driverPerformance.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-6">لا يوجد توصيلات مسجلة في هذه الفترة</p>
        ) : (
          <div className="space-y-2">
            {driverPerformance.map((d, idx) => {
              const driver = initialDrivers.find((dr) => dr.name === d.name);
              return (
                <div
                  key={d.name}
                  className={`flex items-center gap-3 p-3 rounded-xl ${
                    idx === 0
                      ? 'bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30 border border-amber-200'
                      : 'bg-slate-50 dark:bg-slate-700/50'
                  }`}
                >
                  {/* Rank */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs ${
                      idx === 0
                        ? 'bg-amber-400 text-amber-900'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-800'
                        : idx === 2
                        ? 'bg-orange-300 text-orange-900'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </div>

                  {/* Driver info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-800 dark:text-white truncate">{d.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {driver && (
                        <span className="text-[9px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                          📍 {driver.zone}
                        </span>
                      )}
                      {driver && (
                        <span className="text-[9px] bg-amber-100 text-amber-700 font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          {driver.rating}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="text-left">
                    <p className="text-sm font-black text-slate-800 dark:text-white">{d.deliveries}</p>
                    <p className="text-[9px] text-slate-500 font-bold">توصيلة</p>
                  </div>

                  <div className="text-left">
                    <p className="text-sm font-black" style={{ color: '#7A1F2B' }}>
                      {d.revenue}
                    </p>
                    <p className="text-[9px] text-slate-500 font-bold">ج.م</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* === Cancellation Warning (if rate is high) === */}
      {summary.cancellationRate > 10 && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
          <div>
            <p className="text-sm font-black text-red-900 dark:text-red-300">
              ⚠️ نسبة الإلغاء عالية: {summary.cancellationRate}%
            </p>
            <p className="text-[10px] text-red-700 dark:text-red-400 mt-1">
              {summary.cancelledCount} طلب تم إلغاؤه. تحقق من أسباب الإلغاء لتحسين الأداء.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// === KPI Summary Card ===
const KPISummary: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
  color: string;
}> = ({ icon: Icon, label, value, unit, color }) => (
  <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-2 shadow-sm`}>
      <Icon className="w-4 h-4" strokeWidth={2.2} />
    </div>
    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">{label}</p>
    <div className="flex items-baseline gap-1">
      <p className="text-lg font-black text-slate-800 dark:text-white">{value}</p>
      {unit && <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{unit}</p>}
    </div>
  </div>
);
