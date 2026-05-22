export type ProductCategory = 'pizza' | 'sandwich' | 'chicken' | 'sides' | 'drinks';

export type PizzaCategoryFilter = 'all' | 'classic' | 'meat' | 'veggie' | 'spicy' | 'cheese';

// === Variant Option types (flexible for any product) ===
export interface VariantOption {
  id: string;
  name: string;
  priceModifier: number; // amount to add/subtract from base price
}

export interface VariantGroup {
  id: string;
  name: string; // e.g. "نوع الخبز", "الحجم"
  required: boolean;
  options: VariantOption[];
}

// === Generic Product Interface ===
export interface Product {
  id: number;
  category: ProductCategory;
  name: string;
  nameEn: string;
  description: string;
  basePrice: number;
  image: string;
  rating: number;
  prepTime: number;
  // Pizza-specific filter category (only used when category === 'pizza')
  pizzaCategory?: PizzaCategoryFilter;
  // Variant groups (e.g. bread type, size)
  variantGroups?: VariantGroup[];
  // Whether toppings can be added
  allowToppings?: boolean;
  // Whether crust selection is allowed (pizza only)
  allowCrust?: boolean;
  // Whether pizza size selection is allowed (pizza only)
  allowPizzaSize?: boolean;
}

// Backwards-compat: Pizza interface
export interface Pizza extends Product {
  category: 'pizza';
  price: number; // alias for basePrice
}

export type PizzaSize = 'S' | 'M' | 'L';
export type CrustType = 'thin' | 'classic' | 'stuffed';

export interface Topping {
  id: string;
  name: string;
  price: number;
}

// Selected variant choice (group id -> option id)
export interface SelectedVariants {
  [groupId: string]: VariantOption;
}

export interface CartItem {
  id: string; // unique hash of productId + variants + size + crust + toppings + notes
  product: Product;
  // Pizza-only fields (optional for sandwiches etc.)
  size?: PizzaSize;
  crust?: CrustType;
  // Generic variant selections
  variants: SelectedVariants;
  selectedToppings: Topping[];
  notes: string; // customer notes / special requests
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: 'pending' | 'preparing' | 'baking' | 'delivering' | 'delivered';
  paymentMethod: 'cash' | 'card' | 'applepay' | 'vodafone' | 'orange' | 'etisalat';
  deliveryAddress: string;
  time: string;
}

export interface User {
  name: string;
  phone: string;
  email: string;
  points: number;
  savedAddresses: string[];
}
