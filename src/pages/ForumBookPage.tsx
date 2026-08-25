import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBook } from '../api/books';
import { getReviews, createReview } from '../api/reviews';
import { addToCart } from '../store/cartStore';
import { useAuth } from '../store/authStore';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import type { Book, Review, ReviewReply } from '../types';
import './ForumBookPage.css';

const ForumBookPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([getBook(Number(id)), getReviews(Number(id))])
      .then(([b, r]) => { setBook(b); setReviews(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!book) return;
    addToCart({ id: book.id, title: book.title, author: book.author, coverUrl: book.coverUrl, price: book.price });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setSubmitting(true); setError('');
    try {
      const r = await createReview(Number(id), reviewText, reviewRating);
      setReviews(prev => [r, ...prev]);
      setReviewText(''); setReviewRating(5);
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const handleReplyAdded = (reviewId: number, reply: ReviewReply) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId ? { ...r, replies: [...r.replies, reply] } : r
    ));
  };

  const handleReplyDeleted = (reviewId: number, replyId: number) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId ? { ...r, replies: r.replies.filter(rp => rp.id !== replyId) } : r
    ));
  };

  if (loading) return <div className="loading-state"><div className="spinner" /></div>;
  if (!book) return <div className="empty-state"><p>Книга не найдена</p></div>;

  return (
    <div className="forum-book-page">
      <div className="breadcrumb">
        <Link to="/forum">Форум</Link> / <span>{book.title}</span>
      </div>

      <div className="forum-book-header">
        <div className="forum-book-cover">
          {book.coverUrl
            ? <img src={book.coverUrl} alt={book.title} />
            : <div className="book-cover-placeholder"><span>📖</span></div>
          }
        </div>
        <div className="forum-book-info">
          <div className="book-genre-tags">
            {book.genres.map(g => <span key={g} className="book-genre-tag">{g}</span>)}
          </div>
          <h1>{book.title}</h1>
          <p className="book-detail-author">{book.author} · {book.year}</p>
          <div className="book-detail-rating">
            <StarRating value={Math.round(book.rating)} />
            <span>{book.rating.toFixed(1)} ({book.reviewCount} отзывов)</span>
          </div>
          <p className="book-detail-desc">{book.description}</p>
          <div className="forum-book-shop-link">
            <span className="book-detail-price">{book.price} ₽</span>
            <button className="btn-primary" onClick={handleAddToCart} disabled={!book.isAvailable}>
               В корзину
            </button>
            <Link to={`/shop/book/${book.id}`} className="btn-outline">Страница в магазине</Link>
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <h2>Обсуждение ({reviews.length})</h2>

        {user && user.canReview !== false && !user.isBanned && (
          <form className="review-form" onSubmit={handleSubmit}>
            <h3>Написать отзыв</h3>
            <div className="form-group">
              <label>Оценка</label>
              <StarRating value={reviewRating} onChange={setReviewRating} size={24} />
            </div>
            <div className="form-group">
              <label>Текст</label>
              <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Ваше мнение о книге..." rows={4} />
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Публикация...' : 'Опубликовать'}
            </button>
          </form>
        )}

        {!user && <div className="review-login-prompt"><Link to="/login">Войдите</Link>, чтобы оставить отзыв</div>}
        {user?.isBanned && <div className="review-login-prompt">Ваш аккаунт заблокирован</div>}
        {user && !user.canReview && !user.isBanned && <div className="review-login-prompt">Вам запрещено оставлять отзывы</div>}
        <div className="reviews-list">
          {reviews.length === 0 ? (
            <p className="empty-state-text">Обсуждений пока нет. Начните первым!</p>
          ) : (
            reviews.map(review => (
              <ReviewCard
                key={review.id}
                review={review}
                onDelete={id => setReviews(prev => prev.filter(r => r.id !== id))}
                onReplyAdded={handleReplyAdded}
                onReplyDeleted={handleReplyDeleted}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ForumBookPage;
