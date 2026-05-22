import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Edit3,
  AlertCircle,
  Search,
  Check,
  Save,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { Product } from '../types';
import { playAddToCartSound, playRemoveFromCartSound, playClickSound, playOrderSuccessSound, playErrorSound } from '../utils/uiEffects';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface EditOrderModalProps {
  isOpen: boolean;
  orderId: string;
  currentItems: OrderItem[];
  onClose: () => void;
  onSaved?: () => void;
}

export const EditOrderModal: React.FC<EditOrderModalProps> = ({
  isOpen,
  orderId,
  currentItems,
  onClose,
  onSaved,
}) => {
  const { products, canEditOrder, updateOrderItems } = useAppData();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddProducts, setShowAddProducts] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  // Initialize items when modal opens
  useEffect(() => {
    if (isOpen) {
      setItems([...currentItems]);
      setShowAddProducts(false);
      setSearchQuery('');
      setSavedMessage(false);
    }
  }, [isOpen, currentItems]);

  if (!isOpen) return null;

  const isEditable = canEditOrder(orderId);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalTotal = currentItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const priceDiff = total - originalTotal;
  const hasChanges = JSON.stringify(items) !== JSON.stringify(currentItems);

  // Filter products for adding
  const filteredProducts = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : products;

  const handleQuantityChange = (idx: number, delta: number) => {
    playClickSound();
    setItems((prev) => {
      const next = [...prev];
      const newQty = Math.max(1, next[idx].quantity + delta);
      next[idx] = { ...next[idx], quantity: newQty };
      return next;
    });
  };

  const handleRemoveItem = (idx: number) => {
    if (items.length === 1) {
      playErrorSound();
      alert('لا يمكن حذف كل المنتجات. اتصل بالمطعم لإلغاء الطلب كلياً.');
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف "${items[idx].name}" من الطلب؟`)) {
      playRemoveFromCartSound();
      setItems((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleAddProduct = (product: Product) => {
    playAddToCartSound();
    setItems((prev) => {
      // Check if already exists
      const existingIdx = prev.findIndex((i) => i.name === product.name);
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], quantity: next[existingIdx].quantity + 1 };
        return next;
      }
      return [...prev, { name: product.name, quantity: 1, price: product.basePrice }];
    });
    setShowAddProducts(false);
    setSearchQuery('');
  };

  const handleSave = () => {
    if (!isEditable) {
      playErrorSound();
      alert('عذراً، لا يمكن تعديل الطلب بعد دخوله الفرن!');
      return;
    }
    if (!hasChanges) {
      onClose();
      return;
    }

    updateOrderItems(orderId, items, total);
    playOrderSuccessSound();
    setSavedMessage(true);

    setTimeout(() => {
      setSavedMessage(false);
      onSaved?.();
      onClose();
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* === Header === */}
        <div
          className="text-white p-4 shrink-0 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>

          <div className="flex items-start justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black">تعديل الطلب</h3>
                <p className="text-[10px] text-amber-200">رقم: {orderId.slice(-8)}</p>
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

        {/* === Editability Warning === */}
        {!isEditable && (
          <div className="bg-red-50 dark:bg-red-900/30 border-b-2 border-red-200 dark:border-red-700 p-3 flex items-start gap-2 shrink-0">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-black text-red-900 dark:text-red-300">
                ⛔ لا يمكن تعديل الطلب الآن
              </p>
              <p className="text-[10px] text-red-700 dark:text-red-400 mt-0.5">
                الطلب دخل الفرن بالفعل، تواصل مع المطعم للاستفسار
              </p>
            </div>
          </div>
        )}

        {/* Success message */}
        {savedMessage && (
          <div className="bg-emerald-50 dark:bg-emerald-900/30 border-b-2 border-emerald-200 dark:border-emerald-700 p-3 flex items-center gap-2 shrink-0 animate-fadeIn">
            <Check className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-black text-emerald-900 dark:text-emerald-300">
                ✅ تم حفظ التعديلات بنجاح!
              </p>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                تم إخطار المطعم بالتغيير
              </p>
            </div>
          </div>
        )}

        {/* === Body === */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {!showAddProducts ? (
            <>
              {/* Items List */}
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800 dark:text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.price} ج.م × {item.quantity} ={' '}
                        <span className="font-black" style={{ color: '#7A1F2B' }}>
                          {item.price * item.quantity} ج.م
                        </span>
                      </p>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-600">
                      <button
                        onClick={() => handleQuantityChange(idx, -1)}
                        disabled={!isEditable}
                        className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white flex items-center justify-center hover:bg-slate-200 disabled:opacity-30 active:scale-90 transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black text-slate-800 dark:text-white w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(idx, +1)}
                        disabled={!isEditable}
                        className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white flex items-center justify-center hover:bg-slate-200 disabled:opacity-30 active:scale-90 transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      disabled={!isEditable}
                      className="w-7 h-7 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 hover:bg-red-100 disabled:opacity-30 active:scale-90 transition flex items-center justify-center"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Item Button */}
              {isEditable && (
                <button
                  onClick={() => setShowAddProducts(true)}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-[#7A1F2B] text-[#7A1F2B] font-black text-sm hover:bg-[#7A1F2B]/5 active:scale-98 transition flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  إضافة منتجات جديدة للطلب
                </button>
              )}

              {/* Total Summary */}
              <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-2xl p-3 space-y-1.5">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>الإجمالي الأصلي:</span>
                  <span className="font-bold line-through opacity-60">{originalTotal} ج.م</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-800 dark:text-white">الإجمالي الجديد:</span>
                  <span className="font-black text-lg" style={{ color: '#7A1F2B' }}>
                    {total} ج.م
                  </span>
                </div>
                {priceDiff !== 0 && (
                  <div
                    className={`flex justify-between text-[11px] font-bold pt-1 border-t border-amber-200 dark:border-amber-700 ${
                      priceDiff > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    <span>الفرق:</span>
                    <span>
                      {priceDiff > 0 ? '+' : ''}
                      {priceDiff} ج.م
                    </span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Add Products View */}
              <div className="sticky top-0 z-10 bg-white dark:bg-slate-800 pb-2">
                <div className="flex items-center gap-2 mb-2">
                  <button
                    onClick={() => {
                      setShowAddProducts(false);
                      setSearchQuery('');
                    }}
                    className="text-xs font-bold text-[#7A1F2B] hover:underline flex items-center gap-1"
                  >
                    ← العودة للطلب
                  </button>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ابحث عن منتج..."
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-10 pl-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Products list */}
              <div className="space-y-2">
                {filteredProducts.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-8">
                    لم يتم العثور على منتجات
                  </p>
                ) : (
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleAddProduct(product)}
                      className="w-full bg-slate-50 dark:bg-slate-700/50 rounded-xl p-2.5 flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-98 transition text-right"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-14 h-14 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-slate-800 dark:text-white truncate">
                          {product.name}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {product.description}
                        </p>
                        <p className="text-xs font-black mt-1" style={{ color: '#7A1F2B' }}>
                          {product.basePrice} ج.م
                        </p>
                      </div>
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 shadow"
                        style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                      >
                        <Plus className="w-5 h-5" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* === Footer === */}
        {!showAddProducts && (
          <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 shrink-0">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
            >
              إلغاء
            </button>
            <button
              onClick={handleSave}
              disabled={!isEditable || !hasChanges}
              className="flex-1 py-3 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <Save className="w-4 h-4" />
              حفظ التعديلات
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
