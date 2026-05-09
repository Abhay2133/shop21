export type Role = 'consumer' | 'retailer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  retailerId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  images?: string[];
  initialStock: number;
  reviews: Review[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  retailerIds: string[]; // for tracking which retailers are involved
  date: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'completed' | 'shipped';
}
