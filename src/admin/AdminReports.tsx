import React, { useState, useMemo } from 'react';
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
  Legend,
} from 'recharts';
import { Calendar, Download, TrendingUp, DollarSign, Package, Award } from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';

interface AdminReportsProps {
  orders: AdminOrder[];
}

type DateRange = '7days' | '14days' | '30days' | 'all';

export const AdminReports: React.FC<AdminReportsProps> = ({ orders }) => {
  const [dateRange, setDateRange] = useState<DateRange>('14days');

  // Filter orders by date range
  const filteredOrders = useMemo(() => {
    if (dateRange === 'all') return orders.filter((o) => o.status !== 'cancelled');
    const days = dateRange === '7days' ? 7 : dateRange === '14days' ? 14 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return orders.filter((o) => new Date(o.createdAt) >= cutoff && o.status !== 'cancelled');
  }, [orders, dateRange]);

  // KPI summary
  const summary = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = filteredOrders.length;
    const avgOrderValue = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
    const totalItems = filteredOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, item) => s + item.quantity, 0),
      0
    );
    return { totalRevenue, totalOrders, avgOrderValue, totalItems };
  }, [filteredOrders]);

  // Daily revenue chart data
  const dailyData = useMemo(() => {
    const map: { [key: string]: { date: string; revenue: number; orders: number } } = {};
    filteredOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      const key = date.toLocaleDateString('ar-EG', { day: '2-digit', month: 'short' });
      if (!map[key]) map[key] = { date: key, revenue: 0, orders: 0 };
      map[key].revenue += order.total;
      map[key].orders += 1;
    });
    return Object.values(map).reverse();
  }, [filteredOrders]);

  // Revenue by branch
  const branchData = useMemo(() => {
    const map: { [key: string]: { branch: string; revenue: number; orders: number } } = {};
    filteredOrders.forEach((order) => {
      if (!map[order.branch]) map[order.branch] = { branch: order.branch, revenue: 0, orders: 0 };
      map[order.branch].revenue += order.total;
      map[order.branch].orders += 1;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders]);

  // Top products by revenue
  const topProducts = useMemo(() => {
    const map: { [key: string]: { name: string; quantity: number; revenue: number } } = {};
    filteredOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!map[item.name]) map[item.name] = { name: item.name, quantity: 0, revenue: 0 };
        map[item.name].quantity += item.quantity;
        map[item.name].revenue += item.price * item.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [filteredOrders]);

  // Hourly distribution
  const hourlyData = useMemo(() => {
    const map: { [hour: number]: number } = {};
    for (let i = 0; i < 24; i++) map[i] = 0;
    filteredOrders.forEach((order) => {
      const hour = new Date(order.createdAt).getHours();
      map[hour] += 1;
    });
    return Object.entries(map).map(([hour, count]) => ({
      hour: `${hour}:00`,
      orders: count,
    }));
  }, [filteredOrders]);

  // Export CSV simulation
  const handleExport = () => {
    const csvRows = [
      ['رقم الطلب', 'العميل', 'الإجمالي', 'طريقة الدفع', 'الحالة', 'التاريخ'].join(','),
      ...filteredOrders.map((o) =>
        [o.id, o.customerName, o.total, o.paymentMethod, o.status, new Date(o.createdAt).toLocaleString('ar-EG')].join(',')
      ),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elwesam-sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800">تقارير المبيعات والتحليلات</h2>
          <p className="text-sm text-slate-500 mt-1">رؤى ذكية لأداء مطعم الوسام مالياً وتشغيلياً</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-white rounded-xl border border-slate-200 p-1 flex items-center gap-1 shadow-sm">
            {[
              { id: '7days', label: '7 أيام' },
              { id: '14days', label: '14 يوم' },
              { id: '30days', label: 'شهر' },
              { id: 'all', label: 'الكل' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setDateRange(opt.id as DateRange)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  dateRange === opt.id
                    ? 'text-white shadow'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
                style={dateRange === opt.id ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' } : {}}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 active:scale-95 transition"
          >
            <Download className="w-4 h-4" />
            تصدير CSV
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold">إجمالي الإيرادات</p>
              <p className="text-lg font-black text-slate-800">{summary.totalRevenue.toLocaleString()} <span className="text-xs">ج.م</span></p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold">عدد الطلبات</p>
              <p className="text-lg font-black text-slate-800">{summary.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold">متوسط الطلب</p>
              <p className="text-lg font-black text-slate-800">{summary.avgOrderValue} <span className="text-xs">ج.م</span></p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold">القطع المباعة</p>
              <p className="text-lg font-black text-slate-800">{summary.totalItems}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Revenue Chart */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-black text-sm text-slate-800">المبيعات اليومية</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">تطور الإيرادات والطلبات اليومية</p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg">
            <Calendar className="w-3.5 h-3.5" />
            {dateRange === '7days' ? '7 أيام' : dateRange === '14days' ? '14 يوم' : dateRange === '30days' ? '30 يوم' : 'كل الفترات'}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7A1F2B" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#7A1F2B" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" stroke="#94a3b8" style={{ fontSize: '11px' }} />
            <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
            <Tooltip
              contentStyle={{
                background: '#1e293b',
                border: 'none',
                borderRadius: '12px',
                color: 'white',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#7A1F2B"
              fillOpacity={1}
              fill="url(#colorRevenue)"
              strokeWidth={2}
              name="الإيرادات (ج.م)"
            />
            <Area
              type="monotone"
              dataKey="orders"
              stroke="#f59e0b"
              fillOpacity={1}
              fill="url(#colorOrders)"
              strokeWidth={2}
              name="عدد الطلبات"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 2 column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Branch Performance */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-black text-sm text-slate-800 mb-1">أداء الفروع</h3>
          <p className="text-[11px] text-slate-500 mb-4">المبيعات حسب كل فرع</p>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={branchData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="branch" stroke="#94a3b8" style={{ fontSize: '9px' }} angle={-15} textAnchor="end" height={60} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="revenue" fill="#7A1F2B" radius={[8, 8, 0, 0]} name="الإيرادات (ج.م)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly Distribution */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-black text-sm text-slate-800 mb-1">ساعات الذروة</h3>
          <p className="text-[11px] text-slate-500 mb-4">توزيع الطلبات حسب الساعة</p>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="hour" stroke="#94a3b8" style={{ fontSize: '9px' }} interval={2} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="orders" fill="#f59e0b" radius={[8, 8, 0, 0]} name="عدد الطلبات" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-black text-sm text-slate-800">أفضل المنتجات مبيعاً</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">ترتيب الأصناف حسب الإيرادات</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">الترتيب</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">اسم المنتج</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">الكمية المباعة</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">الإيرادات</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600 hidden md:table-cell">النسبة من الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topProducts.map((product, idx) => {
                const percentage = summary.totalRevenue ? (product.revenue / summary.totalRevenue) * 100 : 0;
                return (
                  <tr key={idx} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex w-7 h-7 rounded-full items-center justify-center text-[11px] font-black ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-700'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-700'
                            : idx === 2
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold text-slate-800">{product.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-700">{product.quantity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-black" style={{ color: '#7A1F2B' }}>
                        {product.revenue.toLocaleString()} ج.م
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[100px]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${percentage}%`,
                              background: 'linear-gradient(90deg, #7A1F2B, #5c1620)',
                            }}
                          ></div>
                        </div>
                        <span className="text-[10px] text-slate-600 font-bold">{percentage.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
