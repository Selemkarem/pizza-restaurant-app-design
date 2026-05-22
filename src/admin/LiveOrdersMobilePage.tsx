import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Search,
  Bell,
  ChefHat,
  Bike,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';
import { useAppData } from '../context/AppDataContext';
import { DriverSelectorModal } from './DriverSelectorModal';
import { OrderCard } from './OrderCardCompact';

type LiveStatus = 'new' | 'preparing' | 'baking' | 'delivering' | 'delivered';

interface LiveOrdersMobilePageProps {
  onBack: () => void;
}

export const LiveOrdersMobilePage: React.FC<LiveOrdersMobilePageProps> = ({ onBack }) => {
  const { adminOrders: orders, updateOrderStatus, assignOrderDriver } = useAppData();
  const [filterStatus, setFilterStatus] = useState<'all' | LiveStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [driverModalOrder, setDriverModalOrder] = useState<AdminOrder | null>(null);

  const handleStatusChange = (order: AdminOrder, newStatus: AdminOrder['status']) => {
    if (newStatus === 'delivering' && !order.driver) {
      setDriverModalOrder(order);
      return;
    }
    updateOrderStatus(order.id, newStatus);
  };

  // Filter orders
  const liveOrders = useMemo(() => {
    let result = orders;
    if (filterStatus === 'all') {
      result = result.filter((o) =>
        ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
      );
    } else {
      result = result.filter((o) => o.status === filterStatus);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q)
      );
    }

    return result;
  }, [orders, filterStatus, searchQuery]);

  const counts = useMemo(
    () => ({
      all: orders.filter((o) =>
        ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
      ).length,
      new: orders.filter((o) => o.status === 'new').length,
      preparing: orders.filter((o) => o.status === 'preparing').length,
      baking: orders.filter((o) => o.status === 'baking').length,
      delivering: orders.filter((o) => o.status === 'delivering').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
    }),
    [orders]
  );

  const formatTime = (iso: string) => {
    const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} د`;
    return `منذ ${Math.floor(diffMin / 60)} س`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* === Header === */}
      <div
        className="text-white px-3 pt-3 pb-4 relative overflow-hidden shrink-0"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <button
            onClick={onBack}
            className="w-9 h-9 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/25 active:scale-95 transition"
          >
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <div className="text-center flex-1">
            <p className="text-[10px] text-amber-200 font-bold">🔴 مباشر</p>
            <h1 className="text-base font-black">متابعة الأوردرات المباشرة</h1>
          </div>
          <div className="w-9 h-9 bg-amber-400 text-amber-900 rounded-xl flex items-center justify-center font-black text-xs shadow">
            {counts.all}
          </div>
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-4 gap-1.5 relative z-10">
          <StatBadge icon={Bell} label="جديد" count={counts.new} color="bg-blue-500" pulse={counts.new > 0} />
          <StatBadge icon={ChefHat} label="يحضر" count={counts.preparing} color="bg-amber-500" />
          <StatBadge icon={Package} label="فرن" count={counts.baking} color="bg-orange-500" />
          <StatBadge icon={Bike} label="يوصل" count={counts.delivering} color="bg-purple-500" />
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 p-3 space-y-2 pb-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث بالاسم أو الرقم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'all' as const, label: 'الكل', count: counts.all },
            { id: 'new' as const, label: '🔔 جديد', count: counts.new },
            { id: 'preparing' as const, label: '👨‍🍳 يحضر', count: counts.preparing },
            { id: 'baking' as const, label: '🔥 فرن', count: counts.baking },
            { id: 'delivering' as const, label: '🛵 يوصل', count: counts.delivering },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition whitespace-nowrap flex items-center gap-1 shrink-0 ${
                filterStatus === tab.id
                  ? 'text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
              style={
                filterStatus === tab.id
                  ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                  : {}
              }
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                    filterStatus === tab.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* === Order Cards === */}
        {liveOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center mt-3">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-black text-slate-700 dark:text-slate-300">
              مفيش طلبات نشطة دلوقتي 🎉
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {searchQuery ? 'جرّب تبحث بكلمة تانية' : 'كل الطلبات تم تسليمها بنجاح'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {liveOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onAdvance={(newStatus) => handleStatusChange(order, newStatus)}
                formatTime={formatTime}
              />
            ))}
          </div>
        )}
      </div>

      {/* Driver Selector Modal */}
      <DriverSelectorModal
        isOpen={!!driverModalOrder}
        orderArea={driverModalOrder?.address}
        onClose={() => setDriverModalOrder(null)}
        onSelectDriver={(driverName: string, driverPhone: string) => {
          if (driverModalOrder) {
            assignOrderDriver(driverModalOrder.id, driverName, driverPhone);
          }
        }}
      />
    </div>
  );
};

// === Stat Badge ===
const StatBadge: React.FC<{
  icon: React.ElementType;
  label: string;
  count: number;
  color: string;
  pulse?: boolean;
}> = ({ icon: Icon, label, count, color, pulse }) => (
  <div
    className={`bg-white/15 backdrop-blur-md rounded-xl p-2 text-center text-white border border-white/20 ${
      pulse ? 'ring-1 ring-amber-300 animate-pulse' : ''
    }`}
  >
    <div className={`w-6 h-6 rounded-lg ${color} mx-auto flex items-center justify-center shadow mb-1`}>
      <Icon className="w-3 h-3 text-white" strokeWidth={2.5} />
    </div>
    <p className="text-[9px] font-bold text-amber-100">{label}</p>
    <p className="text-sm font-black mt-0.5">{count}</p>
  </div>
);
