import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Star, Clock, X, Save, FolderPlus, Folder } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { useAppData, CategoryInfo } from '../context/AppDataContext';

export const AdminMenu: React.FC = () => {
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

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryInfo | null>(null);

  const filteredProducts =
    selectedCategoryFilter === 'all'
      ? products
      : products.filter((p) => p.category === selectedCategoryFilter);

  const handleSaveProduct = (productData: Partial<Product>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct(productData as Omit<Product, 'id'>);
    }
    setEditingProduct(null);
    setIsAddingProduct(false);
  };

  const handleDeleteProduct = (id: number, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف "${name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
      deleteProduct(id);
    }
  };

  const handleDeleteCategory = (cat: CategoryInfo) => {
    const productsInCat = products.filter((p) => p.category === cat.id).length;
    if (
      window.confirm(
        `هل أنت متأكد من حذف قسم "${cat.name}"؟${
          productsInCat > 0 ? `\n\n⚠️ هذا سيحذف ${productsInCat} منتج تابع لهذا القسم.` : ''
        }`
      )
    ) {
      deleteCategory(cat.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800">إدارة قائمة الطعام</h2>
          <p className="text-sm text-slate-500 mt-1">
            {products.length} منتج موزعة على {categories.length} قسم
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-4 py-2.5 bg-white border-2 border-[#7A1F2B] text-[#7A1F2B] font-bold text-xs rounded-xl hover:bg-[#7A1F2B]/5 transition active:scale-95 flex items-center gap-2"
          >
            <FolderPlus className="w-4 h-4" />
            إدارة الأقسام
          </button>
          <button
            onClick={() => setIsAddingProduct(true)}
            className="text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition active:scale-95 flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Plus className="w-4 h-4" />
            إضافة منتج جديد
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          <button
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
              selectedCategoryFilter === 'all'
                ? 'text-white shadow-md'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
            style={
              selectedCategoryFilter === 'all'
                ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                : {}
            }
          >
            🍽️ الكل ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryFilter(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                selectedCategoryFilter === cat.id
                  ? 'text-white shadow-md'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
              style={
                selectedCategoryFilter === cat.id
                  ? { background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }
                  : {}
              }
            >
              {cat.emoji} {cat.name} ({products.filter((p) => p.category === cat.id).length})
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition"
          >
            <div className="relative h-36">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-0.5">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {product.rating}
              </div>
              <div className="absolute top-2 left-2 bg-white/90 text-slate-700 text-[10px] font-black px-2 py-1 rounded-lg">
                {categories.find((c) => c.id === product.category)?.emoji} {product.category}
              </div>
            </div>

            <div className="p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h6 className="text-xs font-black text-slate-800 truncate">{product.name}</h6>
                  <p className="text-[10px] text-slate-500 truncate">{product.nameEn}</p>
                </div>
                <span className="text-sm font-black whitespace-nowrap" style={{ color: '#7A1F2B' }}>
                  {product.basePrice} ج.م
                </span>
              </div>

              <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                {product.description}
              </p>

              <div className="flex items-center gap-3 text-[10px] text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {product.prepTime} د
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setEditingProduct(product)}
                  className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center gap-1 transition"
                >
                  <Edit2 className="w-3 h-3" />
                  تعديل
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id, product.name)}
                  className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 flex items-center justify-center gap-1 transition"
                >
                  <Trash2 className="w-3 h-3" />
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-100">
            <p className="text-sm text-slate-400">لا توجد منتجات في هذا القسم</p>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {(isAddingProduct || editingProduct) && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onSave={handleSaveProduct}
          onClose={() => {
            setEditingProduct(null);
            setIsAddingProduct(false);
          }}
        />
      )}

      {/* Categories Management Modal */}
      {isCategoryModalOpen && (
        <CategoriesModal
          categories={categories}
          products={products}
          onClose={() => {
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
          }}
          onAddCategory={addCategory}
          onUpdateCategory={updateCategory}
          onDeleteCategory={handleDeleteCategory}
          editingCategory={editingCategory}
          setEditingCategory={setEditingCategory}
        />
      )}
    </div>
  );
};

// ============================================
// PRODUCT FORM MODAL
// ============================================
interface ProductFormModalProps {
  product: Product | null;
  categories: CategoryInfo[];
  onSave: (data: Partial<Product>) => void;
  onClose: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  categories,
  onSave,
  onClose,
}) => {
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
    if (!formData.name?.trim()) newErrors.name = 'اسم المنتج مطلوب';
    if (!formData.basePrice || formData.basePrice <= 0) newErrors.basePrice = 'السعر يجب أن يكون أكبر من صفر';
    if (!formData.description?.trim()) newErrors.description = 'الوصف مطلوب';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(formData);
  };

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
        <div
          className="text-white p-5 rounded-t-3xl flex items-center justify-between sticky top-0 z-10"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <h3 className="text-lg font-black">{product ? '✏️ تعديل المنتج' : '➕ إضافة منتج جديد'}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">اسم المنتج بالعربية *</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white"
                placeholder="بيتزا مارغريتا"
              />
              {errors.name && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.name}</p>}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">اسم المنتج بالإنجليزية</label>
              <input
                type="text"
                value={formData.nameEn || ''}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white"
                placeholder="Margherita Pizza"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">الوصف *</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white resize-none"
              placeholder="وصف تفصيلي للمنتج..."
            />
            {errors.description && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">القسم</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ProductCategory })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">السعر (ج.م) *</label>
              <input
                type="number"
                value={formData.basePrice || ''}
                onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white"
                min="0"
                placeholder="75"
              />
              {errors.basePrice && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.basePrice}</p>}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">وقت التحضير (د)</label>
              <input
                type="number"
                value={formData.prepTime || ''}
                onChange={(e) => setFormData({ ...formData, prepTime: Number(e.target.value) })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white"
                min="1"
                placeholder="15"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 mb-1.5 block">رابط صورة المنتج</label>
            <input
              type="url"
              value={formData.image || ''}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white text-left"
              placeholder="https://..."
              dir="ltr"
            />
            {formData.image && (
              <img src={formData.image} alt="معاينة" className="mt-2 w-24 h-24 object-cover rounded-xl border border-slate-200" />
            )}
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 mb-2 block">خيارات إضافية متاحة</label>
            <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowPizzaSize || false}
                  onChange={(e) => setFormData({ ...formData, allowPizzaSize: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span>السماح باختيار الحجم (صغير/وسط/كبير) - للبيتزا</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowCrust || false}
                  onChange={(e) => setFormData({ ...formData, allowCrust: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span>السماح باختيار نوع العجينة - للبيتزا</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowToppings || false}
                  onChange={(e) => setFormData({ ...formData, allowToppings: e.target.checked })}
                  className="w-4 h-4 accent-[#7A1F2B]"
                />
                <span>السماح بإضافات (Toppings)</span>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl text-white font-bold text-sm transition active:scale-95 flex items-center justify-center gap-2 shadow-md"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <Save className="w-4 h-4" />
              {product ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================
// CATEGORIES MANAGEMENT MODAL
// ============================================
interface CategoriesModalProps {
  categories: CategoryInfo[];
  products: Product[];
  onClose: () => void;
  onAddCategory: (cat: Omit<CategoryInfo, 'isActive'>) => void;
  onUpdateCategory: (id: ProductCategory, updates: Partial<CategoryInfo>) => void;
  onDeleteCategory: (cat: CategoryInfo) => void;
  editingCategory: CategoryInfo | null;
  setEditingCategory: (cat: CategoryInfo | null) => void;
}

const CategoriesModal: React.FC<CategoriesModalProps> = ({
  categories,
  products,
  onClose,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  editingCategory,
  setEditingCategory,
}) => {
  const [newCat, setNewCat] = useState({ name: '', emoji: '🍽️', id: '' });
  const [error, setError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!newCat.name.trim()) {
      setError('اسم القسم مطلوب');
      return;
    }
    if (!newCat.id.trim()) {
      setError('معرف القسم مطلوب (بالإنجليزية، بدون مسافات)');
      return;
    }
    if (categories.find((c) => c.id === newCat.id)) {
      setError('هذا المعرف مستخدم بالفعل، اختر معرفاً آخر');
      return;
    }
    onAddCategory({
      id: newCat.id as ProductCategory,
      name: newCat.name,
      emoji: newCat.emoji,
    });
    setNewCat({ name: '', emoji: '🍽️', id: '' });
  };

  const popularEmojis = ['🍕', '🥪', '🍗', '🍔', '🌭', '🍟', '🥗', '🌮', '🌯', '🥙', '🍰', '🍦', '☕', '🥤', '🧃', '🍝', '🍜', '🥘'];

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <div
          className="text-white p-5 rounded-t-3xl flex items-center justify-between sticky top-0 z-10"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-center gap-2">
            <Folder className="w-6 h-6" />
            <h3 className="text-lg font-black">إدارة أقسام المنتجات</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Existing categories list */}
          <div>
            <h4 className="text-xs font-black text-slate-800 mb-2">الأقسام الحالية ({categories.length})</h4>
            <div className="space-y-2">
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.id).length;
                const isEditing = editingCategory?.id === cat.id;
                return (
                  <div key={cat.id} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editingCategory!.emoji}
                            onChange={(e) =>
                              setEditingCategory({ ...editingCategory!, emoji: e.target.value })
                            }
                            className="w-16 text-center px-2 py-1.5 border border-slate-200 rounded-lg text-lg"
                            maxLength={2}
                          />
                          <input
                            type="text"
                            value={editingCategory!.name}
                            onChange={(e) =>
                              setEditingCategory({ ...editingCategory!, name: e.target.value })
                            }
                            className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              onUpdateCategory(cat.id, {
                                name: editingCategory!.name,
                                emoji: editingCategory!.emoji,
                              });
                              setEditingCategory(null);
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold"
                          >
                            ✅ حفظ
                          </button>
                          <button
                            onClick={() => setEditingCategory(null)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-[10px] font-bold"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{cat.emoji}</span>
                          <div>
                            <p className="text-sm font-black text-slate-800">{cat.name}</p>
                            <p className="text-[10px] text-slate-500">
                              المعرف: <code className="bg-slate-200 px-1 rounded">{cat.id}</code> • {count} منتج
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditingCategory(cat)}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition"
                            title="تعديل"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteCategory(cat)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add new category form */}
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-black text-slate-800 mb-3 flex items-center gap-1">
              <FolderPlus className="w-4 h-4 text-[#7A1F2B]" />
              إضافة قسم جديد
            </h4>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 mb-1 block">الأيقونة</label>
                  <input
                    type="text"
                    value={newCat.emoji}
                    onChange={(e) => setNewCat({ ...newCat, emoji: e.target.value })}
                    className="w-full text-center text-2xl px-2 py-2 border border-slate-200 rounded-lg bg-slate-50"
                    maxLength={2}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 mb-1 block">اسم القسم</label>
                  <input
                    type="text"
                    value={newCat.name}
                    onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                    placeholder="مثال: مشروبات"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 mb-1 block">
                  معرف القسم (إنجليزي بدون مسافات)
                </label>
                <input
                  type="text"
                  value={newCat.id}
                  onChange={(e) => setNewCat({ ...newCat, id: e.target.value.toLowerCase().replace(/\s/g, '') })}
                  placeholder="drinks"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50 text-left"
                  dir="ltr"
                />
              </div>

              {/* Emoji picker */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 mb-1.5 block">اختر أيقونة سريعاً:</label>
                <div className="flex flex-wrap gap-1">
                  {popularEmojis.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setNewCat({ ...newCat, emoji: e })}
                      className={`w-9 h-9 text-xl rounded-lg border transition hover:bg-slate-100 ${
                        newCat.emoji === e ? 'border-[#7A1F2B] bg-[#7A1F2B]/10' : 'border-slate-200'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-red-500 text-[10px] font-bold">{error}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-white font-bold text-xs transition active:scale-95 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                <Plus className="w-4 h-4" />
                إضافة القسم
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
