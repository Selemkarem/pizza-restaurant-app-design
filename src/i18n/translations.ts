// === Translation Dictionary ===
export type Language = 'ar' | 'en';

export interface Translations {
  // Brand & General
  brandName: string;
  brandSubtitle: string;
  brandFounded: string;
  welcome: string;
  yourSecondHome: string;
  back: string;
  cancel: string;
  save: string;
  delete: string;
  edit: string;
  add: string;
  search: string;
  loading: string;
  yes: string;
  no: string;
  ok: string;
  skip: string;
  continue: string;
  apply: string;

  // Currency
  currency: string; // 'ج.م' or 'EGP'

  // Welcome / Login Screen
  loginToUnlock: string;
  exclusiveOffers: string;
  easyOrder: string;
  amazingOffers: string;
  amazingFood: string;
  chooseLanguage: string;
  countryEgypt: string;
  changeCountry: string;
  loginButton: string;
  skipLogin: string;
  termsAndConditions: string;

  // Categories
  categoryAll: string;
  categoryPizza: string;
  categorySandwich: string;
  categoryChicken: string;
  categoryDrinks: string;
  categorySides: string;

  // Bottom Nav
  navMenu: string;
  navSearch: string;
  navOffers: string;
  navFavorites: string;
  navCart: string;

  // Side Drawer
  trackOrder: string;
  pastOrders: string;
  offers: string;
  exploreMenu: string;
  settings: string;
  rating: string;
  faq: string;
  support: string;
  language: string;
  country: string;
  adminPanel: string;
  switchToAdmin: string;
  logout: string;
  versionLabel: string;
  helpAndSupport: string;

  // Product Detail
  selectSize: string;
  selectCrust: string;
  selectBread: string;
  extraToppings: string;
  customerNotes: string;
  addToCart: string;
  addedSuccess: string;
  quantity: string;
  totalPrice: string;
  prepTime: string;
  minutes: string;
  calories: string;
  optional: string;
  required: string;
  noteSuggestions: string;
  charactersLimit: string;

  // Sizes & Variants
  small: string;
  medium: string;
  large: string;
  thinCrust: string;
  classicCrust: string;
  stuffedCrust: string;
  syrianBread: string;
  frenchBread: string;
  single: string;
  double: string;
  free: string;
  basePrice: string;

  // Cart
  cartTitle: string;
  cartEmpty: string;
  addMore: string;
  browseMenu: string;
  delivery: string;
  pickup: string;
  deliveryAddress: string;
  pickupBranch: string;
  paymentMethod: string;
  couponCode: string;
  enterCoupon: string;
  applyCoupon: string;
  couponInvalid: string;
  couponApplied: string;
  subtotal: string;
  deliveryFee: string;
  discount: string;
  finalTotal: string;
  placeOrder: string;
  freeDeliveryAt: string;

  // Payment
  cashPayment: string;
  cardPayment: string;
  applePay: string;
  vodafoneCash: string;
  orangeCash: string;
  etisalatCash: string;
  mobileWallets: string;
  walletPhone: string;

  // Order Tracking
  orderConfirmed: string;
  orderBaking: string;
  orderPacking: string;
  orderDelivering: string;
  orderDelivered: string;
  liveOrderStatus: string;
  estimatedTime: string;
  yourDriver: string;
  orderDetails: string;
  totalPaid: string;
  newOrder: string;
  speedUpSimulation: string;

  // Store Status
  storeOpen: string;
  storeClosed: string;
  outsideWorkingHours: string;
  scheduleForLater: string;

  // Auth
  loginTitle: string;
  registerTitle: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  password: string;
  loginSubmit: string;
  registerSubmit: string;
  loginWithGoogle: string;
  loginWithApple: string;
  otpTitle: string;
  otpDesc: string;
  verifyOtp: string;
  resendCode: string;
  detectLocation: string;
  detectMyLocation: string;
  setupAddress: string;

  // Loyalty
  loyaltyPoints: string;
  pointsRemaining: string;
  loyaltyClub: string;

  // Common UI
  rateExperience: string;
  exclusiveOffer: string;
  hot: string;
  new: string;
}

const ar: Translations = {
  // Brand
  brandName: 'مطعم الوسام',
  brandSubtitle: 'إدارة الحاج / عزت',
  brandFounded: 'تأسس عام 2012',
  welcome: 'أهلاً وسهلاً',
  yourSecondHome: 'أهلاً بك في بيتك الثاني',
  back: 'رجوع',
  cancel: 'إلغاء',
  save: 'حفظ',
  delete: 'حذف',
  edit: 'تعديل',
  add: 'إضافة',
  search: 'بحث',
  loading: 'جاري التحميل...',
  yes: 'نعم',
  no: 'لا',
  ok: 'حسناً',
  skip: 'تخطي',
  continue: 'متابعة',
  apply: 'تطبيق',

  currency: 'ج.م',

  loginToUnlock: 'تسجيل الدخول لفتح',
  exclusiveOffers: 'العروض والخصومات الحصرية',
  easyOrder: 'الطلب\nسهل',
  amazingOffers: 'رائعة\nعروض وصفقات',
  amazingFood: 'رائعة\nالأطعمة والطعم',
  chooseLanguage: 'اختر اللغة',
  countryEgypt: 'مصر',
  changeCountry: 'تغيير',
  loginButton: 'تسجيل الدخول',
  skipLogin: 'تخطي تسجيل الدخول',
  termsAndConditions: 'الشروط والأحكام',

  categoryAll: 'الكل',
  categoryPizza: 'بيتزا',
  categorySandwich: 'ساندوتشات',
  categoryChicken: 'تشكن',
  categoryDrinks: 'مشروبات',
  categorySides: 'إضافات',

  navMenu: 'القائمة',
  navSearch: 'بحث',
  navOffers: 'العروض',
  navFavorites: 'المفضلة',
  navCart: 'السلة',

  trackOrder: 'تتبع الطلب',
  pastOrders: 'الطلبات السابقة',
  offers: 'العروض',
  exploreMenu: 'استكشف القائمة',
  settings: 'الإعدادات',
  rating: 'تقييمك',
  faq: 'الأسئلة المتداولة',
  support: 'الدعم والمساعدة',
  language: 'اللغة',
  country: 'البلد',
  adminPanel: 'لوحة تحكم المدير',
  switchToAdmin: 'الدخول كمدير المطعم',
  logout: 'تسجيل الخروج',
  versionLabel: 'الإصدار',
  helpAndSupport: 'المساعدة والدعم الفني',

  selectSize: 'اختر الحجم',
  selectCrust: 'اختر نوع العجينة',
  selectBread: 'نوع الخبز',
  extraToppings: 'إضافات رائعة',
  customerNotes: 'ملاحظات خاصة للشيف',
  addToCart: 'أضف إلى السلة',
  addedSuccess: 'تمت الإضافة بنجاح!',
  quantity: 'الكمية',
  totalPrice: 'السعر الإجمالي',
  prepTime: 'وقت التحضير',
  minutes: 'دقيقة',
  calories: 'سعرة',
  optional: 'اختياري',
  required: 'مطلوب',
  noteSuggestions: 'اقتراحات سريعة',
  charactersLimit: 'حرف',

  small: 'صغير',
  medium: 'وسط',
  large: 'كبير',
  thinCrust: 'رقيقة وكريسبي',
  classicCrust: 'تقليدية سميكة',
  stuffedCrust: 'أطراف محشية جبن',
  syrianBread: 'خبز سوري',
  frenchBread: 'خبز فرنساوي',
  single: 'سنجل',
  double: 'دبل',
  free: 'مجاني',
  basePrice: 'السعر الأساسي',

  cartTitle: 'سلة المشتريات',
  cartEmpty: 'السلة فارغة حالياً',
  addMore: 'إضافة المزيد',
  browseMenu: 'تصفح قائمة الطعام',
  delivery: 'توصيل للمنزل',
  pickup: 'استلام من الفرع',
  deliveryAddress: 'عنوان التوصيل',
  pickupBranch: 'فرع الاستلام',
  paymentMethod: 'طريقة الدفع',
  couponCode: 'كوبون الخصم',
  enterCoupon: 'أدخل كود الكوبون',
  applyCoupon: 'تطبيق',
  couponInvalid: 'كود الخصم غير صحيح',
  couponApplied: 'تم تطبيق الخصم بنجاح!',
  subtotal: 'المجموع الفرعي',
  deliveryFee: 'رسوم التوصيل',
  discount: 'خصم الكوبون',
  finalTotal: 'الإجمالي الكلي',
  placeOrder: 'تأكيد وإرسال الطلب',
  freeDeliveryAt: 'للتوصيل المجاني أضف منتجات بقيمة',

  cashPayment: 'كاش عند الاستلام',
  cardPayment: 'بطاقة فيزا / مدى',
  applePay: 'Apple Pay',
  vodafoneCash: 'فودافون كاش',
  orangeCash: 'أورانج كاش',
  etisalatCash: 'اتصالات كاش',
  mobileWallets: 'محافظ الهاتف المحمول',
  walletPhone: 'رقم الهاتف المسجل بالمحفظة',

  orderConfirmed: 'تم استقبال الطلب وتأكيده',
  orderBaking: 'البيتزا في الفرن الحجري',
  orderPacking: 'جاري التغليف والتسليم',
  orderDelivering: 'مندوب التوصيل في الطريق إليك',
  orderDelivered: 'وصلت البيتزا! بالهناء والعافية',
  liveOrderStatus: 'حالة الطلب المباشرة',
  estimatedTime: 'الوقت المتوقع للوصول',
  yourDriver: 'مندوب التوصيل الخاص بك',
  orderDetails: 'تفاصيل التسليم',
  totalPaid: 'المبلغ الإجمالي المدفوع',
  newOrder: 'العودة للرئيسية لطلب جديد',
  speedUpSimulation: 'تسريع محاكاة الطلب',

  storeOpen: 'المطعم مفتوح الآن',
  storeClosed: 'المطعم مغلق حالياً',
  outsideWorkingHours: 'خارج ساعات العمل',
  scheduleForLater: 'طلب للمستقبل',

  loginTitle: 'تسجيل دخول',
  registerTitle: 'حساب جديد',
  fullName: 'الاسم الكامل',
  phoneNumber: 'رقم الجوال',
  emailAddress: 'البريد الإلكتروني',
  password: 'كلمة المرور',
  loginSubmit: 'تسجيل الدخول',
  registerSubmit: 'إنشاء حساب جديد',
  loginWithGoogle: 'جوجل',
  loginWithApple: 'آبل',
  otpTitle: 'التحقق من رقم الجوال',
  otpDesc: 'أرسلنا رمز تحقق إلى جوالك',
  verifyOtp: 'تأكيد الدخول',
  resendCode: 'إعادة إرسال الرمز',
  detectLocation: 'حدد عنوان التوصيل',
  detectMyLocation: 'تحديد موقعي تلقائياً من GPS',
  setupAddress: 'إعداد عنوان التوصيل',

  loyaltyPoints: 'رصيد نقاط الوسام',
  pointsRemaining: 'تبقى',
  loyaltyClub: 'نادي عشاق مطعم الوسام',

  rateExperience: 'قيّم تجربتك معنا',
  exclusiveOffer: 'عرض خاص وحصري',
  hot: 'الأكثر طلباً',
  new: 'جديد',
};

const en: Translations = {
  brandName: 'Al Wesam Restaurant',
  brandSubtitle: 'Managed by Haj / Ezzat',
  brandFounded: 'Founded in 2012',
  welcome: 'Welcome',
  yourSecondHome: 'Welcome to your second home',
  back: 'Back',
  cancel: 'Cancel',
  save: 'Save',
  delete: 'Delete',
  edit: 'Edit',
  add: 'Add',
  search: 'Search',
  loading: 'Loading...',
  yes: 'Yes',
  no: 'No',
  ok: 'OK',
  skip: 'Skip',
  continue: 'Continue',
  apply: 'Apply',

  currency: 'EGP',

  loginToUnlock: 'Sign in to unlock',
  exclusiveOffers: 'Exclusive offers and discounts',
  easyOrder: 'Easy\nOrdering',
  amazingOffers: 'Amazing\nOffers & Deals',
  amazingFood: 'Amazing\nFood & Taste',
  chooseLanguage: 'Choose Language',
  countryEgypt: 'Egypt',
  changeCountry: 'Change',
  loginButton: 'Sign In',
  skipLogin: 'Skip Sign In',
  termsAndConditions: 'Terms & Conditions',

  categoryAll: 'All',
  categoryPizza: 'Pizza',
  categorySandwich: 'Sandwiches',
  categoryChicken: 'Chicken',
  categoryDrinks: 'Drinks',
  categorySides: 'Sides',

  navMenu: 'Menu',
  navSearch: 'Search',
  navOffers: 'Offers',
  navFavorites: 'Favorites',
  navCart: 'Cart',

  trackOrder: 'Track Order',
  pastOrders: 'Past Orders',
  offers: 'Offers',
  exploreMenu: 'Explore Menu',
  settings: 'Settings',
  rating: 'Your Rating',
  faq: 'FAQ',
  support: 'Support & Help',
  language: 'Language',
  country: 'Country',
  adminPanel: 'Admin Dashboard',
  switchToAdmin: 'Sign In as Manager',
  logout: 'Sign Out',
  versionLabel: 'Version',
  helpAndSupport: 'Help & Support',

  selectSize: 'Select Size',
  selectCrust: 'Select Crust',
  selectBread: 'Bread Type',
  extraToppings: 'Extra Toppings',
  customerNotes: 'Notes for the Chef',
  addToCart: 'Add to Cart',
  addedSuccess: 'Added Successfully!',
  quantity: 'Qty',
  totalPrice: 'Total Price',
  prepTime: 'Prep Time',
  minutes: 'min',
  calories: 'cal',
  optional: 'optional',
  required: 'required',
  noteSuggestions: 'Quick suggestions',
  charactersLimit: 'characters',

  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  thinCrust: 'Thin & Crispy',
  classicCrust: 'Classic Thick',
  stuffedCrust: 'Cheese Stuffed Edges',
  syrianBread: 'Syrian Bread',
  frenchBread: 'French Bread',
  single: 'Single',
  double: 'Double',
  free: 'Free',
  basePrice: 'Base Price',

  cartTitle: 'Shopping Cart',
  cartEmpty: 'Your cart is empty',
  addMore: 'Add More',
  browseMenu: 'Browse Menu',
  delivery: 'Home Delivery',
  pickup: 'Branch Pickup',
  deliveryAddress: 'Delivery Address',
  pickupBranch: 'Pickup Branch',
  paymentMethod: 'Payment Method',
  couponCode: 'Coupon Code',
  enterCoupon: 'Enter coupon code',
  applyCoupon: 'Apply',
  couponInvalid: 'Invalid coupon code',
  couponApplied: 'Discount applied successfully!',
  subtotal: 'Subtotal',
  deliveryFee: 'Delivery Fee',
  discount: 'Coupon Discount',
  finalTotal: 'Grand Total',
  placeOrder: 'Confirm & Place Order',
  freeDeliveryAt: 'For free delivery add products worth',

  cashPayment: 'Cash on Delivery',
  cardPayment: 'Visa / Mada Card',
  applePay: 'Apple Pay',
  vodafoneCash: 'Vodafone Cash',
  orangeCash: 'Orange Cash',
  etisalatCash: 'Etisalat Cash',
  mobileWallets: 'Mobile Wallets',
  walletPhone: 'Wallet phone number',

  orderConfirmed: 'Order received and confirmed',
  orderBaking: 'Pizza in the stone oven',
  orderPacking: 'Packing & handoff to driver',
  orderDelivering: 'Driver is on the way',
  orderDelivered: 'Order delivered! Enjoy',
  liveOrderStatus: 'Live Order Status',
  estimatedTime: 'Estimated arrival time',
  yourDriver: 'Your delivery driver',
  orderDetails: 'Delivery Details',
  totalPaid: 'Total amount paid',
  newOrder: 'Back to home for new order',
  speedUpSimulation: 'Speed up order simulation',

  storeOpen: 'Restaurant is open now',
  storeClosed: 'Restaurant is closed',
  outsideWorkingHours: 'Outside Working Hours',
  scheduleForLater: 'Schedule for Later',

  loginTitle: 'Sign In',
  registerTitle: 'New Account',
  fullName: 'Full Name',
  phoneNumber: 'Phone Number',
  emailAddress: 'Email Address',
  password: 'Password',
  loginSubmit: 'Sign In',
  registerSubmit: 'Create Account',
  loginWithGoogle: 'Google',
  loginWithApple: 'Apple',
  otpTitle: 'Verify Your Phone',
  otpDesc: 'We sent a verification code to your phone',
  verifyOtp: 'Verify & Sign In',
  resendCode: 'Resend Code',
  detectLocation: 'Set Delivery Address',
  detectMyLocation: 'Detect my location from GPS',
  setupAddress: 'Setup Delivery Address',

  loyaltyPoints: 'Al Wesam Points',
  pointsRemaining: 'remaining',
  loyaltyClub: 'Al Wesam Fan Club',

  rateExperience: 'Rate your experience',
  exclusiveOffer: 'Exclusive Offer',
  hot: 'Hot Picks',
  new: 'New',
};

export const translations: Record<Language, Translations> = { ar, en };
