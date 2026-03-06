export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number; // in cents
  compareAtPrice?: number; // in cents
  images: string[];
  category: string;
  tags: string[];
  inventory: number;
  isActive: boolean;
  isFeatured: boolean;
  weight?: number; // in grams
  dimensions?: { length: number; width: number; height: number };
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  inventory: number;
  sku?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variantId?: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  shippingAddress?: ShippingAddress;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  variantId?: string;
  variantName?: string;
}

export interface ShippingAddress {
  id: string;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card';
  last4: string;
  brand: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
  stripePaymentMethodId?: string;
}

export interface ShopUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  isAdmin: boolean;
  createdAt: string;
  orders: string[];
  shippingAddresses?: ShippingAddress[];
  paymentMethods?: PaymentMethod[];
}

export type ProductCategory =
  | 'toys'
  | 'food'
  | 'accessories'
  | 'grooming'
  | 'health'
  | 'beds'
  | 'clothing'
  | 'training';

export const CATEGORIES: { value: ProductCategory; label: string; emoji: string }[] = [
  { value: 'toys', label: 'Toys', emoji: '🎾' },
  { value: 'food', label: 'Food & Treats', emoji: '🦴' },
  { value: 'accessories', label: 'Accessories', emoji: '🎀' },
  { value: 'grooming', label: 'Grooming', emoji: '✨' },
  { value: 'health', label: 'Health', emoji: '💊' },
  { value: 'beds', label: 'Beds & Furniture', emoji: '🛏️' },
  { value: 'clothing', label: 'Clothing', emoji: '👕' },
  { value: 'training', label: 'Training', emoji: '🏆' },
];
