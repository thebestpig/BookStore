import { get, post, put, del } from './client';
import type { Book } from '../types';

export const getBooks = (genre?: string): Promise<Book[]> =>
  get(genre ? `/books?genre=${genre}` : '/books');

export const getBook = (id: number): Promise<Book> => get(`/books/${id}`);

export const getGenres = (): Promise<string[]> => get('/books/genres');

export const createBook = (data: Partial<Book>): Promise<Book> => post('/books', data);

export const updateBook = (id: number, data: Partial<Book>): Promise<Book> => put(`/books/${id}`, data);

export const deactivateBook = (id: number): Promise<Book> => put(`/books/${id}/deactivate`, {});

export const deleteBook = (id: number): Promise<void> => del(`/books/${id}`);

export const forceDeleteBook = (id: number): Promise<void> => del(`/books/${id}/force`);
