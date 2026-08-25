import { get, post, put } from './client';
import type { Order, CartItem } from '../types';

export const getMyOrders = (): Promise<Order[]> => get('/orders/my');

export const createOrder = (items: CartItem[]): Promise<Order> =>
  post('/orders', {
    items: items.map(i => ({ bookId: i.id, quantity: i.quantity, price: i.price })),
  });

export const cancelOrder = (id: number): Promise<void> => put(`/orders/${id}/cancel`, {});
