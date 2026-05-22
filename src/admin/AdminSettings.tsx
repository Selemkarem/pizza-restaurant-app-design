import React from 'react';
import { Building2, Bell, Lock, CreditCard, Truck, Globe } from 'lucide-react';
import { TestSoundInlineButton } from './TestSoundButton';

export const AdminSettings: React.FC = () => {
  const sections = [
    {
      icon: Building2,
      title: 'معلومات المطعم',
      desc: 'تعديل اسم وعنوان وأرقام تواصل المطعم',
      items: [
        { label: 'اسم المطعم', value: 'مطعم الوسام' },
        { label: 'الإدارة', value: 'الحاج / عزت محمد' },
        { label: 'سنة التأسيس', value: '2012' },
        { label: 'رقم خدمة العملاء', value: '19250' },
      ],
    },
    {
      icon: Truck,
      title: 'إعدادات التوصيل',
      desc: 'تحديد مناطق ورسوم التوصيل',
      items: [
        { label: 'الحد الأدنى للطلب', value: '40 ج.م' },
        { label: 'رسوم التوصيل', value: '20 ج.م (ثابتة)' },
        { label: 'الحد الأقصى للمسافة', value: '15 كم' },
        { label: 'متوسط وقت التوصيل', value: '30 دقيقة' },
      ],
    },
    {
      icon: CreditCard,
      title: 'بوابات الدفع',
      desc: 'إدارة طرق الدفع المتاحة للعملاء',
      items: [
        { label: 'كاش عند الاستلام', value: '✅ نشط' },
        { label: 'فودافون كاش', value: '✅ نشط' },
        { label: 'أورانج كاش', value: '✅ نشط' },
        { label: 'اتصالات كاش', value: '✅ نشط' },
      ],
    },
    {
      icon: Bell,
      title: 'الإشعارات',
      desc: 'إدارة إشعارات الطلبات والعملاء',
      items: [
        { label: 'إشعار طلب جديد', value: '🔔 مفعل' },
        { label: 'إشعار إلغاء طلب', value: '🔔 مفعل' },
        { label: 'تنبيه نفاد المخزون', value: '🔔 مفعل' },
        { label: 'تقرير يومي بالإيميل', value: '📧 مفعل' },
      ],
    },
    {
      icon: Lock,
      title: 'الأمان والصلاحيات',
      desc: 'إدارة المستخدمين والصلاحيات',
      items: [
        { label: 'عدد المستخدمين', value: '5 موظفين' },
        { label: 'المصادقة الثنائية', value: '✅ مفعلة' },
        { label: 'تسجيل آخر دخول', value: 'منذ 5 دقائق' },
        { label: 'مدة الجلسة', value: '8 ساعات' },
      ],
    },
    {
      icon: Globe,
      title: 'اللغة والمنطقة',
      desc: 'تخصيص اللغة والعملة والتوقيت',
      items: [
        { label: 'اللغة الافتراضية', value: 'العربية' },
        { label: 'العملة', value: 'الجنيه المصري (ج.م)' },
        { label: 'المنطقة الزمنية', value: 'القاهرة (UTC+2)' },
        { label: 'تنسيق التاريخ', value: 'يوم / شهر / سنة' },
      ],
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-slate-800">الإعدادات العامة</h2>
        <p className="text-sm text-slate-500 mt-1">إدارة معلومات المطعم وتفضيلات النظام</p>
      </div>

      {/* === Sound Testing Panel === */}
      <TestSoundInlineButton />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sections.map((section, idx) => {
          const Icon = section.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-800">{section.title}</h3>
                  <p className="text-[11px] text-slate-500">{section.desc}</p>
                </div>
              </div>

              <div className="space-y-2">
                {section.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-bold text-slate-800">{item.value}</span>
                  </div>
                ))}
              </div>

              <button
                className="w-full mt-4 py-2 rounded-xl text-xs font-bold text-white transition hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                تعديل الإعدادات
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
