import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Pizza,
  Clock,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';

interface AdminDashboardProps {
  orders: AdminOrder[];
  onGoToOrders: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ orders, onGoToOrders }) => {
  // KPI Calculations
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayOrders = orders.filter(
      (o) => new Date(o.createdAt) >= today && o.status !== 'cancelled'
    );
    const yesterdayOrders = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= yesterday && d < today && o.status !== 'cancelled';
    });

    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const yesterdayRevenue = yesterdayOrders.reduce((sum, o) => sum + o.total, 0);
    const revenueGrowth = yesterdayRevenue
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
      : 100;

    const activeOrders = orders.filter((o) =>
      ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
    ).length;

    const uniqueCustomers = new Set(orders.map((o) => o.customerPhone)).size;

    return {
      todayRevenue,
      revenueGrowth,
      todayOrdersCount: todayOrders.length,
      yesterdayOrdersCount: yesterdayOrders.length,
      activeOrders,
      uniqueCustomers,
      avgOrderValue: todayOrders.length ? Math.round(todayRevenue / todayOrders.length) : 0,
    };
  }, [orders]);

  // Sales over last 7 days
  const weeklySalesData = useMemo(() => {
    const days: { name: string; sales: number; orders: number }[] = [];
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = orders.filter(
        (o) =>
          new Date(o.createdAt) >= date &&
          new Date(o.createdAt) < nextDate &&
          o.status !== 'cancelled'
      );
      days.push({
        name: dayNames[date.getDay()],
        sales: dayOrders.reduce((sum, o) => sum + o.total, 0),
        orders: dayOrders.length,
      });
    }
    return days;
  }, [orders]);

  // Top selling pizzas
  const topPizzas = useMemo(() => {
    const counter: { [key: string]: { count: number; revenue: number } } = {};
    orders.forEach((order) => {
      if (order.status === 'cancelled') return;
      order.items.forEach((item) => {
        if (!counter[item.name]) counter[item.name] = { count: 0, revenue: 0 };
        counter[item.name].count += item.quantity;
        counter[item.name].revenue += item.price * item.quantity;
      });
    });
    return Object.entries(counter)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [orders]);

  // Payment methods distribution
  const paymentDistribution = useMemo(() => {
    const counter: { [key: string]: number } = {};
    const labels: { [key: string]: string } = {
      cash: 'كاش',
      card: 'بطاقة',
      applepay: 'Apple Pay',
      vodafone: 'فودافون كاش',
      orange: 'أورانج كاش',
      etisalat: 'اتصالات كاش',
    };
    const colors: { [key: string]: string } = {
      cash: '#7A1F2B',
      card: '#3b82f6',
      applepay: '#1f2937',
      vodafone: '#dc2626',
      orange: '#f97316',
      etisalat: '#16a34a',
    };
    orders.forEach((order) => {
      if (order.status === 'cancelled') return;
      counter[order.paymentMethod] = (counter[order.paymentMethod] || 0) + 1;
    });
    return Object.entries(counter).map(([key, value]) => ({
      name: labels[key] || key,
      value,
      color: colors[key] || '#999',
    }));
  }, [orders]);

  // Recent orders
  const recentOrders = orders.slice(0, 5);

  const statusColors: { [key: string]: string } = {
    new: 'bg-blue-100 text-blue-700',
    preparing: 'bg-amber-100 text-amber-700',
    baking: 'bg-orange-100 text-orange-700',
    delivering: 'bg-purple-100 text-purple-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  const statusLabels: { [key: string]: string } = {
    new: 'جديد',
    preparing: 'يُحضر',
    baking: 'في الفرن',
    delivering: 'يُوصل',
    delivered: 'تم التسليم',
    cancelled: 'ملغي',
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800">مرحباً بك في لوحة التحكم 👋</h2>
          <p className="text-sm text-slate-500 mt-1">
            هذه نظرة سريعة على نشاط مطعم الوسام اليوم — {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={onGoToOrders}
          className="text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition active:scale-95 flex items-center gap-2"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          عرض كل الأوردرات النشطة
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today Revenue */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full opacity-5" style={{ background: '#7A1F2B' }}></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                <DollarSign className="w-5 h-5" />
              </div>
              <span
                className={`text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-0.5 ${
                  stats.revenueGrowth >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}
              >
                {stats.revenueGrowth >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(stats.revenueGrowth).toFixed(1)}%
              </span>
            </div>
            <p className="text-xs text-slate-500 font-bold mb-1">إيرادات اليوم</p>
            <h3 className="text-2xl font-black text-slate-800">{stats.todayRevenue.toLocaleString()} <span className="text-sm">ج.م</span></h3>
            <p className="text-[10px] text-slate-400 mt-1">مقارنة بأمس</p>
          </div>
        </div>

        {/* Today Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-blue-100 text-blue-700">
              اليوم
            </span>
          </div>
          <p className="text-xs text-slate-500 font-bold mb-1">عدد الأوردرات</p>
          <h3 className="text-2xl font-black text-slate-800">{stats.todayOrdersCount}</h3>
          <p className="text-[10px] text-slate-400 mt-1">أمس: {stats.yesterdayOrdersCount} طلب</p>
        </div>

        {/* Active Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-amber-100 text-amber-700 animate-pulse">
              مباشر
            </span>
          </div>
          <p className="text-xs text-slate-500 font-bold mb-1">طلبات نشطة الآن</p>
          <h3 className="text-2xl font-black text-slate-800">{stats.activeOrders}</h3>
          <p className="text-[10px] text-slate-400 mt-1">جارٍ تحضيرها وتوصيلها</p>
        </div>

        {/* Customers */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700">
              عملاء فريدون
            </span>
          </div>
          <p className="text-xs text-slate-500 font-bold mb-1">إجمالي العملاء</p>
          <h3 className="text-2xl font-black text-slate-800">{stats.uniqueCustomers}</h3>
          <p className="text-[10px] text-slate-400 mt-1">متوسط الطلب: {stats.avgOrderValue} ج.م</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-sm text-slate-800">المبيعات خلال آخر 7 أيام</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">إجمالي الإيرادات اليومية والطلبات</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#7A1F2B' }}></span> المبيعات (ج.م)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> الطلبات</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={weeklySalesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '12px',
                }}
                labelStyle={{ color: '#fbbf24', fontWeight: 'bold' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#7A1F2B"
                strokeWidth={3}
                dot={{ fill: '#7A1F2B', r: 5 }}
                activeDot={{ r: 7 }}
                name="المبيعات"
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ fill: '#f59e0b', r: 4 }}
                name="الطلبات"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods Pie */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-black text-sm text-slate-800 mb-1">طرق الدفع</h3>
          <p className="text-[11px] text-slate-500 mb-4">توزيع المدفوعات</p>

          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={paymentDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={70}
                innerRadius={40}
                paddingAngle={3}
              >
                {paymentDistribution.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-1.5 mt-2">
            {paymentDistribution.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }}></span>
                  <span className="text-slate-700 font-bold">{p.name}</span>
                </div>
                <span className="text-slate-500">{p.value} طلب</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row - Top Pizzas + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Selling Pizzas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                <Pizza className="w-4 h-4" />
              </div>
              <h3 className="font-black text-sm text-slate-800">أعلى أنواع البيتزا مبيعاً</h3>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topPizzas} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" stroke="#94a3b8" style={{ fontSize: '10px' }} />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#475569"
                style={{ fontSize: '10px', fontWeight: 'bold' }}
                width={100}
              />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="#7A1F2B" radius={[0, 8, 8, 0]} name="عدد المبيعات" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-sm text-slate-800">آخر الطلبات الواردة</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">أحدث 5 طلبات</p>
            </div>
            <button
              onClick={onGoToOrders}
              className="text-xs font-bold hover:underline"
              style={{ color: '#7A1F2B' }}
            >
              عرض الكل
            </button>
          </div>

          <div className="space-y-2">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 font-black text-xs"
                    style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                  >
                    {order.customerName.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">{order.customerName}</p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {order.id} • {order.items.length} عنصر
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[9px] font-black px-2 py-1 rounded-lg whitespace-nowrap ${statusColors[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                  <span className="text-xs font-black text-slate-800 whitespace-nowrap">
                    {order.total} ج.م
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats Bottom */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-4 border border-amber-200">
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-4 h-4 text-amber-600 fill-amber-600" />
            <span className="text-[10px] font-bold text-amber-900">متوسط التقييم</span>
          </div>
          <p className="text-xl font-black text-amber-900">4.7 / 5</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 border border-emerald-200">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-emerald-700" />
            <span className="text-[10px] font-bold text-emerald-900">متوسط وقت التحضير</span>
          </div>
          <p className="text-xl font-black text-emerald-900">18 دقيقة</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-blue-700" />
            <span className="text-[10px] font-bold text-blue-900">معدل العملاء العائدين</span>
          </div>
          <p className="text-xl font-black text-blue-900">68%</p>
        </div>
        <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-2xl p-4 border border-rose-200">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-rose-700" />
            <span className="text-[10px] font-bold text-rose-900">معدل النمو الشهري</span>
          </div>
          <p className="text-xl font-black text-rose-900">+24%</p>
        </div>
      </div>
    </div>
  );
};
