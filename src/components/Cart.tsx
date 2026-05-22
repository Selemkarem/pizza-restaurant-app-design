import React, { useState } from 'react';
import { Trash2, ShieldCheck, Ticket, Plus, Minus, CreditCard, Landmark, Truck, Phone } from 'lucide-react';
import { CartItem, Order, User } from '../types';
import { LocationPicker } from './LocationPicker';
import { playOrderSuccessSound, playRemoveFromCartSound, playClickSound, playErrorSound } from '../utils/uiEffects';
import { toArabicNumerals, formatArabicNumber } from '../utils/arabicNumerals';
import { getDeliveryFee, zoneInfo } from '../data/deliveryZones';
import { sendOrderToWhatsApp, callRestaurant, RESTAURANT_CONTACT } from '../utils/contactHelpers';
import { MessageCircle, PhoneCall } from 'lucide-react';
import { getNextDailyOrderNumber } from '../utils/orderNumbering';

interface CartProps {
  cartItems: CartItem[];
  user: User;
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (order: Order) => void;
  onBackToMenu: () => void;
}

export const Cart: React.FC<CartProps> = ({
  cartItems,
  user,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onBackToMenu,
}) => {
  const [coupon, setCoupon] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'applepay' | 'vodafone' | 'orange' | 'etisalat'>('cash');
  const [selectedAddress, setSelectedAddress] = useState(user.savedAddresses[0] || 'القاهرة، حي المعادي');
  const [customAddress, setCustomAddress] = useState('');
  const [walletPhone, setWalletPhone] = useState(user.phone || '');
  const [walletPhoneError, setWalletPhoneError] = useState('');

  // Calculate pricing
  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  // === Dynamic Delivery Fee Based on Address Zone ===
  const fullAddress = customAddress || selectedAddress || '';
  const deliveryInfo = deliveryMode === 'delivery' ? getDeliveryFee(fullAddress) : { fee: 0, zone: null, isUnknown: false };
  const deliveryFee = deliveryInfo.fee;
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const finalTotal = subtotal + deliveryFee - discountAmount;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (coupon.toUpperCase() === 'PIZZA20') {
      setDiscountPercent(20);
      setCouponSuccess('تم تطبيق خصم 20% بنجاح! 🎉');
    } else if (coupon.toUpperCase() === 'FREE30') {
      setDiscountPercent(30);
      setCouponSuccess('تم تطبيق خصم 30% بنجاح! 🎉');
    } else {
      setCouponError('كود الخصم غير صحيح أو منتهي الصلاحية');
    }
  };

  const handleOrderSubmit = () => {
    if (cartItems.length === 0) {
      playErrorSound();
      return;
    }
    // Play celebration sound + vibration on order success
    playOrderSuccessSound();

    // Validate phone number if using mobile wallet
    if (['vodafone', 'orange', 'etisalat'].includes(paymentMethod)) {
      if (!walletPhone.trim()) {
        setWalletPhoneError('الرجاء إدخال رقم الهاتف للمحفظة الإلكترونية');
        return;
      }
      if (!/^(010|011|012|015)\d{8}$/.test(walletPhone.trim())) {
        setWalletPhoneError('يرجى إدخال رقم محمول مصري صحيح (01xxxxxxxxx) مرتبط بالمحفظة الإلكترونية');
        return;
      }
    }

    // Generate daily-numbered order ID (resets each day)
    const { orderId } = getNextDailyOrderNumber();

    const newOrder: Order = {
      id: orderId,
      items: cartItems,
      subtotal,
      deliveryFee,
      discount: discountAmount,
      total: finalTotal,
      status: 'pending',
      paymentMethod,
      deliveryAddress: deliveryMode === 'delivery' ? (customAddress || selectedAddress) : 'استلام من الفرع الرئيسي',
      time: new Date().toLocaleTimeString('en-EG', { hour: 'numeric', minute: '2-digit' }),
    };

    onPlaceOrder(newOrder);
  };

  // === Order via WhatsApp (sends order details as formatted message) ===
  const handleOrderViaWhatsApp = () => {
    if (cartItems.length === 0) {
      playErrorSound();
      return;
    }
    // Validate phone for mobile wallet
    if (['vodafone', 'orange', 'etisalat'].includes(paymentMethod)) {
      if (!walletPhone.trim() || !/^(010|011|012|015)\d{8}$/.test(walletPhone.trim())) {
        setWalletPhoneError('يرجى إدخال رقم محمول مصري صحيح للمحفظة');
        return;
      }
    }

    playOrderSuccessSound();

    const { orderId } = getNextDailyOrderNumber();
    const deliveryAddress = deliveryMode === 'delivery' ? (customAddress || selectedAddress) : 'استلام من الفرع الرئيسي';

    // Send to WhatsApp first
    sendOrderToWhatsApp({
      orderId,
      customerName: user.name,
      customerPhone: user.phone,
      items: cartItems.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        price: Math.round(item.totalPrice / item.quantity),
        notes: item.notes,
      })),
      subtotal,
      deliveryFee,
      discount: discountAmount,
      total: finalTotal,
      paymentMethod,
      deliveryAddress,
      serviceType: deliveryMode,
    });

    // Then also register in system
    const newOrder: Order = {
      id: orderId,
      items: cartItems,
      subtotal,
      deliveryFee,
      discount: discountAmount,
      total: finalTotal,
      status: 'pending',
      paymentMethod,
      deliveryAddress,
      time: new Date().toLocaleTimeString('en-EG', { hour: 'numeric', minute: '2-digit' }),
    };
    onPlaceOrder(newOrder);
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 p-4 space-y-5 pb-20 animate-fadeIn" dir="rtl">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-lg font-black text-gray-800">سلة المشتريات</h3>
        <button onClick={onBackToMenu} className="text-xs text-orange-600 font-bold hover:underline">
          إضافة المزيد
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm">
          <span className="text-5xl block mb-3">🛒</span>
          <h4 className="text-sm font-bold text-gray-700">السلة فارغة حالياً</h4>
          <p className="text-[11px] text-gray-400 mt-1 mb-4">أضف بعض البيتزا اللذيذة لبدء الطلب</p>
          <button
            onClick={onBackToMenu}
            className="bg-orange-600 text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-orange-700 transition"
          >
            تصفح قائمة الطعام
          </button>
        </div>
      ) : (
        <>
          {/* Cart Items List */}
          <div className="space-y-3">
            {cartItems.map((item) => {
              const variantsList = Object.values(item.variants);
              return (
              <div key={item.id} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex gap-3">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-xl shrink-0"
                />

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-extrabold text-gray-800 line-clamp-1">{item.product.name}</h4>
                      <button
                        onClick={() => {
                          playRemoveFromCartSound();
                          onRemoveItem(item.id);
                        }}
                        className="text-gray-400 hover:text-red-500 p-0.5 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Pizza-specific info */}
                    {item.product.category === 'pizza' && item.size && item.crust && (
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        الحجم: {item.size === 'S' ? 'صغير' : item.size === 'M' ? 'وسط' : 'كبير'} | العجينة:{' '}
                        {item.crust === 'classic' ? 'تقليدية' : 'محشية أطراف'}
                      </p>
                    )}

                    {/* Generic variants display */}
                    {variantsList.length > 0 && (
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {variantsList.map((v) => v.name).join(' • ')}
                      </p>
                    )}

                    {/* Toppings */}
                    {item.selectedToppings.length > 0 && (
                      <p className="text-[9px] mt-1 line-clamp-1" style={{ color: '#7A1F2B' }}>
                        + إضافات: {item.selectedToppings.map((t) => t.name).join('، ')}
                      </p>
                    )}

                    {/* Customer Notes Display */}
                    {item.notes && (
                      <div className="mt-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                        <p className="text-[9px] text-amber-900 font-bold leading-tight">
                          📝 {item.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs font-black text-gray-800">{toArabicNumerals(item.totalPrice)} ج.م</span>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-lg border">
                      <button
                        onClick={() => {
                          playClickSound();
                          onUpdateQuantity(item.id, Math.max(1, item.quantity - 1));
                        }}
                        className="w-5 h-5 bg-white text-gray-700 rounded flex items-center justify-center font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black text-gray-800 w-3 text-center">{toArabicNumerals(item.quantity)}</span>
                      <button
                        onClick={() => {
                          playClickSound();
                          onUpdateQuantity(item.id, item.quantity + 1);
                        }}
                        className="w-5 h-5 bg-white text-gray-700 rounded flex items-center justify-center font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Delivery & Pickup Tab */}
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
            <div className="flex bg-gray-50 p-1 rounded-xl">
              <button
                onClick={() => setDeliveryMode('delivery')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  deliveryMode === 'delivery' ? 'bg-orange-600 text-white shadow' : 'text-gray-600'
                }`}
              >
                توصيل للمنزل
              </button>
              <button
                onClick={() => setDeliveryMode('pickup')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  deliveryMode === 'pickup' ? 'bg-orange-600 text-white shadow' : 'text-gray-600'
                }`}
              >
                استلام من الفرع
              </button>
            </div>

            {/* Address Selection */}
            {deliveryMode === 'delivery' ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-gray-600 block">عنوان التوصيل</label>
                  <LocationPicker
                    compact
                    onLocationSelected={(addr) => {
                      setCustomAddress(addr);
                      setSelectedAddress('');
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  {user.savedAddresses.map((addr, idx) => (
                    <label
                      key={idx}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${
                        selectedAddress === addr ? 'border-orange-500 bg-orange-50/20' : 'border-gray-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery_address"
                        className="accent-orange-600"
                        checked={selectedAddress === addr}
                        onChange={() => {
                          setSelectedAddress(addr);
                          setCustomAddress('');
                        }}
                      />
                      <span>{addr}</span>
                    </label>
                  ))}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="أو اكتب عنواناً جديداً هنا..."
                      className="w-full p-2 border border-gray-100 rounded-lg text-xs focus:ring-1 focus:ring-orange-500"
                      value={customAddress}
                      onChange={(e) => {
                        setCustomAddress(e.target.value);
                        setSelectedAddress('');
                      }}
                    />
                  </div>
                </div>

                {/* === Delivery Zone Indicator (smart pricing per area) === */}
                {fullAddress.trim() && (
                  <div
                    className={`mt-2 p-2.5 rounded-xl border-2 flex items-center gap-2 ${
                      deliveryInfo.zone ? zoneInfo[deliveryInfo.zone.zone].color : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="text-xl shrink-0">
                      {deliveryInfo.zone ? zoneInfo[deliveryInfo.zone.zone].emoji : '📍'}
                    </span>
                    <div className="flex-1 min-w-0">
                      {deliveryInfo.zone ? (
                        <>
                          <p className="text-[10px] font-bold leading-tight">
                            {zoneInfo[deliveryInfo.zone.zone].label}: {deliveryInfo.zone.area}
                          </p>
                          <p className="text-[9px] mt-0.5 opacity-80 leading-tight">
                            ⏱️ التوصيل خلال ~{toArabicNumerals(deliveryInfo.zone.estimatedMinutes)} دقيقة
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-[10px] font-bold leading-tight">
                            📍 منطقة غير محددة بدقة
                          </p>
                          <p className="text-[9px] mt-0.5 opacity-80 leading-tight">
                            سيتم تطبيق رسوم توصيل افتراضية {toArabicNumerals(deliveryInfo.fee)} ج.م
                          </p>
                        </>
                      )}
                    </div>
                    <div className="text-left shrink-0">
                      <p className="text-[8px] font-bold opacity-70">رسوم التوصيل</p>
                      <p className="text-sm font-black">
                        {toArabicNumerals(deliveryInfo.fee)} ج.م
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-100 text-center">
                <p className="text-xs text-amber-900 font-bold">📍 فرع المعادي الرئيسي</p>
                <p className="text-[10px] text-amber-700 mt-1">القاهرة، شارع 9 - يستغرق التجهيز ~{toArabicNumerals(15)} دقيقة</p>
              </div>
            )}
          </div>

          {/* Coupon Promo code input */}
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
            <h5 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-1">
              <Ticket className="w-4 h-4 text-orange-600" />
              كوبون الخصم
            </h5>
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="أدخل الكوبون (مثال: PIZZA20)"
                className="flex-1 px-3 py-2 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 uppercase font-bold"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
              />
              <button
                type="submit"
                className="bg-gray-800 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-black active:scale-95 transition"
              >
                تطبيق
              </button>
            </form>
            {couponError && <p className="text-red-500 text-[10px] mt-1 font-bold">{couponError}</p>}
            {couponSuccess && <p className="text-emerald-600 text-[10px] mt-1 font-bold">{couponSuccess}</p>}
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm space-y-3">
            <div>
              <h5 className="text-xs font-bold text-gray-800 mb-2">طريقة الدفع</h5>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cash', label: 'كاش عند الاستلام', icon: Truck },
                  { id: 'card', label: 'بطاقة فيزا / مدى', icon: CreditCard },
                  { id: 'applepay', label: 'Apple Pay', icon: Landmark },
                ].map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method.id as any);
                        setWalletPhoneError('');
                      }}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition ${
                        paymentMethod === method.id
                          ? 'border-orange-500 bg-orange-50/40 text-orange-700 font-bold'
                          : 'border-gray-100 text-gray-500 hover:border-gray-200'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-[9px] leading-tight">{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Wallets Sub-Section (Egypt) */}
            <div>
              <h6 className="text-[10px] font-bold text-gray-500 mb-2">محافظ الهاتف المحمول (مصر)</h6>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'vodafone', label: 'فودافون كاش', color: 'bg-red-600 text-white', icon: '🔴' },
                  { id: 'orange', label: 'أورانج كاش', color: 'bg-orange-500 text-white', icon: '🟠' },
                  { id: 'etisalat', label: 'اتصالات كاش', color: 'bg-green-600 text-white', icon: '🟢' },
                ].map((wallet) => (
                  <button
                    key={wallet.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(wallet.id as any);
                      setWalletPhoneError('');
                    }}
                    className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition ${
                      paymentMethod === wallet.id
                        ? 'border-orange-500 bg-orange-50/40 text-orange-700 font-bold'
                        : 'border-gray-100 text-gray-500 hover:border-gray-200'
                    }`}
                  >
                    <span className="text-base">{wallet.icon}</span>
                    <span className="text-[9px] leading-tight">{wallet.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* If Mobile Wallet selected, show number input */}
            {['vodafone', 'orange', 'etisalat'].includes(paymentMethod) && (
              <div className="p-3 bg-orange-50/50 border border-orange-100 rounded-xl space-y-2 animate-fadeIn">
                <label className="text-[10px] font-bold text-gray-700 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-orange-600" />
                  رقم الهاتف المسجل بالمحفظة:
                </label>
                <input
                  type="tel"
                  placeholder="مثال: 010xxxxxxxx"
                  className="w-full p-2 border border-orange-200 rounded-lg text-xs focus:ring-1 focus:ring-orange-500 text-left"
                  value={walletPhone}
                  onChange={(e) => {
                    setWalletPhone(e.target.value.replace(/\D/g, ''));
                    setWalletPhoneError('');
                  }}
                />
                {walletPhoneError && (
                  <p className="text-red-500 text-[9px] font-bold">{walletPhoneError}</p>
                )}
                <p className="text-[9px] text-gray-400">
                  💡 سيتم إرسال طلب الدفع الفوري والموافقة إلى جوالك لتأكيد المعاملة بعد إرسال الطلب.
                </p>
              </div>
            )}
          </div>

          {/* Summary Details */}
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>المجموع الفرعي</span>
              <span>{toArabicNumerals(subtotal)} ج.م</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>رسوم التوصيل</span>
              <span>{deliveryFee === 0 ? 'مجاّني' : `${toArabicNumerals(deliveryFee)} ج.م`}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600 font-bold">
                <span>خصم الكوبون</span>
                <span>-{toArabicNumerals(discountAmount)} ج.م</span>
              </div>
            )}
            <hr className="border-dashed border-gray-100 my-1" />
            <div className="flex justify-between text-sm font-black text-gray-800">
              <span>الإجمالي الكلي</span>
              <span style={{ color: '#7A1F2B' }}>{formatArabicNumber(finalTotal)} ج.م</span>
            </div>
          </div>

          {/* Place Order CTAs */}
          <div className="space-y-2">
            {/* Primary: Submit order normally */}
            <button
              onClick={handleOrderSubmit}
              className="w-full text-white font-bold py-3 rounded-xl shadow-lg hover:opacity-90 active:scale-98 transition flex items-center justify-center gap-2 text-sm"
              style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
            >
              <ShieldCheck className="w-5 h-5" />
              تأكيد وإرسال الطلب ({formatArabicNumber(finalTotal)} ج.م)
            </button>

            {/* OR Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-bold">
                أو تواصل مباشرة مع المطعم
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* WhatsApp + Call buttons in a row */}
            <div className="grid grid-cols-2 gap-2">
              {/* WhatsApp Button */}
              <button
                onClick={handleOrderViaWhatsApp}
                className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-2.5 rounded-xl shadow-md active:scale-95 transition flex items-center justify-center gap-1.5 text-xs"
              >
                <MessageCircle className="w-4 h-4" />
                طلب عبر واتساب
              </button>

              {/* Direct Call Button */}
              <a
                href={`tel:${RESTAURANT_CONTACT.phoneNumber}`}
                onClick={() => callRestaurant()}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-2.5 rounded-xl shadow-md active:scale-95 transition flex items-center justify-center gap-1.5 text-xs"
              >
                <PhoneCall className="w-4 h-4" />
                اتصال مباشر
              </a>
            </div>

            <p className="text-[9px] text-slate-400 text-center mt-1">
              💡 جرّب الطلب عبر واتساب لإرسال طلبك مباشرة لـ {RESTAURANT_CONTACT.name}
            </p>
          </div>
        </>
      )}
    </div>
  );
};
