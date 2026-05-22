import React, { useState } from 'react';
import { Plus, Trash2, Edit2, X, Save, Settings, Check } from 'lucide-react';
import { VariantGroup, VariantOption } from '../types';

interface VariantGroupsEditorProps {
  groups: VariantGroup[];
  onChange: (groups: VariantGroup[]) => void;
}

/**
 * Editor for variant groups (e.g., bread type [syrian|french], size [single|double])
 * Allows admin to:
 * - Add/remove variant groups (e.g., "نوع الخبز")
 * - Add/remove/edit options within each group (e.g., "خبز سوري" / "خبز فرنساوي")
 * - Set price modifiers for each option
 */
export const VariantGroupsEditor: React.FC<VariantGroupsEditorProps> = ({ groups, onChange }) => {
  const [editingGroup, setEditingGroup] = useState<VariantGroup | null>(null);
  const [isAddingGroup, setIsAddingGroup] = useState(false);

  const handleAddGroup = (group: VariantGroup) => {
    onChange([...groups, group]);
    setIsAddingGroup(false);
  };

  const handleUpdateGroup = (updatedGroup: VariantGroup) => {
    onChange(groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
    setEditingGroup(null);
  };

  const handleDeleteGroup = (groupId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الخيار من المنتج؟')) {
      onChange(groups.filter((g) => g.id !== groupId));
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Settings className="w-4 h-4 text-[#7A1F2B]" />
          <p className="text-[11px] font-black text-slate-700 dark:text-slate-300">
            خيارات المنتج (Variants)
          </p>
        </div>
        <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold">
          مثل: نوع الخبز / الحجم / السايز
        </p>
      </div>

      {/* Suggestions for first-time users */}
      {groups.length === 0 && !isAddingGroup && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg p-2 mb-2">
          <p className="text-[10px] text-amber-900 dark:text-amber-300 font-bold leading-relaxed">
            💡 <strong>أمثلة:</strong> اعمل خيار "نوع الخبز" بخيارين (سوري - فرنساوي)، أو خيار "الحجم" (سنجل +0 / دبل +25 ج.م)
          </p>
        </div>
      )}

      {/* === List of existing groups === */}
      {groups.map((group) => (
        <GroupCard
          key={group.id}
          group={group}
          onEdit={() => setEditingGroup(group)}
          onDelete={() => handleDeleteGroup(group.id)}
        />
      ))}

      {/* === Add Group Button === */}
      <button
        onClick={() => setIsAddingGroup(true)}
        className="w-full py-2 rounded-lg border-2 border-dashed border-[#7A1F2B] text-[#7A1F2B] font-black text-[11px] hover:bg-[#7A1F2B]/5 active:scale-98 transition flex items-center justify-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" />
        إضافة خيار جديد (مثل نوع الخبز أو الحجم)
      </button>

      {/* === Group Editor Modal === */}
      {(isAddingGroup || editingGroup) && (
        <GroupEditorModal
          group={editingGroup}
          onSave={editingGroup ? handleUpdateGroup : handleAddGroup}
          onClose={() => {
            setIsAddingGroup(false);
            setEditingGroup(null);
          }}
        />
      )}
    </div>
  );
};

// === Group Card (shows in the list) ===
const GroupCard: React.FC<{
  group: VariantGroup;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ group, onEdit, onDelete }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl p-2 border border-slate-200 dark:border-slate-600">
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[11px] font-black text-slate-800 dark:text-white">{group.name}</span>
          {group.required && (
            <span className="text-[8px] bg-red-100 text-red-700 font-bold px-1 py-0.5 rounded">
              مطلوب
            </span>
          )}
        </div>
        {/* Options preview */}
        <div className="flex flex-wrap gap-1">
          {group.options.map((opt) => (
            <span
              key={opt.id}
              className="text-[9px] bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded font-bold"
            >
              {opt.name}
              {opt.priceModifier > 0 && (
                <span className="text-emerald-700 dark:text-emerald-400 mr-1">+{opt.priceModifier} ج.م</span>
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1 shrink-0">
        <button
          onClick={onEdit}
          className="w-6 h-6 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded hover:bg-blue-100 active:scale-95 transition flex items-center justify-center"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          onClick={onDelete}
          className="w-6 h-6 bg-red-50 dark:bg-red-900/30 text-red-600 rounded hover:bg-red-100 active:scale-95 transition flex items-center justify-center"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  </div>
);

// === Group Editor Modal (add/edit a group with options) ===
interface GroupEditorModalProps {
  group: VariantGroup | null;
  onSave: (group: VariantGroup) => void;
  onClose: () => void;
}

const GroupEditorModal: React.FC<GroupEditorModalProps> = ({ group, onSave, onClose }) => {
  const [name, setName] = useState(group?.name || '');
  const [required, setRequired] = useState(group?.required ?? true);
  const [options, setOptions] = useState<VariantOption[]>(
    group?.options || []
  );
  const [newOptionName, setNewOptionName] = useState('');
  const [newOptionPrice, setNewOptionPrice] = useState('0');
  const [error, setError] = useState('');

  const handleAddOption = () => {
    if (!newOptionName.trim()) {
      setError('اسم الخيار مطلوب');
      return;
    }
    const newOption: VariantOption = {
      id: `opt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: newOptionName.trim(),
      priceModifier: parseInt(newOptionPrice) || 0,
    };
    setOptions([...options, newOption]);
    setNewOptionName('');
    setNewOptionPrice('0');
    setError('');
  };

  const handleRemoveOption = (id: string) => {
    setOptions(options.filter((o) => o.id !== id));
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('اسم المجموعة مطلوب (مثل: نوع الخبز)');
      return;
    }
    if (options.length < 1) {
      setError('يجب إضافة خيار واحد على الأقل');
      return;
    }
    const finalGroup: VariantGroup = {
      id: group?.id || `group-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: name.trim(),
      required,
      options,
    };
    onSave(finalGroup);
  };

  // Quick presets
  const presets = [
    {
      label: '🥖 نوع الخبز',
      group: {
        name: 'نوع الخبز',
        options: [
          { name: 'سوري', price: 0 },
          { name: 'فرنساوي', price: 5 },
        ],
      },
    },
    {
      label: '📏 الحجم',
      group: {
        name: 'الحجم',
        options: [
          { name: 'سنجل', price: 0 },
          { name: 'دبل', price: 25 },
        ],
      },
    },
    {
      label: '🍕 حجم البيتزا',
      group: {
        name: 'حجم البيتزا',
        options: [
          { name: 'صغير', price: 0 },
          { name: 'وسط', price: 20 },
          { name: 'كبير', price: 40 },
        ],
      },
    },
    {
      label: '🌶️ مستوى الحرارة',
      group: {
        name: 'مستوى الحرارة',
        options: [
          { name: 'عادي', price: 0 },
          { name: 'حار', price: 0 },
          { name: 'حار جداً', price: 0 },
        ],
      },
    },
  ];

  const applyPreset = (preset: (typeof presets)[0]) => {
    setName(preset.group.name);
    setOptions(
      preset.group.options.map((o, i) => ({
        id: `opt-preset-${Date.now()}-${i}`,
        name: o.name,
        priceModifier: o.price,
      }))
    );
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-slideDown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="text-white p-3.5 flex items-center justify-between shrink-0"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <h3 className="font-black text-sm">
              {group ? '✏️ تعديل الخيار' : '➕ إضافة خيار جديد'}
            </h3>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* === Quick Presets === */}
          {!group && options.length === 0 && (
            <div>
              <p className="text-[10px] font-black text-slate-700 dark:text-slate-300 mb-1.5">
                🚀 قوالب جاهزة (اضغط للاستخدام):
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(preset)}
                    className="p-2 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 border border-amber-200 dark:border-amber-700 rounded-lg text-[10px] font-bold text-amber-900 dark:text-amber-300 active:scale-95 transition text-right"
                  >
                    {preset.label}
                    <div className="text-[9px] text-amber-700 dark:text-amber-400 font-normal mt-0.5 truncate">
                      {preset.group.options.map((o) => o.name).join(' / ')}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* === Group Name === */}
          <div>
            <label className="text-[10px] font-black text-slate-700 dark:text-slate-300 block mb-1">
              اسم الخيار *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: نوع الخبز، الحجم، مستوى الحرارة"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 text-slate-800 dark:text-white"
            />
          </div>

          {/* === Required Toggle === */}
          <label className="flex items-center gap-2 cursor-pointer bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg">
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="w-4 h-4 accent-[#7A1F2B]"
            />
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              العميل لازم يختار من هذا الخيار (مطلوب)
            </span>
          </label>

          {/* === Options Section === */}
          <div>
            <p className="text-[10px] font-black text-slate-700 dark:text-slate-300 mb-1.5">
              الاختيارات المتاحة ({options.length}):
            </p>

            {/* Options list */}
            <div className="space-y-1.5 mb-2">
              {options.map((opt) => (
                <div
                  key={opt.id}
                  className="bg-white dark:bg-slate-700 rounded-lg p-2 border border-slate-200 dark:border-slate-600 flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-800 dark:text-white truncate">
                      {opt.name}
                    </p>
                    {opt.priceModifier !== 0 && (
                      <p className="text-[9px] text-emerald-700 dark:text-emerald-400 font-bold">
                        {opt.priceModifier > 0 ? '+' : ''}
                        {opt.priceModifier} ج.م
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveOption(opt.id)}
                    className="w-6 h-6 bg-red-50 dark:bg-red-900/30 text-red-600 rounded hover:bg-red-100 active:scale-95 transition flex items-center justify-center"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {options.length === 0 && (
                <p className="text-center text-[10px] text-slate-400 py-3">
                  لم تضف اختيارات بعد
                </p>
              )}
            </div>

            {/* Add new option form */}
            <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg p-2">
              <p className="text-[10px] font-bold text-amber-900 dark:text-amber-300 mb-1.5">
                + إضافة اختيار جديد:
              </p>
              <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                <div className="col-span-2">
                  <input
                    type="text"
                    value={newOptionName}
                    onChange={(e) => setNewOptionName(e.target.value)}
                    placeholder="مثال: سوري"
                    className="w-full px-2 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    value={newOptionPrice}
                    onChange={(e) => setNewOptionPrice(e.target.value)}
                    placeholder="0"
                    className="w-full px-2 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-slate-800 dark:text-white text-center"
                  />
                </div>
              </div>
              <p className="text-[9px] text-amber-700 dark:text-amber-400 mb-1.5">
                💡 السعر = 0 لو الخيار مجاني، أو رقم موجب (مثل 25) لو فيه رسوم إضافية
              </p>
              <button
                type="button"
                onClick={handleAddOption}
                className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black rounded-lg active:scale-95 transition flex items-center justify-center gap-1"
              >
                <Plus className="w-3 h-3" />
                إضافة الاختيار
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 rounded-lg p-2">
              <p className="text-[10px] text-red-700 dark:text-red-300 font-bold">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl text-white text-xs font-black shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Save className="w-3.5 h-3.5" />
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
};
