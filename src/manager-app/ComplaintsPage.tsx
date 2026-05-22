import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  MessageSquareWarning,
  Clock,
  CheckCircle2,
  Phone,
  MessageCircle,
  Send,
  X,
  AlertTriangle,
  ChefHat,
  Bike,
} from 'lucide-react';
import { SharedStateManager, Complaint, notifyComplaintReply } from '../sync/crossAppSync';
import { playOrderSuccessSound } from '../utils/uiEffects';

interface ComplaintsPageProps {
  onBack: () => void;
}

const complaintTypeConfig: Record<Complaint['type'], { label: string; icon: React.ElementType; color: string }> = {
  late: { label: 'تأخير الطلب', icon: Clock, color: 'bg-amber-100 text-amber-700' },
  'wrong-order': { label: 'طلب خاطئ', icon: AlertTriangle, color: 'bg-orange-100 text-orange-700' },
  'food-quality': { label: 'جودة الأكل', icon: ChefHat, color: 'bg-red-100 text-red-700' },
  driver: { label: 'مشكلة مع المندوب', icon: Bike, color: 'bg-purple-100 text-purple-700' },
  other: { label: 'أخرى', icon: MessageSquareWarning, color: 'bg-slate-100 text-slate-700' },
};

const statusConfig: Record<Complaint['status'], { label: string; color: string; icon: React.ElementType }> = {
  new: { label: 'جديدة', color: 'bg-red-100 text-red-700 border-red-200', icon: AlertTriangle },
  'in-progress': { label: 'قيد المعالجة', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  resolved: { label: 'تم الحل', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  closed: { label: 'مغلقة', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: X },
};

export const ComplaintsPage: React.FC<ComplaintsPageProps> = ({ onBack }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<'all' | Complaint['status']>('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // Load complaints
  useEffect(() => {
    const load = () => setComplaints(SharedStateManager.load<Complaint[]>('complaints', []));
    load();
    // Refresh every 2 seconds for live updates
    const interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  const counts = {
    all: complaints.length,
    new: complaints.filter((c) => c.status === 'new').length,
    'in-progress': complaints.filter((c) => c.status === 'in-progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
    closed: complaints.filter((c) => c.status === 'closed').length,
  };

  const formatTime = (iso: string) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diff < 1) return 'الآن';
    if (diff < 60) return `منذ ${diff} د`;
    if (diff < 1440) return `منذ ${Math.floor(diff / 60)} س`;
    return `منذ ${Math.floor(diff / 1440)} يوم`;
  };

  const handleReply = (complaintId: string, reply: string) => {
    notifyComplaintReply(complaintId, reply);
    playOrderSuccessSound();
    setSelectedComplaint(null);
    // Reload
    setComplaints(SharedStateManager.load<Complaint[]>('complaints', []));
  };

  const handleUpdateStatus = (complaintId: string, newStatus: Complaint['status']) => {
    const updated = complaints.map((c) =>
      c.id === complaintId ? { ...c, status: newStatus } : c
    );
    SharedStateManager.save('complaints', updated);
    setComplaints(updated);
    if (selectedComplaint?.id === complaintId) {
      setSelectedComplaint({ ...selectedComplaint, status: newStatus });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* Header */}
      <div
        className="text-white px-3 pt-3 pb-4 relative overflow-hidden shrink-0"
        style={{
          background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>

        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <button
            onClick={onBack}
            className="w-9 h-9 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/25 active:scale-95 transition"
          >
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <div className="text-center flex-1">
            <p className="text-[10px] text-amber-200 font-bold">⚠️ شكاوي العملاء</p>
            <h1 className="text-base font-black">إدارة الشكاوي والمشاكل</h1>
          </div>
          <div className="w-9 h-9 bg-amber-400 text-amber-900 rounded-xl flex items-center justify-center font-black text-xs">
            {counts.new}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-1.5 relative z-10">
          <MiniStat label="🆕 جديدة" count={counts.new} pulse={counts.new > 0} />
          <MiniStat label="⏳ قيد المعالجة" count={counts['in-progress']} />
          <MiniStat label="✅ محلولة" count={counts.resolved} />
          <MiniStat label="📁 مغلقة" count={counts.closed} />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-3 space-y-2 pb-6">
        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {(['all', 'new', 'in-progress', 'resolved', 'closed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap transition shrink-0 ${
                filter === status
                  ? 'text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
              style={
                filter === status
                  ? { background: 'linear-gradient(135deg, #dc2626, #991b1b)' }
                  : {}
              }
            >
              {status === 'all' ? 'الكل' : statusConfig[status].label} ({counts[status]})
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-700">
            <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-black text-slate-700 dark:text-slate-300">
              مفيش شكاوي حالياً 🎉
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              {filter === 'all'
                ? 'العملاء سعداء بالخدمة!'
                : 'لا توجد شكاوي في هذه الحالة'}
            </p>
          </div>
        ) : (
          filtered.map((complaint) => {
            const type = complaintTypeConfig[complaint.type];
            const status = statusConfig[complaint.status];
            const TypeIcon = type.icon;

            return (
              <div
                key={complaint.id}
                onClick={() => setSelectedComplaint(complaint)}
                className="bg-white dark:bg-slate-800 rounded-2xl p-3 border-2 border-slate-100 dark:border-slate-700 shadow-sm cursor-pointer hover:shadow-md transition active:scale-98"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className={`w-8 h-8 rounded-full ${type.color} flex items-center justify-center shrink-0`}>
                      <TypeIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800 dark:text-white truncate">
                        {complaint.customerName}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                        {complaint.customerPhone}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${status.color}`}>
                    {status.label}
                  </span>
                </div>

                <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg mb-1.5">
                  💬 {complaint.message}
                </p>

                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded font-bold ${type.color}`}>{type.label}</span>
                    {complaint.orderId && (
                      <span className="text-slate-500 dark:text-slate-400 font-bold">
                        📋 {complaint.orderId.slice(-6)}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400 font-bold">{formatTime(complaint.createdAt)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detail Modal */}
      {selectedComplaint && (
        <ComplaintDetailModal
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          onReply={(reply) => handleReply(selectedComplaint.id, reply)}
          onStatusChange={(status) => handleUpdateStatus(selectedComplaint.id, status)}
          formatTime={formatTime}
        />
      )}
    </div>
  );
};

const MiniStat: React.FC<{ label: string; count: number; pulse?: boolean }> = ({ label, count, pulse }) => (
  <div className={`bg-white/15 backdrop-blur-md rounded-xl p-2 text-center text-white border border-white/20 ${pulse ? 'ring-1 ring-amber-300 animate-pulse' : ''}`}>
    <p className="text-[9px] font-bold text-amber-100">{label}</p>
    <p className="text-base font-black mt-0.5">{count}</p>
  </div>
);

// === Detail Modal ===
const ComplaintDetailModal: React.FC<{
  complaint: Complaint;
  onClose: () => void;
  onReply: (reply: string) => void;
  onStatusChange: (status: Complaint['status']) => void;
  formatTime: (iso: string) => string;
}> = ({ complaint, onClose, onReply, onStatusChange, formatTime }) => {
  const [replyText, setReplyText] = useState(complaint.reply || '');
  const type = complaintTypeConfig[complaint.type];
  const status = statusConfig[complaint.status];

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-4 sticky top-0 z-10 shrink-0"
          style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)' }}
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-amber-200 font-bold">⚠️ تفاصيل الشكوى</p>
              <h3 className="text-base font-black truncate">{complaint.customerName}</h3>
              <p className="text-[10px] text-amber-100 mt-0.5" dir="ltr">
                {complaint.customerPhone}
              </p>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Contact */}
          <div className="flex gap-1.5">
            <a
              href={`tel:${complaint.customerPhone}`}
              className="flex-1 py-2 bg-white/15 backdrop-blur rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-95"
            >
              <Phone className="w-3.5 h-3.5" />
              اتصال
            </a>
            <a
              href={`https://wa.me/2${complaint.customerPhone}`}
              target="_blank"
              rel="noopener"
              className="flex-1 py-2 bg-white/15 backdrop-blur rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-95"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              واتساب
            </a>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Type + Status */}
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-black px-3 py-1 rounded-full ${type.color}`}>
              📋 {type.label}
            </span>
            <span className={`text-xs font-black px-3 py-1 rounded-full border ${status.color}`}>
              {status.label}
            </span>
            {complaint.orderId && (
              <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-full">
                📦 {complaint.orderId.slice(-8)}
              </span>
            )}
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 px-2 py-1">
              ⏰ {formatTime(complaint.createdAt)}
            </span>
          </div>

          {/* Complaint message */}
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-2xl p-3">
            <p className="text-[10px] font-black text-red-700 dark:text-red-300 mb-1">رسالة الشكوى:</p>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
              {complaint.message}
            </p>
          </div>

          {/* Status Change */}
          <div>
            <p className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-2">تغيير الحالة:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(['new', 'in-progress', 'resolved', 'closed'] as const).map((s) => {
                const sCfg = statusConfig[s];
                const isActive = complaint.status === s;
                return (
                  <button
                    key={s}
                    onClick={() => onStatusChange(s)}
                    disabled={isActive}
                    className={`py-2 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 border-2 ${
                      isActive
                        ? `${sCfg.color} opacity-60 cursor-not-allowed`
                        : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {sCfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reply Section */}
          <div>
            <p className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-2">الرد على العميل:</p>
            {complaint.reply ? (
              <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-3 mb-2">
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  ✅ تم الرد سابقاً:
                </p>
                <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {complaint.reply}
                </p>
                {complaint.repliedAt && (
                  <p className="text-[9px] text-emerald-700 dark:text-emerald-400 mt-1">
                    📅 {formatTime(complaint.repliedAt)}
                  </p>
                )}
              </div>
            ) : null}

            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="اكتب ردك على الشكوى هنا..."
              rows={3}
              className="w-full p-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white resize-none leading-relaxed"
            />

            <button
              onClick={() => {
                if (replyText.trim()) {
                  onReply(replyText.trim());
                }
              }}
              disabled={!replyText.trim()}
              className="w-full mt-2 py-2.5 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)' }}
            >
              <Send className="w-4 h-4" />
              {complaint.reply ? 'تحديث الرد' : 'إرسال الرد للعميل'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
