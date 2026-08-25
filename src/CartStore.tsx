import { useEffect, useState } from 'react';

export interface CartItem {
  id: number;
  title: string;
  author: string;
  price: number;
  quantity: number;
}

let cartItems: CartItem[] = [];
let listeners: (() => void)[] = [];

const subscribe = (listener: () => void) => {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
};

const notify = () => {
  listeners.forEach(listener => listener());
};

const loadCart = () => {
  const saved = localStorage.getItem('cart');
  if (saved) {
    cartItems = JSON.parse(saved);
  }
};

const saveCart = () => {
  localStorage.setItem('cart', JSON.stringify(cartItems));
};

loadCart();

export const addToCart = (book: any) => {
  const existing = cartItems.find(item => item.id === book.id);
  
  if (existing) {
    existing.quantity += 1;
  } else {
    cartItems.push({
      id: book.id,
      title: book.title,
      author: book.author,
      price: 599,
      quantity: 1
    });
  }
  
  saveCart();
  notify();
};

export const removeFromCart = (id: number) => {
  cartItems = cartItems.filter(item => item.id !== id);
  saveCart();
  notify();
};

export const updateQuantity = (id: number, quantity: number) => {
  if (quantity <= 0) {
    removeFromCart(id);
    return;
  }
  
  const item = cartItems.find(item => item.id === id);
  if (item) {
    item.quantity = quantity;
    saveCart();
    notify();
  }
};

export const clearCart = () => {
  cartItems = [];
  saveCart();
  notify();
};

export const getCart = () => {
  return [...cartItems];
};

export const getTotalItems = () => {
  return cartItems.reduce((sum, item) => sum + item.quantity, 0);
};

export const getTotalPrice = () => {
  return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

export const useCart = () => {
  const [cart, setCart] = useState<CartItem[]>(getCart());
  const [totalItems, setTotalItems] = useState(getTotalItems());
  const [totalPrice, setTotalPrice] = useState(getTotalPrice());
  
  useEffect(() => {
    const update = () => {
      setCart(getCart());
      setTotalItems(getTotalItems());
      setTotalPrice(getTotalPrice());
    };
    
    return subscribe(update);
  }, []);
  
  return { cart, totalItems, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart };
};