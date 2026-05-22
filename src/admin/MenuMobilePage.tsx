import React, { useState } from 'react';
import {
  ArrowRight,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  Search,
  Folder,
  Pizza,
  FolderPlus,
  Image as ImageIcon,
} from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { useAppData, CategoryInfo } from '../context/AppDataContext';
import { playClickSound, playOrderSuccessSound } from '../utils/uiEffects';
import { VariantGroupsEditor } from './VariantGroupsEditor';

interface MenuMobilePageProps {
  onBack: () => void;
}

export const MenuMobilePage: React.FC<MenuMobilePageProps> = ({ onBack }) => {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useAppData();

  const [view, setView] = useState<'products' | 'categories'>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryInfo | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const filteredProducts =
    filterCategory === 'all'
      ? products
      : products.filter((p) => p.category === filterCategory);

  const searchedProducts = searchQuery.trim()
    ? filteredProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : filteredProducts;

  const handleDeleteProduct = (id: number, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف "${name}"؟`)) {
      deleteProduct(id);
      playClickSound();
    }
  };

  const handleDeleteCategory = (cat: CategoryInfo) => {
    const count = products.filter((p) => p.category === cat.id).length;
    if (
      window.confirm(
        `هل أنت متأكد من حذف قسم "${cat.name}"؟${
          count > 0 ? `\n\n⚠️ سيتم حذف ${count} منتج تابع لهذا القسم.` : ''
        }`
      )
    ) {
      deleteCategory(cat.id);
      playClickSound();
    }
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
            <p className="text-[10px] text-amber-200 font-bold">🍕 إدارة القائمة</p>
            <h1 className="text-base font-black">المنتجات والأقسام</h1>
          </div>
          <div className="w-9 h-9 bg-amber-400 text-amber-900 rounded-xl flex items-center justify-center font-black text-xs shadow">
            {view === 'products' ? products.length : categories.length}
          </div>
        </div>

        {/* View Switcher */}
        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-1 flex gap-1 relative z-10">
          <button
            onClick={() => setView('products')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition active:scale-95 flex items-center justify-center gap-1.5 ${
              view === 'products' ? 'bg-white text-[#7A1F2B] shadow-lg' : 'text-amber-100 hover:bg-white/10'
            }`}
          >
            <Pizza className="w-4 h-4" />
            المنتجات ({products.length})
          </button>
          <button
            onClick={() => setView('categories')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition active:scale-95 flex items-center justify-center gap-1.5 ${
              view === 'categories' ? 'bg-white text-[#7A1F2B] shadow-lg' : 'text-amber-100 hover:bg-white/10'
            }`}
          >
            <Folder className="w-4 h-4" />
            الأقسام ({categories.length})
          </button>
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 p-3 space-y-2 pb-24">
        {view === 'products' ? (
          <>
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-9 pl-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition whitespace-nowrap shrink-0 ${
                  filterCategory === 'all'
                    ? 'text-white shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
                style={
                  filterCategory === 'all'
                    ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                    : {}
                }
              >
                🍽️ الكل ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition whitespace-nowrap shrink-0 ${
                    filterCategory === cat.id
                      ? 'text-white shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                  style={
                    filterCategory === cat.id
                      ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                      : {}
                  }
                >
                  {cat.emoji} {cat.name} ({products.filter((p) => p.category === cat.id).length})
                </button>
              ))}
            </div>

            {/* Products List */}
            {searchedProducts.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center">
                <Pizza className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-black text-slate-700 dark:text-slate-300">
                  لا توجد منتجات
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {searchedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categories={categories}
                    onEdit={() => setEditingProduct(product)}
                    onDelete={() => handleDeleteProduct(product.id, product.name)}
                    onMoveCategory={(newCategoryId) => {
                      updateProduct(product.id, { category: newCategoryId });
                      playOrderSuccessSound();
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          // === Categories View ===
          <div className="space-y-2">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-3xl shrink-0">
                    {cat.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-slate-800 dark:text-white">{cat.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[9px]">
                        {cat.id}
                      </code>
                      <span className="mr-2">•</span>
                      <span className="font-bold">{count} منتج</span>
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditingCategory(cat)}
                      className="w-8 h-8 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-100 active:scale-95 transition flex items-center justify-center"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="w-8 h-8 bg-red-50 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-100 active:scale-95 transition flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* === Floating Add Button === */}
      <button
        onClick={() => {
          playClickSound();
          if (view === 'products') {
            setIsAddingProduct(true);
          } else {
            setIsAddingCategory(true);
          }
        }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 text-white font-black text-sm rounded-2xl shadow-2xl flex items-center gap-2 active:scale-95 transition"
        style={{
          background: 'linear-gradient(135deg, #7A1F2B, #5c1620)',
          boxShadow: '0 10px 30px -5px rgba(122, 31, 43, 0.5)',
        }}
      >
        {view === 'products' ? (
          <>
            <Plus className="w-5 h-5" />
            إضافة منتج جديد
          </>
        ) : (
          <>
            <FolderPlus className="w-5 h-5" />
            إضافة قسم جديد
          </>
        )}
      </button>

      {/* === Modals === */}
      {(isAddingProduct || editingProduct) && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onSave={(data) => {
            if (editingProduct) {
              updateProduct(editingProduct.id, data);
            } else {
              addProduct(data as Omit<Product, 'id'>);
            }
            playOrderSuccessSound();
            setEditingProduct(null);
            setIsAddingProduct(false);
          }}
          onClose={() => {
            setEditingProduct(null);
            setIsAddingProduct(false);
          }}
        />
      )}

      {(isAddingCategory || editingCategory) && (
        <CategoryFormModal
          category={editingCategory}
          existingIds={categories.map((c) => c.id)}
          onSave={(data) => {
            if (editingCategory) {
              updateCategory(editingCategory.id, { name: data.name, emoji: data.emoji });
            } else {
              addCategory(data);
            }
            playOrderSuccessSound();
            setEditingCategory(null);
            setIsAddingCategory(false);
          }}
          onClose={() => {
            setEditingCategory(null);
            setIsAddingCategory(false);
          }}
        />
      )}
    </div>
  );
};

// === Product Card ===
const ProductCard: React.FC<{
  product: Product;
  categories: CategoryInfo[];
  onEdit: () => void;
  onDelete: () => void;
  onMoveCategory: (newCategoryId: ProductCategory) => void;
}> = ({ product, categories, onEdit, onDelete, onMoveCategory }) => {
  const cat = categories.find((c) => c.id === product.category);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const variantCount = product.variantGroups?.length || 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-2.5 border border-slate-100 dark:border-slate-700 shadow-sm">
      <div className="flex items-center gap-2.5">
        <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-0.5">
            <p className="text-xs font-black text-slate-800 dark:text-white truncate">{product.name}</p>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-sm font-black" style={{ color: '#7A1F2B' }}>
              {product.basePrice} ج.م
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
              ⏱️ {product.prepTime} د
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="w-7 h-7 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-100 active:scale-95 transition flex items-center justify-center"
            title="تعديل"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="w-7 h-7 bg-red-50 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-100 active:scale-95 transition flex items-center justify-center"
            title="حذف"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* === Quick Category Picker + Variants Badge === */}
      <div className="flex items-center justify-between gap-1.5 mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
        {/* Category Quick-Move */}
        <div className="relative flex-1 min-w-0">
          <button
            onClick={() => setShowCategoryPicker(!showCategoryPicker)}
            className="w-full flex items-center gap-1.5 px-2 py-1.5 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition active:scale-95"
          >
            <span className="text-base">{cat?.emoji || '📦'}</span>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 flex-1 text-right truncate">
              {cat?.name || 'بدون قسم'}
            </span>
            <span className="text-[9px] text-slate-400 font-bold">تغيير ↓</span>
          </button>

          {/* Dropdown */}
          {showCategoryPicker && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 rounded-xl shadow-2xl overflow-hidden z-30">
              <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 px-2 py-1 bg-slate-50 dark:bg-slate-700">
                انقل إلى قسم:
              </p>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    if (c.id !== product.category) {
                      onMoveCategory(c.id);
                    }
                    setShowCategoryPicker(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 active:bg-slate-100 transition text-right ${
                    c.id === product.category ? 'bg-amber-50 dark:bg-amber-900/30' : ''
                  }`}
                >
                  <span className="text-base">{c.emoji}</span>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex-1">
                    {c.name}
                  </span>
                  {c.id === product.category && (
                    <span className="text-[9px] text-amber-700 dark:text-amber-300 font-black">
                      ✓ الحالي
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Variants Indicator */}
        {variantCount > 0 && (
          <div className="text-[9px] font-bold bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-lg whitespace-nowrap">
            ⚙️ {variantCount} خيار
          </div>
        )}
      </div>
    </div>
  );
};

// === Product Form Modal ===
interface ProductFormModalProps {
  product: Product | null;
  categories: CategoryInfo[];
  onSave: (data: Partial<Product>) => void;
  onClose: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ product, categories, onSave, onClose }) => {
  const [formData, setFormData] = useState<Partial<Product>>(
    product || {
      name: '',
      nameEn: '',
      description: '',
      basePrice: 0,
      image: 'https://images.pexels.com/photos/9978408/pexels-photo-9978408.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
      category: categories[0]?.id || 'pizza',
      rating: 4.5,
      prepTime: 15,
      allowToppings: false,
      allowCrust: false,
      allowPizzaSize: false,
    }
  );
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};
    if (!formData.name?.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.basePrice || formData.basePrice <= 0) newErrors.basePrice = 'السعر مطلوب';
    if (!formData.description?.trim()) newErrors.description = 'الوصف مطلوب';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSave(formData);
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
          <h3 className="font-black text-base">
            {product ? '✏️ تعديل المنتج' : '➕ إضافة منتج جديد'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Image preview */}
          {formData.image && (
            <div className="bg-slate-100 dark:bg-slate-700 rounded-xl p-2 flex items-center gap-2">
              <img src={formData.image} alt="preview" className="w-16 h-16 object-cover rounded-lg" />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 flex-1 break-all line-clamp-2">
                <ImageIcon className="w-3 h-3 inline" /> معاينة الصورة
              </p>
            </div>
          )}

          {/* Name */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              اسم المنتج بالعربية *
            </label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
              placeholder="مثال: بيتزا مارغريتا"
            />
            {errors.name && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.name}</p>}
          </div>

          {/* Name English */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              الاسم بالإنجليزية
            </label>
            <input
              type="text"
              value={formData.nameEn || ''}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
              placeholder="Margherita Pizza"
              dir="ltr"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              وصف المنتج *
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white resize-none leading-relaxed"
              placeholder="وصف تفصيلي للمنتج..."
            />
            {errors.description && (
              <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.description}</p>
            )}
          </div>

          {/* Category + Price + PrepTime */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">القسم</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as ProductCategory })
                }
                className="w-full px-2 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-[11px] focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">السعر</label>
              <input
                type="number"
                value={formData.basePrice || ''}
                onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                className="w-full px-2 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
                placeholder="75"
              />
              {errors.basePrice && (
                <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.basePrice}</p>
              )}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                وقت (د)
              </label>
              <input
                type="number"
                value={formData.prepTime || ''}
                onChange={(e) => setFormData({ ...formData, prepTime: Number(e.target.value) })}
                className="w-full px-2 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
                placeholder="15"
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              رابط الصورة
            </label>
            <input
              type="url"
              value={formData.image || ''}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-[10px] focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white text-left"
              placeholder="https://..."
              dir="ltr"
            />
          </div>

          {/* Pizza Options */}
          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-2.5">
            <p className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-2">
              خيارات إضافية:
            </p>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowPizzaSize || false}
                  onChange={(e) => setFormData({ ...formData, allowPizzaSize: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span className="text-slate-700 dark:text-slate-300">
                  السماح بحجم البيتزا (صغير/وسط/كبير)
                </span>
              </label>
              <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowCrust || false}
                  onChange={(e) => setFormData({ ...formData, allowCrust: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span className="text-slate-700 dark:text-slate-300">السماح باختيار نوع العجينة</span>
              </label>
              <label className="flex items-center gap-2 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowToppings || false}
                  onChange={(e) => setFormData({ ...formData, allowToppings: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span className="text-slate-700 dark:text-slate-300">السماح بإضافات (Toppings)</span>
              </label>
            </div>
          </div>

          {/* === VARIANT GROUPS EDITOR === */}
          <VariantGroupsEditor
            groups={formData.variantGroups || []}
            onChange={(newGroups) => setFormData({ ...formData, variantGroups: newGroups })}
          />
        </form>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Save className="w-4 h-4" />
            {product ? 'حفظ التعديلات' : 'إضافة المنتج'}
          </button>
        </div>
      </div>
    </div>
  );
};

// === Category Form Modal ===
interface CategoryFormModalProps {
  category: CategoryInfo | null;
  existingIds: string[];
  onSave: (data: { id: ProductCategory; name: string; emoji: string }) => void;
  onClose: () => void;
}

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({ category, existingIds, onSave, onClose }) => {
  const [name, setName] = useState(category?.name || '');
  const [emoji, setEmoji] = useState(category?.emoji || '🍽️');
  const [id, setId] = useState(category?.id || '');
  const [error, setError] = useState('');

  const popularEmojis = ['🍕', '🥪', '🍗', '🍔', '🌭', '🍟', '🥗', '🌮', '🌯', '🥙', '🍰', '🍦', '☕', '🥤', '🧃', '🍝', '🍜', '🥘'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('اسم القسم مطلوب');
      return;
    }
    if (!category) {
      // Adding new
      if (!id.trim()) {
        setError('المعرف مطلوب (بالإنجليزية)');
        return;
      }
      if (existingIds.includes(id)) {
        setError('هذا المعرف مستخدم بالفعل');
        return;
      }
    }
    onSave({ id: id as ProductCategory, name, emoji });
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-4 flex items-center justify-between shrink-0"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <h3 className="font-black text-base">
            {category ? '✏️ تعديل القسم' : '➕ إضافة قسم جديد'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          {/* Preview */}
          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-3 flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-4xl shrink-0 shadow">
              {emoji}
            </div>
            <div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">معاينة:</p>
              <p className="text-base font-black text-slate-800 dark:text-white">
                {name || 'اسم القسم'}
              </p>
            </div>
          </div>

          {/* Emoji + Name */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                الأيقونة
              </label>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full text-center text-2xl px-2 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl"
                maxLength={2}
              />
            </div>
            <div className="col-span-2">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                اسم القسم *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: مشروبات"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Category ID (only when adding) */}
          {!category && (
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                معرف القسم (إنجليزي بدون مسافات) *
              </label>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value.toLowerCase().replace(/\s/g, ''))}
                placeholder="drinks"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white text-left"
                dir="ltr"
              />
            </div>
          )}

          {/* Emoji Picker */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              أيقونات سريعة:
            </label>
            <div className="flex flex-wrap gap-1">
              {popularEmojis.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`w-9 h-9 text-xl rounded-lg border transition hover:bg-slate-100 dark:hover:bg-slate-600 ${
                    emoji === e
                      ? 'border-[#7A1F2B] bg-[#7A1F2B]/10'
                      : 'border-slate-200 dark:border-slate-600'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 rounded-lg p-2">
              <p className="text-[11px] text-red-700 dark:text-red-300 font-bold">{error}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <Save className="w-4 h-4" />
              {category ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
