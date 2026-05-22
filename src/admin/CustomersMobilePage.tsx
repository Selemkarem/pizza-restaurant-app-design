import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Search,
  Phone,
  MessageCircle,
  MapPin,
  ShoppingBag,
  Star,
  TrendingUp,
  X,
  Mail,
  Calendar,
  Ban,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { CustomerRecord, tierConfig, CustomerTier } from '../data/customersData';
import { AdminOrder } from '../data/adminMockData';

interface CustomersMobilePageProps {
  orders: AdminOrder[];
  onBack: () => void;
}

export const CustomersMobilePage: React.FC<CustomersMobilePageProps> = ({ orders, onBack }) => {
  const { customers, toggleCustomerStatus } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<'all' | CustomerTier>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);

  // Filter customers
  const filtered = useMemo(() => {
    let result = customers;
    if (filterTier !== 'all') result = result.filter((c) => c.tier === filterTier);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.addresses.some((a) => a.toLowerCase().includes(q))
      );
    }
    return [...result].sort((a, b) => b.totalSpent - a.totalSpent);
  }, [customers, filterTier, searchQuery]);

  // Stats
  const stats = useMemo(
    () => ({
      total: customers.length,
      platinum: customers.filter((c) => c.tier === 'platinum').length,
      gold: customers.filter((c) => c.tier === 'gold').length,
      silver: customers.filter((c) => c.tier === 'silver').length,
      bronze: customers.filter((c) => c.tier === 'bronze').length,
      totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
    }),
    [customers]
  );

  const getCustomerOrders = (phone: string) => {
    return orders.filter((o) => o.customerPhone === phone).slice(0, 5);
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0) return 'اليوم';
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
    return d.toLocaleDateString('en-EG');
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

        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <button
            onClick={onBack}
            className="w-9 h-9 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/20 active:scale-95 transition"
          >
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <div className="text-center flex-1">
            <p className="text-[10px] text-amber-200 font-bold">👥 قاعدة العملاء</p>
            <h1 className="text-base font-black">العملاء المسجّلين</h1>
          </div>
          <div className="w-9 h-9"></div>
        </div>

        {/* Total Customers Card */}
        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 mb-3 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-amber-200 font-bold">إجمالي العملاء</p>
              <p className="text-3xl font-black text-white">{stats.total}</p>
            </div>
            <div className="text-left">
              <p className="text-[10px] text-amber-200 font-bold">إجمالي الإنفاق</p>
              <p className="text-xl font-black text-white">
                {stats.totalRevenue.toLocaleString()}{' '}
                <span className="text-xs">ج.م</span>
              </p>
            </div>
          </div>
        </div>

        {/* Tier KPIs */}
        <div className="grid grid-cols-4 gap-1.5 relative z-10">
          <TierCard label="💎 بلاتيني" count={stats.platinum} color="from-purple-500 to-purple-700" />
          <TierCard label="🥇 ذهبي" count={stats.gold} color="from-amber-500 to-amber-700" />
          <TierCard label="🥈 فضي" count={stats.silver} color="from-slate-400 to-slate-600" />
          <TierCard label="🥉 برونزي" count={stats.bronze} color="from-orange-500 to-orange-700" />
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 p-3 space-y-3 pb-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث بالاسم، الموبايل، أو العنوان..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {([
            { id: 'all', label: 'الكل', count: stats.total },
            { id: 'platinum', label: '💎', count: stats.platinum },
            { id: 'gold', label: '🥇', count: stats.gold },
            { id: 'silver', label: '🥈', count: stats.silver },
            { id: 'bronze', label: '🥉', count: stats.bronze },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTier(tab.id as any)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition whitespace-nowrap flex items-center gap-1 shrink-0 ${
                filterTier === tab.id
                  ? 'text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
              style={
                filterTier === tab.id
                  ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                  : {}
              }
            >
              <span>{tab.label}</span>
              <span
                className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                  filterTier === tab.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Customers List */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-700">
              <Search className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-500">لا يوجد عملاء مطابقين</p>
            </div>
          ) : (
            filtered.map((customer) => {
              const tier = tierConfig[customer.tier];
              return (
                <div
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-100 dark:border-slate-700 shadow-sm cursor-pointer hover:shadow-md transition active:scale-98"
                >
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                      style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                    >
                      {customer.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800 dark:text-white truncate">
                        {customer.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                        📞 {customer.phone}
                      </p>
                    </div>
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-full ${tier.bg} ${tier.color}`}
                    >
                      {tier.emoji} {tier.label}
                    </span>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-1 text-[10px] text-slate-600 dark:text-slate-300 mb-2 bg-slate-50 dark:bg-slate-700/50 px-2 py-1.5 rounded-lg">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <span className="leading-tight flex-1 line-clamp-1">{customer.primaryAddress}</span>
                    {customer.addresses.length > 1 && (
                      <span className="text-[9px] text-slate-400 font-bold">
                        +{customer.addresses.length - 1}
                      </span>
                    )}
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-bold">
                        <ShoppingBag className="w-3 h-3" />
                        {customer.orderCount}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-bold">
                        🕐 {formatDate(customer.lastOrderAt)}
                      </span>
                    </div>
                    <p className="text-sm font-black" style={{ color: '#7A1F2B' }}>
                      {customer.totalSpent} ج.م
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-1.5 mt-2" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={`tel:${customer.phone}`}
                      className="flex-1 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 active:scale-95 transition"
                    >
                      <Phone className="w-3 h-3" />
                      اتصال
                    </a>
                    <a
                      href={`https://wa.me/2${customer.phone}`}
                      target="_blank"
                      rel="noopener"
                      className="flex-1 py-1.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 active:scale-95 transition"
                    >
                      <MessageCircle className="w-3 h-3" />
                      واتساب
                    </a>
                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      className="flex-1 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-bold active:scale-95 transition"
                    >
                      التفاصيل
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* === Customer Detail Modal === */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          orders={getCustomerOrders(selectedCustomer.phone)}
          onClose={() => setSelectedCustomer(null)}
          onToggleStatus={() => {
            toggleCustomerStatus(selectedCustomer.id);
            setSelectedCustomer({
              ...selectedCustomer,
              status: selectedCustomer.status === 'active' ? 'blocked' : 'active',
            });
          }}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

// === Tier Card ===
const TierCard: React.FC<{ label: string; count: number; color: string }> = ({
  label,
  count,
  color,
}) => (
  <div className={`bg-gradient-to-br ${color} rounded-xl p-2 text-center text-white shadow`}>
    <p className="text-[9px] font-bold whitespace-nowrap">{label}</p>
    <p className="text-lg font-black mt-0.5">{count}</p>
  </div>
);

// === Detail Modal ===
const CustomerDetailModal: React.FC<{
  customer: CustomerRecord;
  orders: AdminOrder[];
  onClose: () => void;
  onToggleStatus: () => void;
  formatDate: (iso?: string) => string;
}> = ({ customer, orders, onClose, onToggleStatus, formatDate }) => {
  const tier = tierConfig[customer.tier];
  const isBlocked = customer.status === 'blocked';

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-4 sticky top-0 z-10"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-black shadow-lg backdrop-blur"
                style={{ background: 'rgba(255,255,255,0.15)' }}
              >
                {customer.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black truncate">{customer.name}</h3>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.5 rounded ${tier.bg} ${tier.color}`}
                  >
                    {tier.emoji} {tier.label}
                  </span>
                  {isBlocked && (
                    <span className="text-[9px] bg-red-200 text-red-800 font-bold px-1.5 py-0.5 rounded">
                      🚫 محظور
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Contact Info */}
          <section className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-3">
            <h4 className="text-xs font-black text-slate-800 dark:text-white mb-2 flex items-center gap-1">
              📞 معلومات الاتصال
            </h4>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">رقم الموبايل:</span>
                <a
                  href={`tel:${customer.phone}`}
                  className="font-black text-slate-800 dark:text-white hover:text-[#7A1F2B]"
                  dir="ltr"
                >
                  +20 {customer.phone}
                </a>
              </div>
              {customer.email && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">البريد:</span>
                  <span className="font-bold text-slate-800 dark:text-white truncate">{customer.email}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">طريقة الدفع المفضلة:</span>
                <span className="font-bold text-slate-800 dark:text-white">
                  {customer.preferredPayment || 'غير محدد'}
                </span>
              </div>
            </div>

            {/* Contact buttons */}
            <div className="grid grid-cols-3 gap-1.5 mt-3">
              <a
                href={`tel:${customer.phone}`}
                className="py-2 bg-emerald-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <Phone className="w-3 h-3" />
                اتصال
              </a>
              <a
                href={`https://wa.me/2${customer.phone}`}
                target="_blank"
                rel="noopener"
                className="py-2 bg-green-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <MessageCircle className="w-3 h-3" />
                واتساب
              </a>
              {customer.email && (
                <a
                  href={`mailto:${customer.email}`}
                  className="py-2 bg-blue-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 transition"
                >
                  <Mail className="w-3 h-3" />
                  إيميل
                </a>
              )}
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-2 gap-2">
            <DetailStat
              icon={ShoppingBag}
              label="إجمالي الطلبات"
              value={customer.orderCount}
              color="bg-blue-100 text-blue-700"
            />
            <DetailStat
              icon={TrendingUp}
              label="إجمالي الإنفاق"
              value={`${customer.totalSpent} ج.م`}
              color="bg-emerald-100 text-emerald-700"
            />
            <DetailStat
              icon={Star}
              label="متوسط الفاتورة"
              value={`${customer.averageOrderValue} ج.م`}
              color="bg-amber-100 text-amber-700"
            />
            <DetailStat
              icon={Calendar}
              label="عضو منذ"
              value={formatDate(customer.registeredAt)}
              color="bg-purple-100 text-purple-700"
            />
          </section>

          {/* Addresses */}
          <section>
            <h4 className="text-xs font-black text-slate-800 dark:text-white mb-2 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#7A1F2B]" />
              العناوين ({customer.addresses.length})
            </h4>
            <div className="space-y-1.5">
              {customer.addresses.map((addr, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg flex items-start gap-1.5 ${
                    addr === customer.primaryAddress
                      ? 'bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800'
                      : 'bg-slate-50 dark:bg-slate-700/50'
                  }`}
                >
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    {addr === customer.primaryAddress && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 bg-[#7A1F2B] text-white rounded inline-block mb-0.5">
                        📍 رئيسي
                      </span>
                    )}
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {addr}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Orders */}
          {orders.length > 0 && (
            <section>
              <h4 className="text-xs font-black text-slate-800 dark:text-white mb-2 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#7A1F2B]" />
                آخر الطلبات
              </h4>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2 flex justify-between items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-black text-slate-800 dark:text-white">{order.id}</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-400">
                        {order.items.length} عنصر • {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <p className="text-xs font-black" style={{ color: '#7A1F2B' }}>
                      {order.total} ج.م
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Block/Unblock */}
          <button
            onClick={onToggleStatus}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-2 ${
              isBlocked
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            }`}
          >
            <Ban className="w-3.5 h-3.5" />
            {isBlocked ? 'إلغاء الحظر' : 'حظر العميل'}
          </button>
        </div>
      </div>
    </div>
  );
};

const DetailStat: React.FC<{ icon: React.ElementType; label: string; value: string | number; color: string }> = ({
  icon: Icon,
  label,
  value,
  color,
}) => (
  <div className={`${color} rounded-xl p-2 text-center`}>
    <Icon className="w-3.5 h-3.5 mx-auto mb-0.5" />
    <p className="text-sm font-black">{value}</p>
    <p className="text-[9px] font-bold">{label}</p>
  </div>
);
