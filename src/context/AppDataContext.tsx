import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Product, ProductCategory } from '../types';
import { allProducts } from '../data/pizzas';
import { StoreSettings, defaultStoreSettings, DaySchedule } from '../data/storeSettings';
import { AdminOrder, mockOrdersData } from '../data/adminMockData';
import { CustomerRecord, initialCustomers, calculateTier } from '../data/customersData';
import { PromoOffer, initialOffers } from '../data/offersData';

export interface CategoryInfo {
  id: ProductCategory;
  name: string;
  emoji: string;
  isActive: boolean;
}

// === Customer's Personal Order History ===
export interface CustomerOrderHistory {
  id: string;
  date: string; // ISO date
  items: { name: string; quantity: number; price: number; notes?: string }[];
  total: number;
  status: 'pending' | 'preparing' | 'baking' | 'delivering' | 'delivered' | 'cancelled';
  paymentMethod: string;
  deliveryAddress: string;
  customerPhone: string;
}

interface AppDataContextValue {
  products: Product[];
  categories: CategoryInfo[];
  storeSettings: StoreSettings;
  adminOrders: AdminOrder[];
  customers: CustomerRecord[];
  customerOrderHistory: CustomerOrderHistory[];
  // Product management
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, updates: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  // Category management
  addCategory: (category: Omit<CategoryInfo, 'isActive'>) => void;
  updateCategory: (id: ProductCategory, updates: Partial<CategoryInfo>) => void;
  deleteCategory: (id: ProductCategory) => void;
  // Store settings
  toggleStoreManual: () => void;
  updateDaySchedule: (dayKey: DaySchedule['dayKey'], updates: Partial<DaySchedule>) => void;
  // Order management
  updateOrderStatus: (orderId: string, newStatus: AdminOrder['status']) => void;
  addCustomerOrder: (order: AdminOrder) => void;
  assignOrderDriver: (orderId: string, driverName: string, driverPhone?: string) => void;
  // Edit order items (only allowed if status is 'new' or 'preparing')
  canEditOrder: (orderId: string) => boolean;
  updateOrderItems: (orderId: string, newItems: { name: string; quantity: number; price: number }[], newTotal: number) => void;
  // Customer management
  registerOrUpdateCustomer: (data: {
    name: string;
    phone: string;
    email?: string;
    address: string;
  }) => void;
  updateCustomerNotes: (customerId: string, notes: string) => void;
  toggleCustomerStatus: (customerId: string) => void;
  deleteCustomer: (customerId: string) => void;
  recordCustomerOrder: (phone: string, total: number) => void;
  // Customer order history
  addOrderToHistory: (order: CustomerOrderHistory) => void;
  getCustomerHistory: (phone: string) => CustomerOrderHistory[];
  // Promotional offers
  offers: PromoOffer[];
  addOffer: (offer: Omit<PromoOffer, 'id' | 'createdAt' | 'usageCount'>) => void;
  updateOffer: (id: string, updates: Partial<PromoOffer>) => void;
  deleteOffer: (id: string) => void;
  toggleOfferStatus: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

const initialCategories: CategoryInfo[] = [
  { id: 'pizza', name: 'بيتزا', emoji: '🍕', isActive: true },
  { id: 'sandwich', name: 'ساندوتشات', emoji: '🥪', isActive: true },
  { id: 'chicken', name: 'تشكن', emoji: '🍗', isActive: true },
];

export const AppDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(allProducts);
  const [categories, setCategories] = useState<CategoryInfo[]>(initialCategories);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(defaultStoreSettings);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>(mockOrdersData);
  const [customers, setCustomers] = useState<CustomerRecord[]>(initialCustomers);
  const [customerOrderHistory, setCustomerOrderHistory] = useState<CustomerOrderHistory[]>([]);
  const [offers, setOffers] = useState<PromoOffer[]>(initialOffers);

  // === Promotional Offers Management ===
  const addOffer = (offerData: Omit<PromoOffer, 'id' | 'createdAt' | 'usageCount'>) => {
    const newOffer: PromoOffer = {
      ...offerData,
      id: `off-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      usageCount: 0,
    };
    setOffers((prev) => [newOffer, ...prev]);
  };

  const updateOffer = (id: string, updates: Partial<PromoOffer>) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
  };

  const deleteOffer = (id: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
  };

  const toggleOfferStatus = (id: string) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, isActive: !o.isActive } : o))
    );
  };

  // === Customer Order History Management ===
  const addOrderToHistory = (order: CustomerOrderHistory) => {
    setCustomerOrderHistory((prev) => [order, ...prev]);
  };

  const getCustomerHistory = (phone: string): CustomerOrderHistory[] => {
    return customerOrderHistory.filter((o) => o.customerPhone === phone);
  };

  // Sync history status when admin updates the order
  React.useEffect(() => {
    setCustomerOrderHistory((prev) =>
      prev.map((histOrder) => {
        const adminOrder = adminOrders.find((o) => o.id === histOrder.id);
        if (adminOrder) {
          // Map admin status ('new') to customer status ('pending') for consistency
          const mappedStatus: CustomerOrderHistory['status'] =
            adminOrder.status === 'new' ? 'pending' :
            (adminOrder.status as CustomerOrderHistory['status']);
          if (mappedStatus !== histOrder.status) {
            return { ...histOrder, status: mappedStatus };
          }
        }
        return histOrder;
      })
    );
  }, [adminOrders]);

  // Order management
  const updateOrderStatus = (orderId: string, newStatus: AdminOrder['status']) => {
    setAdminOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  // Assign a driver/captain to an order (with phone)
  const assignOrderDriver = (orderId: string, driverName: string, driverPhone?: string) => {
    setAdminOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, driver: driverName, driverPhone, status: 'delivering' } : o
      )
    );
  };

  // Check if an order can still be edited (only 'new' or 'preparing' status)
  const canEditOrder = (orderId: string): boolean => {
    const order = adminOrders.find((o) => o.id === orderId);
    if (!order) return false;
    return order.status === 'new' || order.status === 'preparing';
  };

  // Update order items (add/remove) - only allowed during 'new' or 'preparing'
  const updateOrderItems = (
    orderId: string,
    newItems: { name: string; quantity: number; price: number }[],
    newTotal: number
  ) => {
    // Update in admin orders
    setAdminOrders((prev) =>
      prev.map((o) =>
        o.id === orderId && canEditOrder(orderId)
          ? { ...o, items: newItems, total: newTotal }
          : o
      )
    );

    // Also update in customer's history
    setCustomerOrderHistory((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: newItems,
              total: newTotal,
            }
          : o
      )
    );
  };

  const addCustomerOrder = (order: AdminOrder) => {
    setAdminOrders((prev) => [order, ...prev]);
  };

  // === Customer Management ===

  /**
   * Register a new customer OR update existing one (when they place an order).
   * Uses phone number as the unique identifier.
   */
  const registerOrUpdateCustomer = (data: {
    name: string;
    phone: string;
    email?: string;
    address: string;
  }) => {
    setCustomers((prev) => {
      const existingIndex = prev.findIndex((c) => c.phone === data.phone);

      if (existingIndex > -1) {
        // Update existing customer
        const existing = prev[existingIndex];
        const updatedAddresses = existing.addresses.includes(data.address)
          ? existing.addresses
          : [...existing.addresses, data.address];

        const updated: CustomerRecord = {
          ...existing,
          name: data.name || existing.name,
          email: data.email || existing.email,
          addresses: updatedAddresses,
          primaryAddress: data.address || existing.primaryAddress,
          lastOrderAt: new Date().toISOString(),
        };

        const newArr = [...prev];
        newArr[existingIndex] = updated;
        return newArr;
      } else {
        // Create new customer
        const newCustomer: CustomerRecord = {
          id: `cust-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: data.name,
          phone: data.phone,
          email: data.email,
          addresses: [data.address],
          primaryAddress: data.address,
          registeredAt: new Date().toISOString(),
          lastOrderAt: new Date().toISOString(),
          orderCount: 0,
          totalSpent: 0,
          averageOrderValue: 0,
          loyaltyPoints: 150, // welcome points
          tier: 'bronze',
          status: 'active',
          language: 'ar',
        };
        return [newCustomer, ...prev];
      }
    });
  };

  /**
   * Record an order amount for a customer (updates stats & tier).
   */
  const recordCustomerOrder = (phone: string, total: number) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.phone !== phone) return c;
        const newCount = c.orderCount + 1;
        const newTotal = c.totalSpent + total;
        const newAvg = Math.round(newTotal / newCount);
        const newPoints = c.loyaltyPoints + Math.round(total / 2);
        return {
          ...c,
          orderCount: newCount,
          totalSpent: newTotal,
          averageOrderValue: newAvg,
          loyaltyPoints: newPoints,
          tier: calculateTier(newTotal),
          lastOrderAt: new Date().toISOString(),
        };
      })
    );
  };

  const updateCustomerNotes = (customerId: string, notes: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, notes } : c))
    );
  };

  const toggleCustomerStatus = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, status: c.status === 'active' ? 'blocked' : 'active' }
          : c
      )
    );
  };

  const deleteCustomer = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
  };

  // === Product Management ===
  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(0, ...products.map((p) => p.id)) + 1;
    setProducts((prev) => [...prev, { ...product, id: newId }]);
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // === Category Management ===
  const addCategory = (category: Omit<CategoryInfo, 'isActive'>) => {
    setCategories((prev) => [...prev, { ...category, isActive: true }]);
  };

  const updateCategory = (id: ProductCategory, updates: Partial<CategoryInfo>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const deleteCategory = (id: ProductCategory) => {
    // Also delete all products in this category
    setProducts((prev) => prev.filter((p) => p.category !== id));
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // === Store Settings ===
  const toggleStoreManual = () => {
    setStoreSettings((prev) => ({ ...prev, isManuallyOpen: !prev.isManuallyOpen }));
  };

  const updateDaySchedule = (dayKey: DaySchedule['dayKey'], updates: Partial<DaySchedule>) => {
    setStoreSettings((prev) => ({
      ...prev,
      workingHours: prev.workingHours.map((s) =>
        s.dayKey === dayKey ? { ...s, ...updates } : s
      ),
    }));
  };

  return (
    <AppDataContext.Provider
      value={{
        products,
        categories,
        storeSettings,
        adminOrders,
        customers,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        toggleStoreManual,
        updateDaySchedule,
        updateOrderStatus,
        addCustomerOrder,
        assignOrderDriver,
        canEditOrder,
        updateOrderItems,
        registerOrUpdateCustomer,
        updateCustomerNotes,
        toggleCustomerStatus,
        deleteCustomer,
        recordCustomerOrder,
        customerOrderHistory,
        addOrderToHistory,
        getCustomerHistory,
        offers,
        addOffer,
        updateOffer,
        deleteOffer,
        toggleOfferStatus,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
};
