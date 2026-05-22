import React, { useState, useMemo } from 'react';
import {
  Search,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  TrendingUp,
  Calendar,
  X,
  Edit2,
  Trash2,
  Ban,
  CheckCircle2,
  Star,
  Award,
  Download,
  UserPlus,
  MessageCircle,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import { CustomerRecord, tierConfig, CustomerTier } from '../data/customersData';
import { useAppData } from '../context/AppDataContext';

interface AdminCustomersProps {
  orders: AdminOrder[];
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ orders }) => {
  const { customers, updateCustomerNotes, toggleCustomerStatus, deleteCustomer } = useAppData();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<'all' | CustomerTier>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [sortBy, setSortBy] = useState<'spent' | 'recent' | 'name' | 'orders'>('spent');

  // Filter and sort customers
  const filteredCustomers = useMemo(() => {
    let result = customers;

    // Filter by tier
    if (filterTier !== 'all') {
      result = result.filter((c) => c.tier === filterTier);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.addresses.some((addr) => addr.toLowerCase().includes(q))
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'spent':
          return b.totalSpent - a.totalSpent;
        case 'recent':
          return new Date(b.lastOrderAt || 0).getTime() - new Date(a.lastOrderAt || 0).getTime();
        case 'name':
          return a.name.localeCompare(b.name, 'ar');
        case 'orders':
          return b.orderCount - a.orderCount;
        default:
          return 0;
      }
    });

    return result;
  }, [customers, filterTier, searchQuery, sortBy]);

  // KPI Stats
  const stats = useMemo(() => {
    return {
      total: customers.length,
      platinum: customers.filter((c) => c.tier === 'platinum').length,
      gold: customers.filter((c) => c.tier === 'gold').length,
      silver: customers.filter((c) => c.tier === 'silver').length,
      bronze: customers.filter((c) => c.tier === 'bronze').length,
      active: customers.filter((c) => c.status === 'active').length,
      blocked: customers.filter((c) => c.status === 'blocked').length,
      totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
      avgRevenue: customers.length
        ? Math.round(customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length)
        : 0,
    };
  }, [customers]);

  // Get customer's recent orders
  const getCustomerOrders = (phone: string) => {
    return orders.filter((o) => o.customerPhone === phone).slice(0, 10);
  };

  const handleOpenCustomer = (customer: CustomerRecord) => {
    setSelectedCustomer(customer);
    setEditingNotes(customer.notes || '');
  };

  const handleSaveNotes = () => {
    if (selectedCustomer) {
      updateCustomerNotes(selectedCustomer.id, editingNotes);
      setSelectedCustomer({ ...selectedCustomer, notes: editingNotes });
    }
  };

  const handleDelete = (customer: CustomerRecord) => {
    if (window.confirm(`هل أنت متأكد من حذف العميل "${customer.name}"؟\nهذا الإجراء لا يمكن التراجع عنه.`)) {
      deleteCustomer(customer.id);
      setSelectedCustomer(null);
    }
  };

  const handleExportCSV = () => {
    const csv = [
      ['الاسم', 'رقم الجوال', 'البريد', 'العنوان الأساسي', 'عدد الطلبات', 'إجمالي الإنفاق', 'النقاط', 'المستوى', 'تاريخ التسجيل', 'آخر طلب'].join(','),
      ...filteredCustomers.map((c) =>
        [
          `"${c.name}"`,
          c.phone,
          c.email || '',
          `"${c.primaryAddress}"`,
          c.orderCount,
          c.totalSpent,
          c.loyaltyPoints,
          tierConfig[c.tier].label,
          new Date(c.registeredAt).toLocaleDateString('ar-EG'),
          c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString('ar-EG') : 'لم يطلب',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elwesam-customers-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const formatDate = (iso?: string) => {
    if (!iso) return 'لم يطلب';
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays === 0) return 'اليوم';
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
    return date.toLocaleDateString('ar-EG');
  };

  return (
    <div className="space-y-5">
      {/* === Header === */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800">قاعدة بيانات العملاء</h2>
          <p className="text-sm text-slate-500 mt-1">
            إجمالي {stats.total} عميل مسجل • {stats.active} نشط
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 active:scale-95 transition"
          >
            <Download className="w-4 h-4" />
            تصدير CSV
          </button>
        </div>
      </div>

      {/* === KPI Cards (Tiers Distribution) === */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard
          label="عملاء بلاتينيون"
          value={stats.platinum}
          icon="💎"
          color="from-purple-500 to-purple-700"
          desc="أعلى 1500+ ج.م"
        />
        <KPICard
          label="عملاء ذهبيون"
          value={stats.gold}
          icon="🥇"
          color="from-amber-500 to-amber-700"
          desc="بين 800-1500 ج.م"
        />
        <KPICard
          label="عملاء فضيون"
          value={stats.silver}
          icon="🥈"
          color="from-slate-500 to-slate-700"
          desc="بين 300-800 ج.م"
        />
        <KPICard
          label="عملاء جدد (برونزيون)"
          value={stats.bronze}
          icon="🥉"
          color="from-orange-500 to-orange-700"
          desc="أقل من 300 ج.م"
        />
      </div>

      {/* Search + Filter + Sort */}
      <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث بالاسم، رقم الجوال، البريد، أو العنوان..."
            className="w-full pr-10 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter tabs + Sort */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Tier filters */}
          <div className="flex gap-1 flex-wrap">
            {([
              { id: 'all', label: 'الكل', count: stats.total },
              { id: 'platinum', label: '💎 بلاتيني', count: stats.platinum },
              { id: 'gold', label: '🥇 ذهبي', count: stats.gold },
              { id: 'silver', label: '🥈 فضي', count: stats.silver },
              { id: 'bronze', label: '🥉 برونزي', count: stats.bronze },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterTier(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 ${
                  filterTier === tab.id
                    ? 'text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                style={
                  filterTier === tab.id
                    ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                    : {}
                }
              >
                {tab.label}
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${filterTier === tab.id ? 'bg-white/20' : 'bg-slate-300'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="ml-auto px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30"
          >
            <option value="spent">الأعلى إنفاقاً</option>
            <option value="orders">الأكثر طلباً</option>
            <option value="recent">آخر نشاط</option>
            <option value="name">الاسم (أ → ي)</option>
          </select>
        </div>
      </div>

      {/* === Customers Table === */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600">العميل</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 hidden md:table-cell">الجوال</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 hidden lg:table-cell">العنوان</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 text-center">الطلبات</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 text-center">الإنفاق</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 hidden sm:table-cell">المستوى</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600 hidden lg:table-cell">آخر طلب</th>
                <th className="px-3 py-3 text-[11px] font-black text-slate-600">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map((customer) => {
                const tier = tierConfig[customer.tier];
                const isBlocked = customer.status === 'blocked';

                return (
                  <tr
                    key={customer.id}
                    className={`hover:bg-slate-50 transition cursor-pointer ${isBlocked ? 'opacity-60' : ''}`}
                    onClick={() => handleOpenCustomer(customer)}
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-black shrink-0 shadow-sm"
                          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                        >
                          {customer.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{customer.name}</p>
                          {customer.email && (
                            <p className="text-[10px] text-slate-500 truncate">{customer.email}</p>
                          )}
                          {isBlocked && (
                            <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded mt-0.5 inline-block">
                              🚫 محظور
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 hidden md:table-cell">
                      <a
                        href={`tel:${customer.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-slate-700 hover:text-[#7A1F2B] font-medium flex items-center gap-1"
                        dir="ltr"
                      >
                        <Phone className="w-3 h-3" />
                        {customer.phone}
                      </a>
                    </td>

                    <td className="px-3 py-3 hidden lg:table-cell">
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed max-w-xs">
                        {customer.primaryAddress}
                      </p>
                      {customer.addresses.length > 1 && (
                        <span className="text-[9px] text-slate-400 font-bold">
                          +{customer.addresses.length - 1} عنوان آخر
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3 text-center">
                      <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-[11px] font-black">
                        <ShoppingBag className="w-3 h-3" />
                        {customer.orderCount}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-center">
                      <p className="text-xs font-black" style={{ color: '#7A1F2B' }}>
                        {customer.totalSpent} ج.م
                      </p>
                      <p className="text-[9px] text-slate-400">متوسط: {customer.averageOrderValue}</p>
                    </td>

                    <td className="px-3 py-3 hidden sm:table-cell">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black ${tier.bg} ${tier.color}`}>
                        {tier.emoji} {tier.label}
                      </span>
                    </td>

                    <td className="px-3 py-3 hidden lg:table-cell">
                      <span className="text-[11px] text-slate-500 font-medium">
                        {formatDate(customer.lastOrderAt)}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={`tel:${customer.phone}`}
                          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                          title="اتصال"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`https://wa.me/2${customer.phone}`}
                          target="_blank"
                          rel="noopener"
                          className="p-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 transition"
                          title="واتساب"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => handleOpenCustomer(customer)}
                          className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition"
                          title="عرض التفاصيل"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <UserPlus className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-bold text-slate-500">لا يوجد عملاء مطابقون لبحثك</p>
            <p className="text-[11px] text-slate-400 mt-1">جرب تعديل المرشحات أو البحث</p>
          </div>
        )}

        {filteredCustomers.length > 0 && (
          <div className="bg-slate-50/50 px-4 py-2 border-t border-slate-100 text-[11px] text-slate-500 font-bold flex justify-between">
            <span>إجمالي العملاء المعروضين: {filteredCustomers.length}</span>
            <span>إجمالي إيراداتهم: {filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString()} ج.م</span>
          </div>
        )}
      </div>

      {/* === Customer Detail Modal === */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          orders={getCustomerOrders(selectedCustomer.phone)}
          editingNotes={editingNotes}
          setEditingNotes={setEditingNotes}
          onSaveNotes={handleSaveNotes}
          onToggleStatus={() => {
            toggleCustomerStatus(selectedCustomer.id);
            setSelectedCustomer({
              ...selectedCustomer,
              status: selectedCustomer.status === 'active' ? 'blocked' : 'active',
            });
          }}
          onDelete={() => handleDelete(selectedCustomer)}
          onClose={() => setSelectedCustomer(null)}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

// ============================================
// KPI Card Component
// ============================================
const KPICard: React.FC<{
  label: string;
  value: number;
  icon: string;
  color: string;
  desc: string;
}> = ({ label, value, icon, color, desc }) => (
  <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 relative overflow-hidden">
    <div className={`absolute -left-4 -bottom-4 w-20 h-20 rounded-full opacity-10 bg-gradient-to-br ${color}`}></div>
    <div className="relative">
      <div className="flex items-center justify-between mb-2">
        <span className="text-3xl">{icon}</span>
        <span className="text-2xl font-black text-slate-800">{value}</span>
      </div>
      <p className="text-[11px] font-bold text-slate-700">{label}</p>
      <p className="text-[9px] text-slate-400 mt-0.5">{desc}</p>
    </div>
  </div>
);

// ============================================
// Customer Detail Modal
// ============================================
interface CustomerDetailModalProps {
  customer: CustomerRecord;
  orders: AdminOrder[];
  editingNotes: string;
  setEditingNotes: (s: string) => void;
  onSaveNotes: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
  onClose: () => void;
  formatDate: (iso?: string) => string;
}

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  orders,
  editingNotes,
  setEditingNotes,
  onSaveNotes,
  onToggleStatus,
  onDelete,
  onClose,
  formatDate,
}) => {
  const tier = tierConfig[customer.tier];
  const isBlocked = customer.status === 'blocked';

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Modal Header */}
        <div
          className="text-white p-5 rounded-t-3xl sticky top-0 z-10"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-black shrink-0 shadow-lg"
                style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.05))', backdropFilter: 'blur(10px)' }}
              >
                {customer.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-black truncate">{customer.name}</h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${tier.bg} ${tier.color}`}>
                    {tier.emoji} {tier.label}
                  </span>
                  {isBlocked && (
                    <span className="text-[10px] bg-red-200 text-red-800 font-bold px-2 py-0.5 rounded-lg">
                      🚫 محظور
                    </span>
                  )}
                </div>
                <p className="text-amber-200 text-[10px] mt-1 font-medium">
                  عميل منذ {formatDate(customer.registeredAt)}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Contact Info */}
          <section>
            <h4 className="text-xs font-black text-slate-800 mb-2 flex items-center gap-1.5">
              📞 معلومات الاتصال
            </h4>
            <div className="bg-slate-50 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">رقم الجوال:</span>
                <a href={`tel:${customer.phone}`} className="font-black text-slate-800 hover:text-[#7A1F2B]" dir="ltr">
                  +2 {customer.phone}
                </a>
              </div>
              {customer.email && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">البريد:</span>
                  <a href={`mailto:${customer.email}`} className="font-bold text-slate-800 hover:text-[#7A1F2B] truncate">
                    {customer.email}
                  </a>
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">طريقة الدفع المفضلة:</span>
                <span className="font-bold text-slate-800">{customer.preferredPayment || 'غير محدد'}</span>
              </div>

              {/* Quick Contact Buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <a
                  href={`tel:${customer.phone}`}
                  className="flex-1 py-2 text-center text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  اتصال مباشر
                </a>
                <a
                  href={`https://wa.me/2${customer.phone}`}
                  target="_blank"
                  rel="noopener"
                  className="flex-1 py-2 text-center text-xs font-bold rounded-lg bg-green-500 text-white hover:bg-green-600 active:scale-95 transition flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  واتساب
                </a>
                {customer.email && (
                  <a
                    href={`mailto:${customer.email}`}
                    className="flex-1 py-2 text-center text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    إيميل
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Stats Grid */}
          <section>
            <h4 className="text-xs font-black text-slate-800 mb-2 flex items-center gap-1.5">
              📊 إحصائيات العميل
            </h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <StatBox icon={ShoppingBag} value={customer.orderCount} label="إجمالي الطلبات" color="bg-blue-100 text-blue-700" />
              <StatBox icon={TrendingUp} value={`${customer.totalSpent}`} label="إجمالي الإنفاق (ج.م)" color="bg-emerald-100 text-emerald-700" />
              <StatBox icon={Star} value={customer.averageOrderValue} label="متوسط الطلب (ج.م)" color="bg-amber-100 text-amber-700" />
              <StatBox icon={Award} value={customer.loyaltyPoints} label="نقاط الولاء" color="bg-purple-100 text-purple-700" />
            </div>
          </section>

          {/* Addresses */}
          <section>
            <h4 className="text-xs font-black text-slate-800 mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#7A1F2B]" />
              العناوين المسجلة ({customer.addresses.length})
            </h4>
            <div className="space-y-2">
              {customer.addresses.map((addr, idx) => (
                <div
                  key={idx}
                  className={`bg-slate-50 rounded-xl p-3 flex items-start gap-2 border ${
                    addr === customer.primaryAddress ? 'border-[#7A1F2B] bg-amber-50/40' : 'border-slate-100'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    {addr === customer.primaryAddress && (
                      <span className="inline-block text-[9px] font-black px-1.5 py-0.5 bg-[#7A1F2B] text-white rounded mb-1">
                        📍 العنوان الأساسي
                      </span>
                    )}
                    <p className="text-xs text-slate-700 leading-relaxed">{addr}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Orders */}
          {orders.length > 0 && (
            <section>
              <h4 className="text-xs font-black text-slate-800 mb-2 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#7A1F2B]" />
                آخر الطلبات ({orders.length})
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {orders.map((order) => (
                  <div key={order.id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-800">{order.id}</p>
                      <p className="text-[10px] text-slate-500">
                        {order.items.length} عنصر • {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-black" style={{ color: '#7A1F2B' }}>
                        {order.total} ج.م
                      </p>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          order.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-700'
                            : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {order.status === 'delivered' ? 'تم التسليم' : order.status === 'cancelled' ? 'ملغي' : 'نشط'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Admin Notes */}
          <section>
            <h4 className="text-xs font-black text-slate-800 mb-2 flex items-center gap-1.5">
              📝 ملاحظات إدارية
            </h4>
            <textarea
              value={editingNotes}
              onChange={(e) => setEditingNotes(e.target.value)}
              placeholder="أضف ملاحظات خاصة عن هذا العميل (مفضلات الطعام، تعليمات التوصيل، إلخ...)"
              rows={3}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white resize-none leading-relaxed"
            />
            <button
              onClick={onSaveNotes}
              className="w-full mt-2 py-2 rounded-xl text-white text-xs font-bold transition active:scale-95"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              💾 حفظ الملاحظات
            </button>
          </section>

          {/* Danger Zone */}
          <section className="border-t-2 border-red-100 pt-4">
            <h4 className="text-xs font-black text-red-700 mb-2">⚠️ منطقة خطرة</h4>
            <div className="flex gap-2">
              <button
                onClick={onToggleStatus}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1.5 ${
                  isBlocked
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-amber-500 text-white hover:bg-amber-600'
                }`}
              >
                {isBlocked ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    إلغاء الحظر
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    حظر العميل
                  </>
                )}
              </button>
              <button
                onClick={onDelete}
                className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف نهائي
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ icon: React.ElementType; value: string | number; label: string; color: string }> = ({
  icon: Icon,
  value,
  label,
  color,
}) => (
  <div className={`${color} rounded-xl p-2.5 text-center`}>
    <Icon className="w-4 h-4 mx-auto mb-1" />
    <p className="text-base font-black leading-tight">{value}</p>
    <p className="text-[9px] font-bold leading-tight mt-0.5">{label}</p>
  </div>
);
