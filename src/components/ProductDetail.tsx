import React, { useState, useMemo, useRef } from 'react';
import { Star, Clock, Check, Plus, Minus, ArrowRight, MessageSquare } from 'lucide-react';
import { Product, PizzaSize, CrustType, Topping, CartItem, SelectedVariants } from '../types';
import { toppingsData } from '../data/pizzas';
import { playAddToCartSound, playClickSound } from '../utils/uiEffects';
import { triggerCartFly } from './CartFlyAnimation';
import { CheeseDropEffect } from './MozzarellaLoader';
import { toArabicNumerals } from '../utils/arabicNumerals';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}

// Quick note suggestions per category
const noteSuggestions: { [key: string]: string[] } = {
  pizza: ['بدون بصل', 'زيادة جبنة', 'حار جداً', 'بدون زيتون', 'مقرمشة'],
  sandwich: ['بدون طحينة', 'زيادة مخلل', 'بدون ثوم', 'مشوي زيادة', 'مع شطة'],
  chicken: ['كرسبي زيادة', 'بدون صوص', 'حار', 'مع رانش إضافي', 'بدون خس'],
  sides: ['حار', 'بدون ملح', 'محمر زيادة'],
  drinks: ['ثلج زيادة', 'بدون ثلج', 'ساقع جداً'],
};

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  onBack,
  onAddToCart,
}) => {
  // Pizza-specific states (only used when applicable)
  const [selectedSize, setSelectedSize] = useState<PizzaSize>('M');
  const [selectedCrust, setSelectedCrust] = useState<CrustType>('classic');
  const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);

  // Generic variants state (e.g. bread type, single/double)
  const [selectedVariants, setSelectedVariants] = useState<SelectedVariants>(() => {
    const initial: SelectedVariants = {};
    product.variantGroups?.forEach((group) => {
      if (group.required && group.options.length > 0) {
        initial[group.id] = group.options[0];
      }
    });
    return initial;
  });

  // Customer notes (free text)
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);
  const [showCheeseEffect, setShowCheeseEffect] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // Price Calculation
  const calculatedSinglePrice = useMemo(() => {
    let price = product.basePrice;

    // Pizza-specific upgrades
    if (product.allowPizzaSize) {
      if (selectedSize === 'M') price += 10;
      if (selectedSize === 'L') price += 20;
    }
    if (product.allowCrust && selectedCrust === 'stuffed') {
      price += 12;
    }
    if (product.allowToppings) {
      price += selectedToppings.reduce((sum, item) => sum + item.price, 0);
    }

    // Generic variant modifiers
    Object.values(selectedVariants).forEach((option) => {
      price += option.priceModifier;
    });

    return price;
  }, [product, selectedSize, selectedCrust, selectedToppings, selectedVariants]);

  const totalPrice = calculatedSinglePrice * quantity;

  const toggleTopping = (topping: Topping) => {
    if (selectedToppings.find((t) => t.id === topping.id)) {
      setSelectedToppings(selectedToppings.filter((t) => t.id !== topping.id));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  const selectVariant = (groupId: string, option: typeof selectedVariants[string]) => {
    setSelectedVariants((prev) => ({ ...prev, [groupId]: option }));
  };

  const addNoteSuggestion = (suggestion: string) => {
    setNotes((prev) => (prev ? `${prev}، ${suggestion}` : suggestion));
  };

  const handleAdd = () => {
    // Generate unique cart item ID
    const variantsKey = Object.entries(selectedVariants)
      .map(([gid, opt]) => `${gid}:${opt.id}`)
      .sort()
      .join('|');
    const toppingsKey = selectedToppings
      .map((t) => t.id)
      .sort()
      .join('-');
    const cartItemId = `${product.id}-${product.allowPizzaSize ? selectedSize : ''}-${
      product.allowCrust ? selectedCrust : ''
    }-${variantsKey}-${toppingsKey}-${notes}`;

    const cartItem: CartItem = {
      id: cartItemId,
      product,
      size: product.allowPizzaSize ? selectedSize : undefined,
      crust: product.allowCrust ? selectedCrust : undefined,
      variants: selectedVariants,
      selectedToppings: product.allowToppings ? selectedToppings : [],
      notes: notes.trim(),
      quantity,
      totalPrice,
    };

    // === Trigger UI Effects ===
    // 1. Play cart-add sound + subtle vibration
    playAddToCartSound();

    // 2. Trigger fly-to-cart animation from button to cart icon
    if (addButtonRef.current) {
      triggerCartFly(addButtonRef.current, product.image);
    }

    // 3. Show cheese drop celebration
    setShowCheeseEffect(true);
    setTimeout(() => setShowCheeseEffect(false), 800);

    // 4. Add to cart
    onAddToCart(cartItem);
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
      onBack();
    }, 1500);
  };

  const handleQuantityChange = (newQty: number) => {
    playClickSound();
    setQuantity(newQty);
  };

  // Step counter for UI numbering
  let stepNum = 0;
  const nextStep = () => ++stepNum;

  return (
    <div className="flex-1 bg-white dark:bg-slate-900 flex flex-col pb-20" dir="rtl">
      {/* Header Image with Back Button */}
      <div className="relative h-60">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        <button
          onClick={onBack}
          className="absolute top-4 right-4 w-10 h-10 bg-black/60 text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
        {/* Category Badge */}
        <span className="absolute top-4 left-4 text-white text-[10px] font-black px-3 py-1.5 rounded-full backdrop-blur-md bg-black/40">
          {product.category === 'pizza' && '🍕 بيتزا'}
          {product.category === 'sandwich' && '🥪 ساندوتش'}
          {product.category === 'chicken' && '🍗 تشكن'}
          {product.category === 'sides' && '🍟 جانبية'}
          {product.category === 'drinks' && '🥤 مشروبات'}
        </span>
      </div>

      {/* Main Info */}
      <div className="p-4 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-black text-gray-800">{product.name}</h3>
            <span className="text-[10px] text-gray-400 font-bold block mt-0.5">{product.nameEn}</span>
          </div>
          <div className="bg-orange-50 text-orange-600 px-3 py-1 rounded-xl flex items-center gap-1">
            <Star className="w-4 h-4 fill-orange-600" />
            <span className="text-xs font-bold">{product.rating}</span>
          </div>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
          {product.description}
        </p>

        {/* Info indicators */}
        <div className="flex gap-4 text-xs font-bold text-gray-600 bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/50">
          <div className="flex-1 flex items-center justify-center gap-1.5 py-1 border-l border-gray-200">
            <Clock className="w-4 h-4 text-orange-500" />
            <span>وقت التحضير: {toArabicNumerals(product.prepTime)} دقيقة</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-1.5 py-1">
            <span>🔥 {product.category === 'pizza' ? '280' : product.category === 'chicken' ? '420' : '350'} سعرة</span>
          </div>
        </div>

        {/* === Pizza Size Selection (only for pizza) === */}
        {product.allowPizzaSize && (
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-gray-800">{nextStep()}. اختر الحجم</h5>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'S', label: 'صغير (S)', price: 'السعر الأساسي' },
                { id: 'M', label: 'وسط (M)', price: '+10 ج.م' },
                { id: 'L', label: 'كبير (L)', price: '+20 ج.م' },
              ].map((size) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(size.id as PizzaSize)}
                  className={`p-3 rounded-xl border text-center transition ${
                    selectedSize === size.id
                      ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xs font-black text-gray-800">{size.label}</div>
                  <div className="text-[10px] text-gray-500 mt-1">{size.price}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === Pizza Crust Selection (only for pizza) === */}
        {product.allowCrust && (
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-gray-800">{nextStep()}. اختر نوع العجينة</h5>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'classic', label: 'تقليدية سميكة', price: 'مجاني' },
                { id: 'stuffed', label: 'أطراف محشية جبن', price: '+12 ج.م' },
              ].map((crust) => (
                <button
                  key={crust.id}
                  onClick={() => setSelectedCrust(crust.id as CrustType)}
                  className={`p-3 rounded-xl border text-center transition ${
                    selectedCrust === crust.id
                      ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xs font-black text-gray-800">{crust.label}</div>
                  <div className="text-[10px] text-gray-500 mt-1">{crust.price}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* === Generic Variant Groups (bread type, single/double, etc.) === */}
        {product.variantGroups?.map((group) => (
          <div key={group.id} className="space-y-2">
            <h5 className="text-xs font-bold text-gray-800 flex items-center gap-1">
              {nextStep()}. {group.name}
              {group.required && <span className="text-red-500 text-[10px]">*</span>}
            </h5>
            <div className={`grid gap-3 ${group.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {group.options.map((opt) => {
                const isSelected = selectedVariants[group.id]?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => selectVariant(group.id, opt)}
                    className={`p-3 rounded-xl border text-center transition ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-xs font-black text-gray-800">{opt.name}</div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      {opt.priceModifier === 0
                        ? 'بدون رسوم إضافية'
                        : opt.priceModifier > 0
                        ? `+${toArabicNumerals(opt.priceModifier)} ج.م`
                        : `${toArabicNumerals(opt.priceModifier)} ج.م`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* === Extra Toppings (only for pizza) === */}
        {product.allowToppings && (
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-gray-800">{nextStep()}. إضافات رائعة (اختياري)</h5>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {toppingsData.map((topping) => {
                const isSelected = selectedToppings.some((t) => t.id === topping.id);
                return (
                  <div
                    key={topping.id}
                    onClick={() => toggleTopping(topping)}
                    className={`flex justify-between items-center p-3 rounded-xl border cursor-pointer transition ${
                      isSelected ? 'border-orange-500 bg-orange-50/30' : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          isSelected ? 'bg-orange-600 border-orange-600 text-white' : 'border-gray-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold text-gray-700">{topping.name}</span>
                    </div>
                    <span className="text-xs font-bold text-orange-600">+{toArabicNumerals(topping.price)} ج.م</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === Customer Notes Section (always shown) === */}
        <div className="space-y-2">
          <h5 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-orange-600" />
            {nextStep()}. ملاحظات خاصة للشيف (اختياري)
          </h5>

          {/* Quick suggestion chips */}
          <div className="flex flex-wrap gap-1.5">
            {(noteSuggestions[product.category] || []).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addNoteSuggestion(suggestion)}
                className="text-[10px] font-bold px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-full transition active:scale-95"
              >
                + {suggestion}
              </button>
            ))}
          </div>

          {/* Free text note */}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: بدون بصل، زيادة جبنة، لو سمحت اتأكد من البصل..."
            rows={3}
            maxLength={200}
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition resize-none leading-relaxed"
          />
          <p className="text-[9px] text-gray-400 text-left">{notes.length} / 200 حرف</p>
        </div>

        {/* === Quantity + Total Price === */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3 bg-gray-100 px-3 py-2 rounded-xl">
            <button
              onClick={() => handleQuantityChange(Math.max(1, quantity - 1))}
              className="w-8 h-8 bg-white text-gray-700 rounded-lg flex items-center justify-center font-bold active:scale-90 transition shadow-sm"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-black text-gray-800 w-4 text-center">{toArabicNumerals(quantity)}</span>
            <button
              onClick={() => handleQuantityChange(quantity + 1)}
              className="w-8 h-8 bg-white text-gray-700 rounded-lg flex items-center justify-center font-bold active:scale-90 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="text-left">
            <span className="text-[10px] text-gray-400 block font-bold">السعر الإجمالي</span>
            <span className="text-lg font-black" style={{ color: '#7A1F2B' }}>{toArabicNumerals(totalPrice)} ج.م</span>
          </div>
        </div>

        {/* === Add to Cart Button === */}
        <button
          ref={addButtonRef}
          onClick={handleAdd}
          disabled={addedMessage}
          className={`w-full text-white font-bold py-3 rounded-xl shadow-lg active:scale-98 transition flex items-center justify-center gap-2 text-sm relative ${
            addedMessage ? 'animate-successPulse' : ''
          }`}
          style={{
            background: addedMessage
              ? 'linear-gradient(135deg, #059669, #047857)'
              : 'linear-gradient(135deg, #7A1F2B, #5c1620)',
          }}
        >
          {addedMessage ? (
            <>
              <Check className="w-5 h-5" />
              تمت الإضافة بنجاح! 🧀
            </>
          ) : (
            <>أضف إلى السلة — {toArabicNumerals(totalPrice)} ج.م</>
          )}
        </button>
      </div>

      {/* Cheese drop overlay (one-shot animation) */}
      {showCheeseEffect && <CheeseDropEffect onComplete={() => setShowCheeseEffect(false)} />}
    </div>
  );
};
