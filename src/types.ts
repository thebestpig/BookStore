export interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  genres: string[];
  description: string;
  price: number;
  coverUrl: string;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
}

export interface ReviewReply {
  id: number;
  reviewId: number;
  userId: number;
  username: string;
  text: string;
  createdAt: string;
}

export interface Review {
  id: number;
  bookId: number;
  userId: number;
  username: string;
  text: string;
  rating: number;
  createdAt: string;
  isPurchased: boolean;
  replies: ReviewReply[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
  isBanned: boolean;
  canReview: boolean;
  createdAt: string;
}

export interface OrderItem {
  bookId: number;
  title: string;
  author: string;
  coverUrl: string;
  price: number;
  quantity: number;
  isAvailable: boolean;
}

export interface Order {
  id: number;
  userId: number;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'paid' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface CartItem {
  id: number;
  title: string;
  author: string;
  coverUrl: string;
  price: number;
  quantity: number;
  isAvailable?: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
