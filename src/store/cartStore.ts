import { useState, useEffect } from 'react';
import type { CartItem } from '../types';

let currentUserId: number | null = null;
let items: CartItem[] = [];
let listeners: (() => void)[] = [];

const notify = () => listeners.forEach(l => l());

const cartKey = (uid: number | null) => uid ? `cart_${uid}` : 'cart_guest';

const load = (uid: number | null) => {
  const s = localStorage.getItem(cartKey(uid));
  items = s ? JSON.parse(s) : [];
};

const save = () => localStorage.setItem(cartKey(currentUserId), JSON.stringify(items));

export const switchCartUser = (uid: number | null) => {
  currentUserId = uid;
  load(uid);
  notify();
};

load(null);

export const addToCart = (book: { id: number; title: string; author: string; coverUrl: string; price: number }) => {
  const existing = items.find(i => i.id === book.id);
  if (existing) { existing.quantity += 1; }
  else { items.push({ ...book, quantity: 1, isAvailable: true }); }
  save(); notify();
};

export const removeFromCart = (id: number) => {
  items = items.filter(i => i.id !== id);
  save(); notify();
};

export const updateQuantity = (id: number, qty: number) => {
  if (qty <= 0) { removeFromCart(id); return; }
  const item = items.find(i => i.id === id);
  if (item) { item.quantity = qty; save(); notify(); }
};

export const clearCart = () => { items = []; save(); notify(); };
export const getCart = () => [...items];
export const getTotalItems = () => items.reduce((s, i) => s + i.quantity, 0);
export const getTotalPrice = () => items
  .filter(i => i.isAvailable !== false)
  .reduce((s, i) => s + i.price * i.quantity, 0);

export const validateCart = async (): Promise<string[]> => {
  if (items.length === 0) return [];
  const unavailableTitles: string[] = [];
  await Promise.all(items.map(async item => {
    try {
      const res = await fetch(`http://localhost:5000/api/books/${item.id}`);
      if (res.ok) {
        const book = await res.json();
        const wasAvailable = item.isAvailable !== false;
        item.isAvailable = book.isAvailable;
        if (wasAvailable && !book.isAvailable) unavailableTitles.push(item.title);
      } else {
        item.isAvailable = false;
        unavailableTitles.push(item.title);
      }
    } catch { }
  }));
  save(); notify();
  return unavailableTitles;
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
    listeners.push(update);
    return () => { listeners = listeners.filter(l => l !== update); };
  }, []);

  return { cart, totalItems, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart };
};
