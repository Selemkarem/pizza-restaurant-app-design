import { Product, Topping } from '../types';

// === PIZZA PRODUCTS ===
export const pizzasData: Product[] = [
  {
    id: 1,
    category: 'pizza',
    pizzaCategory: 'cheese',
    name: 'بيتزا مارغريتا كلاسيك',
    nameEn: 'Margherita Classic',
    description: 'صلصة الطماطم الغنية مع جبنة الموزاريلا الطبيعية الطازجة وأوراق الريحان العطرية وزيت الزيتون البكر.',
    basePrice: 75,
    image: 'https://images.pexels.com/photos/9978408/pexels-photo-9978408.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.8,
    prepTime: 15,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
  {
    id: 2,
    category: 'pizza',
    pizzaCategory: 'meat',
    name: 'بيبروني لافرز',
    nameEn: 'Pepperoni Lovers',
    description: 'شرائح البقر الببروني المدخنة مع جبنة الموزاريلا الفاخرة وصلصة البيتزا السرية على عجنتنا الطازجة.',
    basePrice: 95,
    image: 'https://images.pexels.com/photos/30504705/pexels-photo-30504705.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=600&w=600',
    rating: 4.9,
    prepTime: 18,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
  {
    id: 3,
    category: 'pizza',
    pizzaCategory: 'veggie',
    name: 'بيتزا الخضار المشكل',
    nameEn: 'Garden Veggie',
    description: 'مزيج صحي من الفلفل الأخضر البارد، الطماطم الكرزية، الزيتون الأسود، البصل، الفطر الطازج والذرة الحلوة.',
    basePrice: 85,
    image: 'https://images.pexels.com/photos/8609973/pexels-photo-8609973.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=600&w=600',
    rating: 4.6,
    prepTime: 16,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
  {
    id: 4,
    category: 'pizza',
    pizzaCategory: 'classic',
    name: 'دجاج باربكيو المدخن',
    nameEn: 'Smokey Chicken BBQ',
    description: 'قطع الدجاج المشوية مع البصل الأحمر، جبنة الموزاريلا الغنية، ورذاذ من صلصة الباربيكيو المدخنة الشهية.',
    basePrice: 105,
    image: 'https://images.pexels.com/photos/11111603/pexels-photo-11111603.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=600&w=600',
    rating: 4.7,
    prepTime: 20,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
  {
    id: 5,
    category: 'pizza',
    pizzaCategory: 'spicy',
    name: 'البيتزا الحارة (هوت آند سبايسي)',
    nameEn: 'Hot & Spicy Pizza',
    description: 'شرائح الهالبينو الحارة، لحم البقر المفروم المتبل، الفلفل الحار مع صلصة الطماطم الغنية بالبهارات.',
    basePrice: 100,
    image: 'https://images.pexels.com/photos/29699537/pexels-photo-29699537.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=600&w=600',
    rating: 4.8,
    prepTime: 17,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
  {
    id: 6,
    category: 'pizza',
    pizzaCategory: 'cheese',
    name: 'أربعة أجبان فاخرة',
    nameEn: 'Quattro Formaggi',
    description: 'تشكيلة غنية من جبن الموزاريلا، الشيدر المعتق، البارميزان اللذيذ والجبنة الزرقاء الفاخرة.',
    basePrice: 110,
    image: 'https://images.pexels.com/photos/6147834/pexels-photo-6147834.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=600&w=600',
    rating: 4.7,
    prepTime: 15,
    allowToppings: true,
    allowCrust: true,
    allowPizzaSize: true,
  },
];

// === SANDWICHES PRODUCTS ===
export const sandwichesData: Product[] = [
  {
    id: 101,
    category: 'sandwich',
    name: 'ساندوتش شاورما لحم',
    nameEn: 'Beef Shawarma Sandwich',
    description: 'شرائح لحم بقري طازجة متبلة بتوابلنا الخاصة مع طحينة، طماطم، خس، مخلل وثوم بأشهى نكهة.',
    basePrice: 55,
    image: 'https://images.pexels.com/photos/8753903/pexels-photo-8753903.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.7,
    prepTime: 12,
    variantGroups: [
      {
        id: 'bread',
        name: 'نوع الخبز',
        required: true,
        options: [
          { id: 'syrian', name: 'خبز سوري 🥙', priceModifier: 0 },
          { id: 'french', name: 'خبز فرنساوي 🥖', priceModifier: 8 },
        ],
      },
    ],
  },
  {
    id: 102,
    category: 'sandwich',
    name: 'ساندوتش كباب مشوي',
    nameEn: 'Grilled Kebab Sandwich',
    description: 'كباب لحم بلدي مشوي على الفحم بنكهة عربية أصيلة مع طحينة وخضروات طازجة.',
    basePrice: 65,
    image: 'https://images.pexels.com/photos/29017283/pexels-photo-29017283.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.9,
    prepTime: 15,
    variantGroups: [
      {
        id: 'bread',
        name: 'نوع الخبز',
        required: true,
        options: [
          { id: 'syrian', name: 'خبز سوري 🥙', priceModifier: 0 },
          { id: 'french', name: 'خبز فرنساوي 🥖', priceModifier: 8 },
        ],
      },
    ],
  },
  {
    id: 103,
    category: 'sandwich',
    name: 'ساندوتش كفتة',
    nameEn: 'Kofta Sandwich',
    description: 'كفتة لحم بلدي طازج مع صلصة طحينة كريمية وبصل وبقدونس وطماطم شريحة.',
    basePrice: 50,
    image: 'https://images.pexels.com/photos/14737/pexels-photo.jpg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.6,
    prepTime: 13,
    variantGroups: [
      {
        id: 'bread',
        name: 'نوع الخبز',
        required: true,
        options: [
          { id: 'syrian', name: 'خبز سوري 🥙', priceModifier: 0 },
          { id: 'french', name: 'خبز فرنساوي 🥖', priceModifier: 8 },
        ],
      },
    ],
  },
];

// === CHICKEN PRODUCTS ===
export const chickenData: Product[] = [
  {
    id: 201,
    category: 'chicken',
    name: 'سندوتش تشكن سوفت',
    nameEn: 'Soft Chicken Sandwich',
    description: 'قطعة دجاج مقرمشة كريسبي طرية من الداخل مع صوص ماستر بلدنا الخاص وخس وطماطم على خبز محمص.',
    basePrice: 60,
    image: 'https://images.pexels.com/photos/2271101/pexels-photo-2271101.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.8,
    prepTime: 14,
    variantGroups: [
      {
        id: 'size',
        name: 'الحجم',
        required: true,
        options: [
          { id: 'single', name: 'سنجل (قطعة واحدة) 🍗', priceModifier: 0 },
          { id: 'double', name: 'دبل (قطعتين) 🍗🍗', priceModifier: 25 },
        ],
      },
    ],
  },
  {
    id: 202,
    category: 'chicken',
    name: 'تشكن كرسبي ميلت',
    nameEn: 'Chicken Crispy Melt',
    description: 'دجاج كرسبي ذهبي مع جبن شيدر مذوب وصوص رانش كريمي على خبز فرنساوي محمص.',
    basePrice: 70,
    image: 'https://images.pexels.com/photos/2702674/pexels-photo-2702674.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.7,
    prepTime: 16,
    variantGroups: [
      {
        id: 'size',
        name: 'الحجم',
        required: true,
        options: [
          { id: 'single', name: 'سنجل (قطعة واحدة) 🍗', priceModifier: 0 },
          { id: 'double', name: 'دبل (قطعتين) 🍗🍗', priceModifier: 30 },
        ],
      },
    ],
  },
  {
    id: 203,
    category: 'chicken',
    name: 'تشكن بافالو حار',
    nameEn: 'Buffalo Chicken',
    description: 'دجاج كريسبي بنكهة الصوص البافالو الحارة مع جبن بلو تشيز وخس مفروم.',
    basePrice: 65,
    image: 'https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=600',
    rating: 4.6,
    prepTime: 15,
    variantGroups: [
      {
        id: 'size',
        name: 'الحجم',
        required: true,
        options: [
          { id: 'single', name: 'سنجل (قطعة واحدة) 🍗', priceModifier: 0 },
          { id: 'double', name: 'دبل (قطعتين) 🍗🍗', priceModifier: 28 },
        ],
      },
    ],
  },
];

// === All Products Combined ===
export const allProducts: Product[] = [...pizzasData, ...sandwichesData, ...chickenData];

// === Toppings (for pizza) ===
export const toppingsData: Topping[] = [
  { id: 't1', name: 'جبن موزاريلا إضافي', price: 10 },
  { id: 't2', name: 'ببروني بقري', price: 12 },
  { id: 't3', name: 'فطر طازج', price: 7 },
  { id: 't4', name: 'زيتون أسود', price: 5 },
  { id: 't5', name: 'قطع دجاج', price: 14 },
  { id: 't6', name: 'فلفل هالبينو', price: 6 },
];
