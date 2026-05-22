import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Eye,
  Phone,
  MapPin,
  Printer,
  ChevronLeft,
  ChevronRight,
  XCircle,
} from 'lucide-react';
import { AdminOrder } from '../data/adminMockData';

interface AdminOrdersProps {
  orders: AdminOrder[];
  onUpdateStatus: (orderId: string, newStatus: AdminOrder['status']) => void;
}

const statusConfig: { [key in AdminOrder['status']]: { label: string; color: string; bg: string } } = {
  new: { label: 'طلب جديد', color: 'text-blue-700', bg: 'bg-blue-100' },
  preparing: { label: 'يتم تحضيره', color: 'text-amber-700', bg: 'bg-amber-100' },
  baking: { label: 'في الفرن', color: 'text-orange-700', bg: 'bg-orange-100' },
  delivering: { label: 'جاري التوصيل', color: 'text-purple-700', bg: 'bg-purple-100' },
  delivered: { label: 'تم التسليم', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  cancelled: { label: 'ملغي', color: 'text-red-700', bg: 'bg-red-100' },
};

const paymentLabels: { [key: string]: { label: string; color: string } } = {
  cash: { label: 'كاش', color: 'bg-slate-100 text-slate-700' },
  card: { label: 'بطاقة بنكية', color: 'bg-blue-100 text-blue-700' },
  applepay: { label: 'Apple Pay', color: 'bg-gray-800 text-white' },
  vodafone: { label: 'فودافون كاش', color: 'bg-red-100 text-red-700' },
  orange: { label: 'أورانج كاش', color: 'bg-orange-100 text-orange-700' },
  etisalat: { label: 'اتصالات كاش', color: 'bg-green-100 text-green-700' },
};

export const AdminOrders: React.FC<AdminOrdersProps> = ({ orders, onUpdateStatus }) => {
  const [filter, setFilter] = useState<'all' | AdminOrder['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter & search
  const filteredOrders = useMemo(() => {
    let result = orders;
    if (filter !== 'all') result = result.filter((o) => o.status === filter);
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
  }, [orders, filter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const statusCounts = useMemo(() => {
    const counts: { [key: string]: number } = { all: orders.length };
    Object.keys(statusConfig).forEach((s) => {
      counts[s] = orders.filter((o) => o.status === s).length;
    });
    return counts;
  }, [orders]);

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} د`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `منذ ${diffHr} س`;
    return date.toLocaleDateString('ar-EG', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-800">إدارة الأوردرات</h2>
        <p className="text-sm text-slate-500 mt-1">
          متابعة وإدارة جميع طلبات العملاء — إجمالي {orders.length} طلب
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'new', label: statusConfig.new.label },
            { id: 'preparing', label: statusConfig.preparing.label },
            { id: 'baking', label: statusConfig.baking.label },
            { id: 'delivering', label: statusConfig.delivering.label },
            { id: 'delivered', label: statusConfig.delivered.label },
            { id: 'cancelled', label: statusConfig.cancelled.label },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setFilter(tab.id as any);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                filter === tab.id
                  ? 'text-white shadow-md'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
              style={filter === tab.id ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' } : {}}
            >
              {tab.label}
              <span
                className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                  filter === tab.id ? 'bg-white/20' : 'bg-slate-200'
                }`}
              >
                {statusCounts[tab.id] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث برقم الطلب أو اسم العميل أو رقم التليفون..."
            className="w-full pr-10 pl-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 shadow-sm"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <button className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2 hover:bg-slate-50 shadow-sm">
          <Filter className="w-4 h-4" />
          مرشحات متقدمة
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">رقم الطلب</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">العميل</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600 hidden md:table-cell">الفرع</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600 hidden lg:table-cell">الدفع</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">الإجمالي</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">الحالة</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600 hidden md:table-cell">الوقت</th>
                <th className="px-4 py-3 text-[11px] font-black text-slate-600">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold text-slate-800">{order.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
                        style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                      >
                        {order.customerName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{order.customerName}</p>
                        <p className="text-[10px] text-slate-500">{order.customerPhone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-[11px] text-slate-600">{order.branch}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${paymentLabels[order.paymentMethod]?.color || 'bg-slate-100'}`}>
                      {paymentLabels[order.paymentMethod]?.label || order.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-black text-slate-800">{order.total} ج.م</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${statusConfig[order.status].bg} ${statusConfig[order.status].color}`}>
                      {statusConfig[order.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-[10px] text-slate-500">{formatTime(order.createdAt)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-700 transition"
                      title="عرض التفاصيل"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paginatedOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm text-slate-400">لا توجد طلبات مطابقة لبحثك حالياً</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50">
            <p className="text-[11px] text-slate-500 font-medium">
              عرض {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredOrders.length)} من {filteredOrders.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 px-3">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="text-white p-5 rounded-t-3xl"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-black">تفاصيل الطلب</h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 rounded-full hover:bg-white/10"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <p className="text-amber-200 text-xs font-bold">رقم الطلب: {selectedOrder.id}</p>
              <p className="text-amber-100 text-[10px] mt-1">{formatTime(selectedOrder.createdAt)}</p>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {/* Status Update Buttons */}
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">تحديث حالة الطلب:</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['preparing', 'baking', 'delivering', 'delivered', 'cancelled'] as AdminOrder['status'][]).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => {
                          onUpdateStatus(selectedOrder.id, status);
                          setSelectedOrder({ ...selectedOrder, status });
                        }}
                        disabled={selectedOrder.status === status}
                        className={`p-2 rounded-lg text-[10px] font-bold transition ${
                          selectedOrder.status === status
                            ? `${statusConfig[status].bg} ${statusConfig[status].color} ring-2 ring-current opacity-80`
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {statusConfig[status].label}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
                <h6 className="text-xs font-black text-slate-800 mb-2">معلومات العميل</h6>
                <div className="flex items-center gap-2 text-xs">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black"
                    style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                  >
                    {selectedOrder.customerName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{selectedOrder.customerName}</p>
                    <a href={`tel:${selectedOrder.customerPhone}`} className="text-[10px] text-slate-600 hover:text-[#7A1F2B] flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {selectedOrder.customerPhone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-xs pt-2 border-t border-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                  <span className="text-slate-700">{selectedOrder.address}</span>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h6 className="text-xs font-black text-slate-800 mb-2">المنتجات المطلوبة</h6>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{item.name}</p>
                        <p className="text-[10px] text-slate-500">الكمية: {item.quantity}</p>
                      </div>
                      <span className="text-xs font-black text-slate-800">
                        {item.price * item.quantity} ج.م
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-amber-50 rounded-2xl p-4 space-y-1 border border-amber-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">طريقة الدفع:</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${paymentLabels[selectedOrder.paymentMethod]?.color}`}>
                    {paymentLabels[selectedOrder.paymentMethod]?.label}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">الفرع:</span>
                  <span className="font-bold text-slate-800">{selectedOrder.branch}</span>
                </div>
                {selectedOrder.driver && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">المندوب:</span>
                    <span className="font-bold text-slate-800">{selectedOrder.driver}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-amber-200 mt-2">
                  <span className="text-sm font-black text-slate-800">الإجمالي الكلي:</span>
                  <span className="text-lg font-black" style={{ color: '#7A1F2B' }}>
                    {selectedOrder.total} ج.م
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  طباعة الإيصال
                </button>
                <a
                  href={`tel:${selectedOrder.customerPhone}`}
                  className="flex-1 px-4 py-2.5 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                >
                  <Phone className="w-4 h-4" />
                  اتصال بالعميل
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
