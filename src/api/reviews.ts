import { get, post, del } from './client';
import type { Review, ReviewReply } from '../types';

export const getReviews = (bookId: number): Promise<Review[]> => get(`/reviews/book/${bookId}`);

export const getMyReviews = (): Promise<{ review: Review; bookTitle: string; bookId: number }[]> =>
  get('/reviews/my');

export const createReview = (bookId: number, text: string, rating: number): Promise<Review> =>
  post('/reviews', { bookId, text, rating });

export const deleteReview = (id: number): Promise<void> => del(`/reviews/${id}`);

export const createReply = (reviewId: number, text: string): Promise<ReviewReply> =>
  post('/reviews/replies', { reviewId, text });

export const deleteReply = (id: number): Promise<void> => del(`/reviews/replies/${id}`);
