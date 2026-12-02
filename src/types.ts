export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface FoodItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  image: string;
  is_veg: number | boolean;
  is_bestseller: number | boolean;
  is_available: number | boolean;
  custom_options?: string;
}

export interface CartItem {
  id: number;
  customer_id: string;
  food_id: number;
  quantity: number;
  custom_instructions: string;
  name: string;
  price: number;
  image: string;
  is_veg: number | boolean;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  address: string;
  items: string; // JSON string
  subtotal: number;
  tax: number;
  delivery_fee: number;
  discount: number;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  order_type: string;
  created_at: string;
}

export interface Reservation {
  id: number;
  customer_name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  seating_preference: string;
  special_requests: string;
  status: string;
  created_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order: number;
  expiry_date: string;
  is_active: number | boolean;
}

export interface Review {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  is_approved: number | boolean;
  created_at: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer' | 'staff';
  phone?: string;
  loyalty_points?: number;
}
