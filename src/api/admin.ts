import { get, put, del } from './client';
import type { User } from '../types';

export const getUsers = (): Promise<User[]> => get('/admin/users');
export const banUser = (id: number, isBanned: boolean): Promise<void> => put(`/admin/users/${id}/ban`, { isBanned });
export const setCanReview = (id: number, canReview: boolean): Promise<void> => put(`/admin/users/${id}/review-permission`, { canReview });
export const deleteUser = (id: number): Promise<void> => del(`/admin/users/${id}`);
