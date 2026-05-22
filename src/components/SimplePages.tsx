import React, { useState } from 'react';
import {
  Search,
  Heart,
  Percent,
  HelpCircle,
  Headphones,
  Clock,
  Star,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
  MessageCircle,
  Send,
  PackageCheck,
} from 'lucide-react';
import { Product } from '../types';
import { useAppData } from '../context/AppDataContext';

// ============================================
// PAST ORDERS PAGE
// ============================================
export const PastOrdersPage: React.FC = () => {
  // Demo past orders
  const orders = [
    { id: 'ORD-100023', date: 'منذ يومين', items: 3, total: 145, status: 'تم التسليم' },
    { id: 'ORD-100022', date: 'منذ 5 أيام', items: 2, total: 95, status: 'تم التسليم' },
    { id: 'ORD-100021', date: 'منذ أسبوع', items: 4, total: 230, status: 'تم التسليم' },
    { id: 'ORD-100020', date: 'منذ أسبوعين', items: 1, total: 65, status: 'تم التسليم' },
  ];

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-3" dir="rtl">
      <div className="mb-3">
        <h2 className="text-lg font-black text-slate-800">الطلبات السابقة</h2>
        <p className="text-xs text-slate-500 mt-0.5">عرض كل طلباتك السابقة</p>
      </div>

      {orders.map((order) => (
        <div key={order.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xs font-black text-slate-800">{order.id}</p>
              <p className="text-[10px] text-slate-500 font-bold mt-0.5">{order.date}</p>
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700">
              ✓ {order.status}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <span className="text-[11px] text-slate-600 font-bold">{order.items} عناصر</span>
            <span className="text-sm font-black" style={{ color: '#7A1F2B' }}>
              {order.total} ج.م
            </span>
          </div>
          <button
            className="w-full mt-3 text-white text-xs font-bold py-2 rounded-xl active:scale-95 transition flex items-center justify-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <PackageCheck className="w-4 h-4" />
            إعادة الطلب
          </button>
        </div>
      ))}
    </div>
  );
};

// ============================================
// OFFERS PAGE
// ============================================
export const OffersPage: React.FC = () => {
  const { offers } = useAppData();
  // Only show active offers
  const activeOffers = offers.filter((o) => o.isActive);

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 p-4 pb-32 space-y-3" dir="rtl">
      <div className="mb-3">
        <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Percent className="w-5 h-5" style={{ color: '#7A1F2B' }} />
          عروض حصرية
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {activeOffers.length > 0
            ? `${activeOffers.length} عرض متاح الآن - استفد بسرعة!`
            : 'لا توجد عروض حالياً، ترقّب العروض القادمة'}
        </p>
      </div>

      {activeOffers.length === 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-700">
          <span className="text-5xl block mb-2">🎁</span>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">قريباً عروض رائعة!</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            ترقّب عروض وتخفيضات حصرية قريباً
          </p>
        </div>
      )}

      {activeOffers.map((offer) => {
        const isExpired = offer.validUntil && new Date(offer.validUntil) < new Date();
        if (isExpired) return null;

        return (
          <div
            key={offer.id}
            className={`bg-gradient-to-br ${offer.bgColor} text-white p-4 rounded-2xl shadow-md relative overflow-hidden`}
          >
            <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
            <div className="relative">
              <div className="flex items-start gap-2.5">
                <span className="text-3xl shrink-0">{offer.emoji}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] bg-white/20 backdrop-blur px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                    عرض حصري
                  </span>
                  <h4 className="font-black text-base mt-1.5">{offer.title}</h4>
                  <p className="text-xs text-white/90 mt-1">{offer.description}</p>

                  {/* Conditions */}
                  {offer.minOrderAmount && (
                    <p className="text-[10px] text-amber-200 mt-1 font-bold">
                      💰 حد أدنى: {offer.minOrderAmount} ج.م
                    </p>
                  )}
                  {offer.validUntil && (
                    <p className="text-[10px] text-amber-200 mt-0.5 font-bold">
                      ⏰ صالح حتى:{' '}
                      {new Date(offer.validUntil).toLocaleDateString('en-EG', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="bg-white/20 backdrop-blur-md border border-white/30 border-dashed rounded-lg px-3 py-1.5 flex-1">
                  <p className="text-[9px] text-white/80 font-bold">كود الخصم</p>
                  <p className="text-sm font-black tracking-wider" dir="ltr">
                    {offer.code}
                  </p>
                </div>
                <button
                  className="px-4 py-2 bg-white text-slate-800 text-xs font-black rounded-lg shadow-md active:scale-95 transition"
                  onClick={() => {
                    navigator.clipboard?.writeText(offer.code);
                    alert(`✅ تم نسخ الكود: ${offer.code}`);
                  }}
                >
                  نسخ
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================
// SEARCH PAGE
// ============================================
export const SearchPage: React.FC<{ onSelectProduct: (p: Product) => void }> = ({ onSelectProduct }) => {
  const { products } = useAppData();
  const [query, setQuery] = useState('');

  const results = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.nameEn.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const popular = products.slice(0, 4);

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-4" dir="rtl">
      <div>
        <h2 className="text-lg font-black text-slate-800">ابحث عن طعامك</h2>
        <p className="text-xs text-slate-500 mt-0.5">اعثر على وجبتك المفضلة بسرعة</p>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-3.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="بيتزا، تشكن، ساندوتش..."
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pr-10 pl-3 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 shadow-sm"
        />
      </div>

      {!query && (
        <div>
          <h5 className="text-xs font-black text-slate-700 mb-2">الأكثر طلباً</h5>
          <div className="grid grid-cols-2 gap-3">
            {popular.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-md transition text-right"
              >
                <img src={p.image} alt={p.name} className="w-full h-20 object-cover" />
                <div className="p-2">
                  <p className="text-xs font-black text-slate-800 truncate">{p.name}</p>
                  <p className="text-[10px] font-bold mt-0.5" style={{ color: '#7A1F2B' }}>
                    {p.basePrice} ج.م
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {query && (
        <div>
          <p className="text-[11px] text-slate-500 mb-2 font-bold">
            {results.length} نتيجة عن "{query}"
          </p>
          {results.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <span className="text-4xl block mb-2">🔍</span>
              <p className="text-xs">لم نجد منتجات تطابق بحثك</p>
            </div>
          ) : (
            <div className="space-y-2">
              {results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="w-full bg-white p-3 rounded-2xl border border-slate-100 hover:shadow-md transition flex gap-3 text-right"
                >
                  <img src={p.image} alt={p.name} className="w-14 h-14 object-cover rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-800 truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{p.description}</p>
                    <p className="text-xs font-black mt-1" style={{ color: '#7A1F2B' }}>
                      {p.basePrice} ج.م
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================
// FAVORITES PAGE
// ============================================
export const FavoritesPage: React.FC<{ onSelectProduct: (p: Product) => void }> = ({ onSelectProduct }) => {
  const { products } = useAppData();
  // Demo: first 3 products as favorites
  const favorites = products.slice(0, 3);

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-3" dir="rtl">
      <div className="mb-2">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Heart className="w-5 h-5 fill-red-500 text-red-500" />
          المفضلة
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">منتجاتك المفضلة في مكان واحد</p>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-100">
          <Heart className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-bold text-slate-600">لا توجد منتجات مفضلة بعد</p>
          <p className="text-[11px] text-slate-400 mt-1">اضغط على ❤️ في أي منتج لإضافته هنا</p>
        </div>
      ) : (
        favorites.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelectProduct(p)}
            className="bg-white p-3 rounded-2xl border border-slate-100 hover:shadow-md transition flex gap-3 cursor-pointer"
          >
            <img src={p.image} alt={p.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <p className="text-xs font-black text-slate-800 truncate">{p.name}</p>
                <Heart className="w-4 h-4 fill-red-500 text-red-500 shrink-0" />
              </div>
              <p className="text-[10px] text-slate-500 line-clamp-2 mt-1">{p.description}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs font-black" style={{ color: '#7A1F2B' }}>
                  {p.basePrice} ج.م
                </span>
                <div className="flex items-center gap-1 text-[9px] text-slate-500">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {p.rating}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

// ============================================
// FAQ PAGE
// ============================================
export const FAQPage: React.FC = () => {
  const [openId, setOpenId] = useState<number | null>(null);

  const faqs = [
    { id: 1, q: 'ما هي مواعيد العمل؟', a: 'نحن نعمل يومياً من 11 صباحاً حتى 2:50 صباحاً، ويوم الجمعة من 1 ظهراً.' },
    { id: 2, q: 'كم تستغرق عملية التوصيل؟', a: 'في المتوسط، يستغرق التوصيل من 25 إلى 45 دقيقة حسب المنطقة وظروف المرور.' },
    { id: 3, q: 'هل التوصيل متاح لجميع المناطق؟', a: 'نوصل لمعظم أحياء القاهرة والجيزة. أدخل عنوانك في التطبيق لتأكد من إمكانية التوصيل.' },
    { id: 4, q: 'ما هي طرق الدفع المتاحة؟', a: 'نقبل الدفع كاش عند الاستلام، فيزا/ماستركارد، فودافون كاش، أورانج كاش، اتصالات كاش، وApple Pay.' },
    { id: 5, q: 'كيف يمكنني إلغاء طلبي؟', a: 'يمكنك إلغاء الطلب خلال 5 دقائق من إرساله عبر تطبيقنا. بعد ذلك يرجى الاتصال بخدمة العملاء.' },
    { id: 6, q: 'هل النقاط لها تاريخ انتهاء؟', a: 'نعم، النقاط صالحة لمدة 6 أشهر من تاريخ الكسب. استخدمها قبل انتهاء صلاحيتها!' },
    { id: 7, q: 'كيف أحصل على بيتزا مجانية بالنقاط؟', a: 'اجمع 300 نقطة من خلال طلباتك واستبدلها ببيتزا مارغريتا مجانية من قسم "نقاطي".' },
  ];

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-3" dir="rtl">
      <div className="mb-3">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <HelpCircle className="w-5 h-5" style={{ color: '#7A1F2B' }} />
          الأسئلة المتداولة
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">إجابات على أكثر الأسئلة شيوعاً</p>
      </div>

      {faqs.map((faq) => (
        <div
          key={faq.id}
          className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm"
        >
          <button
            onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
            className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition text-right"
          >
            <span className="text-xs font-bold text-slate-800 flex-1">{faq.q}</span>
            {openId === faq.id ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>
          {openId === faq.id && (
            <div className="px-4 pb-4 pt-0 text-[11px] text-slate-600 leading-relaxed border-t border-slate-50">
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// ============================================
// SUPPORT PAGE
// ============================================
export const SupportPage: React.FC = () => {
  const [message, setMessage] = useState('');

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-4" dir="rtl">
      <div className="mb-2">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Headphones className="w-5 h-5" style={{ color: '#7A1F2B' }} />
          الوسام Care - الدعم والمساعدة
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">نحن هنا لمساعدتك 24/7</p>
      </div>

      {/* Quick contact options */}
      <div className="grid grid-cols-2 gap-3">
        <a
          href="tel:19250"
          className="bg-white p-4 rounded-2xl border border-slate-100 hover:shadow-md transition text-center"
        >
          <div
            className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white mb-2 shadow"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            <Phone className="w-5 h-5" />
          </div>
          <p className="text-xs font-black text-slate-800">اتصل بنا</p>
          <p className="text-[10px] text-slate-500 mt-0.5" dir="ltr">19250</p>
        </a>
        <a
          href="mailto:support@elwesam.com"
          className="bg-white p-4 rounded-2xl border border-slate-100 hover:shadow-md transition text-center"
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
            <Mail className="w-5 h-5" />
          </div>
          <p className="text-xs font-black text-slate-800">البريد الإلكتروني</p>
          <p className="text-[10px] text-slate-500 mt-0.5">support@elwesam.com</p>
        </a>
      </div>

      {/* WhatsApp Quick Action */}
      <a
        href="https://wa.me/201234567890"
        target="_blank"
        rel="noopener noreferrer"
        className="bg-emerald-500 text-white p-3 rounded-2xl flex items-center gap-3 hover:bg-emerald-600 transition shadow-md"
      >
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-black">تحدث معنا على واتساب</p>
          <p className="text-[10px] text-white/90">رد فوري خلال دقائق</p>
        </div>
      </a>

      {/* Operating hours */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center gap-2">
        <Clock className="w-5 h-5 text-amber-700 shrink-0" />
        <div>
          <p className="text-xs font-black text-amber-900">ساعات الدعم</p>
          <p className="text-[10px] text-amber-800 mt-0.5">من 9 صباحاً إلى 12 منتصف الليل، طوال أيام الأسبوع</p>
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100">
        <h5 className="text-sm font-black text-slate-800 mb-3">أرسل لنا رسالة</h5>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="اكتب استفسارك أو شكواك هنا..."
          rows={4}
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white resize-none leading-relaxed"
        />
        <button
          onClick={() => {
            if (message.trim()) {
              alert('تم إرسال رسالتك بنجاح! سيتم الرد عليك قريباً.');
              setMessage('');
            }
          }}
          disabled={!message.trim()}
          className="w-full mt-3 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
        >
          <Send className="w-4 h-4" />
          إرسال الرسالة
        </button>
      </div>
    </div>
  );
};

// ============================================
// RATING PAGE
// ============================================
export const RatingPage: React.FC = () => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="flex-1 bg-gray-50 p-4 flex flex-col items-center justify-center pb-32" dir="rtl">
        <div className="bg-white rounded-3xl p-8 text-center max-w-sm shadow-sm">
          <span className="text-6xl block mb-3">🎉</span>
          <h3 className="text-lg font-black text-slate-800">شكراً لتقييمك!</h3>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            نشكرك على وقتك في تقييم خدمتنا. آراؤك تساعدنا على تقديم تجربة أفضل دائماً.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 p-4 pb-32 space-y-4" dir="rtl">
      <div className="mb-2">
        <h2 className="text-lg font-black text-slate-800">قيّم تجربتك معنا</h2>
        <p className="text-xs text-slate-500 mt-0.5">رأيك يهمنا جداً ويساعدنا على التطور</p>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
        <img
          src="/logo-elwesam.png"
          alt="مطعم الوسام"
          className="w-16 h-16 mx-auto rounded-xl shadow mb-3"
        />
        <p className="text-sm font-bold text-slate-700 mb-3">كيف كانت تجربتك مع مطعم الوسام؟</p>

        {/* Stars */}
        <div className="flex justify-center gap-2 mb-3" dir="ltr">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className="active:scale-90 transition"
            >
              <Star
                className={`w-10 h-10 transition ${
                  rating >= star
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>

        {rating > 0 && (
          <p className="text-xs font-black mt-2" style={{ color: '#7A1F2B' }}>
            {rating === 5 && '🌟 ممتاز جداً!'}
            {rating === 4 && '😊 جيد جداً'}
            {rating === 3 && '🙂 مقبول'}
            {rating === 2 && '😕 يحتاج تحسين'}
            {rating === 1 && '😞 سيء'}
          </p>
        )}
      </div>

      {/* Comment */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100">
        <label className="text-xs font-black text-slate-700 block mb-2">ملاحظات إضافية (اختياري)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="شاركنا تجربتك..."
          rows={4}
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1F2B]/30 focus:bg-white resize-none leading-relaxed"
        />
      </div>

      <button
        onClick={() => {
          if (rating > 0) setSubmitted(true);
        }}
        disabled={rating === 0}
        className="w-full text-white font-bold py-3 rounded-xl shadow-lg active:scale-95 transition disabled:opacity-50 text-sm"
        style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
      >
        إرسال التقييم
      </button>
    </div>
  );
};
