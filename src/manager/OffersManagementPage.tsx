import React, { useState } from 'react';
import {
  ArrowRight,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  Tag,
  TrendingUp,
  Copy,
  Search,
  Power,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  PromoOffer,
  offerColors,
  offerEmojis,
  discountTypeLabels,
} from '../data/offersData';
import { playClickSound, playOrderSuccessSound } from '../utils/uiEffects';

interface OffersManagementPageProps {
  onBack: () => void;
}

export const OffersManagementPage: React.FC<OffersManagementPageProps> = ({ onBack }) => {
  const { offers, addOffer, updateOffer, deleteOffer, toggleOfferStatus } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [editingOffer, setEditingOffer] = useState<PromoOffer | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Filter offers
  const filteredOffers = offers.filter((offer) => {
    if (filterStatus === 'active' && !offer.isActive) return false;
    if (filterStatus === 'inactive' && offer.isActive) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !offer.title.toLowerCase().includes(q) &&
        !offer.code.toLowerCase().includes(q) &&
        !offer.description.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  // Stats
  const stats = {
    total: offers.length,
    active: offers.filter((o) => o.isActive).length,
    inactive: offers.filter((o) => !o.isActive).length,
    totalUsage: offers.reduce((sum, o) => sum + o.usageCount, 0),
  };

  const handleDelete = (offer: PromoOffer) => {
    if (window.confirm(`هل أنت متأكد من حذف العرض "${offer.title}"؟`)) {
      deleteOffer(offer.id);
      playClickSound();
    }
  };

  const handleCopyCode = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      alert(`✅ تم نسخ الكود: ${code}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col" dir="rtl">
      {/* === Header === */}
      <div
        className="text-white px-3 pt-3 pb-5 relative overflow-hidden shrink-0"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B 0%, #5c1620 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px',
        }}
      >
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-4 relative z-10">
          <button
            onClick={onBack}
            className="w-9 h-9 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center hover:bg-white/25 active:scale-95 transition"
          >
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <div className="text-center flex-1">
            <p className="text-[10px] text-amber-200 font-bold">🎁 إدارة العروض</p>
            <h1 className="text-base font-black">العروض الترويجية</h1>
          </div>
          <div className="w-9 h-9 bg-amber-400 text-amber-900 rounded-xl flex items-center justify-center font-black text-xs">
            {stats.active}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-1.5 relative z-10">
          <StatBox label="📦 الكل" count={stats.total} />
          <StatBox label="✅ نشطة" count={stats.active} highlight />
          <StatBox label="⏸️ متوقفة" count={stats.inactive} />
          <StatBox label="📊 الاستخدام" count={stats.totalUsage} />
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 p-3 space-y-2 pb-24">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="بحث عن عرض بالاسم أو الكود..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5">
          {([
            { id: 'all', label: 'الكل', count: stats.total },
            { id: 'active', label: '✅ نشطة', count: stats.active },
            { id: 'inactive', label: '⏸️ متوقفة', count: stats.inactive },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`flex-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition flex items-center justify-center gap-1 ${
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
              <span
                className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                  filterStatus === tab.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* === Offers List === */}
        {filteredOffers.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-700">
            <Tag className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-black text-slate-700 dark:text-slate-300">
              {searchQuery ? 'لا توجد عروض مطابقة' : 'لا توجد عروض حالياً'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              اضغط الزر بالأسفل لإضافة عرض جديد
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                onEdit={() => setEditingOffer(offer)}
                onDelete={() => handleDelete(offer)}
                onToggle={() => toggleOfferStatus(offer.id)}
                onCopyCode={() => handleCopyCode(offer.code)}
              />
            ))}
          </div>
        )}
      </div>

      {/* === Floating Add Button === */}
      <button
        onClick={() => {
          playClickSound();
          setIsAdding(true);
        }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 text-white font-black text-sm rounded-2xl shadow-2xl flex items-center gap-2 active:scale-95 transition"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B, #5c1620)',
          boxShadow: '0 10px 30px -5px rgba(122, 31, 43, 0.5)',
        }}
      >
        <Plus className="w-5 h-5" />
        إضافة عرض جديد
      </button>

      {/* === Modal === */}
      {(isAdding || editingOffer) && (
        <OfferFormModal
          offer={editingOffer}
          existingCodes={offers.map((o) => o.code)}
          onSave={(data) => {
            if (editingOffer) {
              updateOffer(editingOffer.id, data);
            } else {
              addOffer(data);
            }
            playOrderSuccessSound();
            setEditingOffer(null);
            setIsAdding(false);
          }}
          onClose={() => {
            setEditingOffer(null);
            setIsAdding(false);
          }}
        />
      )}
    </div>
  );
};

// === Stat Box ===
const StatBox: React.FC<{ label: string; count: number; highlight?: boolean }> = ({
  label,
  count,
  highlight,
}) => (
  <div
    className={`bg-white/15 backdrop-blur-md rounded-xl p-2 text-center text-white border border-white/20 ${
      highlight ? 'ring-1 ring-amber-300 animate-pulse' : ''
    }`}
  >
    <p className="text-[9px] font-bold text-amber-100">{label}</p>
    <p className="text-base font-black mt-0.5">{count}</p>
  </div>
);

// === Offer Card ===
const OfferCard: React.FC<{
  offer: PromoOffer;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onCopyCode: () => void;
}> = ({ offer, onEdit, onDelete, onToggle, onCopyCode }) => {
  const isExpired = offer.validUntil && new Date(offer.validUntil) < new Date();

  return (
    <div
      className={`bg-gradient-to-br ${offer.bgColor} text-white rounded-2xl shadow-lg overflow-hidden relative ${
        !offer.isActive ? 'opacity-60' : ''
      }`}
    >
      {/* Decorative */}
      <div className="absolute -top-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>

      <div className="relative p-3.5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-2.5">
          <div className="text-3xl shrink-0">{offer.emoji}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
              {offer.isActive ? (
                <span className="text-[9px] bg-white/25 backdrop-blur px-1.5 py-0.5 rounded font-black flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse"></span>
                  نشط
                </span>
              ) : (
                <span className="text-[9px] bg-white/15 backdrop-blur px-1.5 py-0.5 rounded font-black">
                  ⏸️ متوقف
                </span>
              )}
              {isExpired && (
                <span className="text-[9px] bg-red-500/30 backdrop-blur px-1.5 py-0.5 rounded font-black">
                  ⏰ منتهي الصلاحية
                </span>
              )}
              <span className="text-[9px] bg-white/15 backdrop-blur px-1.5 py-0.5 rounded font-bold">
                {discountTypeLabels[offer.discountType]}
              </span>
            </div>
            <h3 className="font-black text-sm leading-tight">{offer.title}</h3>
            <p className="text-[10px] text-white/90 mt-0.5 leading-relaxed line-clamp-2">
              {offer.description}
            </p>
          </div>
        </div>

        {/* Code + discount value */}
        <div className="flex items-center gap-2 mb-2.5">
          <button
            onClick={onCopyCode}
            className="flex-1 bg-white/20 backdrop-blur border border-white/30 border-dashed rounded-lg px-2.5 py-1.5 text-right hover:bg-white/30 active:scale-95 transition flex items-center justify-between gap-1.5"
          >
            <div className="text-left">
              <Copy className="w-3 h-3 inline opacity-60" />
            </div>
            <div className="flex-1 text-right">
              <p className="text-[8px] text-white/70 font-bold leading-tight">كود الخصم</p>
              <p className="text-sm font-black tracking-wider" dir="ltr">
                {offer.code}
              </p>
            </div>
          </button>

          <div className="bg-white/20 backdrop-blur rounded-lg px-3 py-1.5 text-center min-w-[60px]">
            <p className="text-[8px] text-white/70 font-bold">الخصم</p>
            <p className="text-sm font-black">
              {offer.discountType === 'percentage' && `${offer.discountValue}%`}
              {offer.discountType === 'fixed' && `${offer.discountValue} ج.م`}
              {offer.discountType === 'free-delivery' && '🛵'}
              {offer.discountType === 'free-item' && '🎁'}
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-[10px] mb-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-white/80 font-bold">
              <TrendingUp className="w-3 h-3" />
              {offer.usageCount} استخدام
            </span>
            {offer.minOrderAmount && (
              <span className="text-white/80 font-bold">
                💰 أقل طلب: {offer.minOrderAmount} ج.م
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-1.5">
          <button
            onClick={onToggle}
            className="flex-1 py-1.5 bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
          >
            <Power className="w-3 h-3" />
            {offer.isActive ? 'إيقاف' : 'تفعيل'}
          </button>
          <button
            onClick={onEdit}
            className="flex-1 py-1.5 bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
          >
            <Edit2 className="w-3 h-3" />
            تعديل
          </button>
          <button
            onClick={onDelete}
            className="flex-1 py-1.5 bg-red-500/30 hover:bg-red-500/50 text-white text-[10px] font-bold rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            حذف
          </button>
        </div>
      </div>
    </div>
  );
};

// === Offer Form Modal ===
interface OfferFormModalProps {
  offer: PromoOffer | null;
  existingCodes: string[];
  onSave: (data: Omit<PromoOffer, 'id' | 'createdAt' | 'usageCount'>) => void;
  onClose: () => void;
}

const OfferFormModal: React.FC<OfferFormModalProps> = ({
  offer,
  existingCodes,
  onSave,
  onClose,
}) => {
  const [formData, setFormData] = useState({
    title: offer?.title || '',
    description: offer?.description || '',
    code: offer?.code || '',
    discountType: offer?.discountType || ('percentage' as PromoOffer['discountType']),
    discountValue: offer?.discountValue || 10,
    minOrderAmount: offer?.minOrderAmount || 0,
    validUntil: offer?.validUntil || '',
    isActive: offer?.isActive ?? true,
    bgColor: offer?.bgColor || 'from-rose-600 to-red-700',
    emoji: offer?.emoji || '🎁',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('عنوان العرض مطلوب');
      return;
    }
    if (!formData.code.trim()) {
      setError('كود الخصم مطلوب');
      return;
    }
    // Check duplicate code
    const codeUpper = formData.code.toUpperCase().trim();
    if (
      !offer &&
      existingCodes.some((c) => c.toUpperCase() === codeUpper)
    ) {
      setError('هذا الكود مستخدم بالفعل، اختار كود مختلف');
      return;
    }
    if (!formData.description.trim()) {
      setError('الوصف مطلوب');
      return;
    }

    onSave({
      ...formData,
      code: codeUpper,
      minOrderAmount: formData.minOrderAmount || undefined,
      validUntil: formData.validUntil || undefined,
    });
  };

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
          className="text-white p-4 sticky top-0 z-10 flex items-center justify-between shrink-0"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            <h3 className="font-black text-base">
              {offer ? '✏️ تعديل العرض' : '➕ إضافة عرض جديد'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* === Preview === */}
          <div
            className={`bg-gradient-to-br ${formData.bgColor} text-white rounded-2xl p-3.5 shadow-lg relative overflow-hidden`}
          >
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative flex items-start gap-3">
              <div className="text-3xl">{formData.emoji}</div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] bg-white/25 backdrop-blur px-1.5 py-0.5 rounded font-bold inline-block mb-1">
                  معاينة
                </span>
                <h3 className="font-black text-sm leading-tight">
                  {formData.title || 'عنوان العرض'}
                </h3>
                <p className="text-[10px] text-white/90 mt-0.5 leading-relaxed">
                  {formData.description || 'وصف العرض'}
                </p>
                <div className="mt-2 inline-block bg-white/20 px-2 py-0.5 rounded font-black text-xs" dir="ltr">
                  {formData.code || 'CODE'}
                </div>
              </div>
            </div>
          </div>

          {/* === Title === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              عنوان العرض *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="مثال: خصم 20% على البيبروني"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
            />
          </div>

          {/* === Description === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              وصف العرض *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="استخدم الكود عند الطلب للحصول على الخصم..."
              rows={2}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white resize-none leading-relaxed"
            />
          </div>

          {/* === Code === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              كود الخصم * (بالإنجليزي، بدون مسافات)
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase().replace(/\s/g, '') })
              }
              placeholder="PIZZA20"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white text-center font-black tracking-wider"
              dir="ltr"
            />
          </div>

          {/* === Discount Type === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1.5">
              نوع الخصم *
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(discountTypeLabels) as PromoOffer['discountType'][]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, discountType: type })}
                  className={`p-2 rounded-lg text-[10px] font-bold transition border-2 ${
                    formData.discountType === type
                      ? 'border-[#7A1F2B] bg-[#7A1F2B]/10 text-[#7A1F2B]'
                      : 'border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {discountTypeLabels[type]}
                </button>
              ))}
            </div>
          </div>

          {/* === Discount Value (only for % or fixed) === */}
          {(formData.discountType === 'percentage' || formData.discountType === 'fixed') && (
            <div>
              <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
                قيمة الخصم * {formData.discountType === 'percentage' ? '(%)' : '(ج.م)'}
              </label>
              <input
                type="number"
                value={formData.discountValue}
                onChange={(e) =>
                  setFormData({ ...formData, discountValue: Number(e.target.value) || 0 })
                }
                min="0"
                placeholder={formData.discountType === 'percentage' ? '20' : '50'}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white text-center font-black"
              />
            </div>
          )}

          {/* === Min Order Amount === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              الحد الأدنى للطلب (اختياري) - بـ ج.م
            </label>
            <input
              type="number"
              value={formData.minOrderAmount || ''}
              onChange={(e) =>
                setFormData({ ...formData, minOrderAmount: Number(e.target.value) || 0 })
              }
              min="0"
              placeholder="100"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
            />
            <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-1">
              💡 اتركه فارغ لو متاح لكل الطلبات بدون حد أدنى
            </p>
          </div>

          {/* === Validity Date === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              <Calendar className="w-3 h-3 inline" /> صالح حتى (اختياري)
            </label>
            <input
              type="date"
              value={formData.validUntil ? formData.validUntil.split('T')[0] : ''}
              onChange={(e) =>
                setFormData({ ...formData, validUntil: e.target.value ? new Date(e.target.value).toISOString() : '' })
              }
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
            />
          </div>

          {/* === Active Toggle === */}
          <label className="flex items-center gap-2 cursor-pointer bg-slate-50 dark:bg-slate-700/50 p-2.5 rounded-xl">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 accent-[#7A1F2B]"
            />
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex-1">
              تفعيل العرض فوراً (يظهر للعملاء)
            </span>
            {formData.isActive && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </label>

          {/* === Color Picker === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1.5">
              لون العرض:
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {offerColors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, bgColor: color.value })}
                  className={`relative bg-gradient-to-br ${color.value} rounded-lg h-12 flex items-center justify-center text-white text-[9px] font-bold transition active:scale-95 ${
                    formData.bgColor === color.value
                      ? 'ring-2 ring-offset-2 ring-[#7A1F2B] scale-105'
                      : ''
                  }`}
                  title={color.label}
                >
                  {formData.bgColor === color.value && (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* === Emoji Picker === */}
          <div>
            <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 block mb-1.5">
              أيقونة العرض:
            </label>
            <div className="flex flex-wrap gap-1">
              {offerEmojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setFormData({ ...formData, emoji })}
                  className={`w-10 h-10 text-2xl rounded-lg border transition hover:bg-slate-100 dark:hover:bg-slate-600 ${
                    formData.emoji === emoji
                      ? 'border-[#7A1F2B] bg-[#7A1F2B]/10 scale-110'
                      : 'border-slate-200 dark:border-slate-600'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 rounded-lg p-2">
              <p className="text-[11px] text-red-700 dark:text-red-300 font-bold">❌ {error}</p>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Save className="w-3.5 h-3.5" />
            {offer ? 'حفظ التعديلات' : 'إضافة العرض'}
          </button>
        </div>
      </div>
    </div>
  );
};
