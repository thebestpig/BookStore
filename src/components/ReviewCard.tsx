import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { createReply, deleteReply, deleteReview } from '../api/reviews';
import StarRating from './StarRating';
import type { Review, ReviewReply } from '../types';
import './ReviewCard.css';

interface Props {
  review: Review;
  onDelete: (id: number) => void;
  onReplyAdded: (reviewId: number, reply: ReviewReply) => void;
  onReplyDeleted: (reviewId: number, replyId: number) => void;
}

const ReviewCard: React.FC<Props> = ({ review, onDelete, onReplyAdded, onReplyDeleted }) => {
  const { user } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const reply = await createReply(review.id, replyText);
      onReplyAdded(review.id, reply);
      setReplyText('');
      setReplyOpen(false);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    try { await deleteReview(review.id); onDelete(review.id); }
    catch (err: any) { alert(err.message); }
  };

  const handleDeleteReply = async (replyId: number) => {
    try { await deleteReply(replyId); onReplyDeleted(review.id, replyId); }
    catch (err: any) { alert(err.message); }
  };

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-author-info">
          <span className="review-author">{review.username}</span>
          {review.isPurchased && <span className="purchased-badge">✓ Купил книгу</span>}
        </div>
        <div className="review-meta">
          <StarRating value={review.rating} size={14} />
          <span className="review-date">{new Date(review.createdAt).toLocaleDateString('ru-RU')}</span>
        </div>
      </div>

      <p className="review-text">{review.text}</p>

      <div className="review-actions">
        {user && user.canReview !== false && !user.isBanned && (
          <button className="reply-toggle-btn" onClick={() => setReplyOpen(o => !o)}>
            {replyOpen ? 'Отмена' : `↩ Ответить`}
          </button>
        )}
        {!user && (
          <Link to="/login" className="reply-toggle-btn">↩ Войдите, чтобы ответить</Link>
        )}
        {(user?.id === review.userId || user?.role === 'admin') && (
          <button className="delete-btn" onClick={handleDeleteReview}>Удалить</button>
        )}
      </div>

      {replyOpen && (
        <form className="reply-form" onSubmit={handleReply}>
          <textarea
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            placeholder="Ваш ответ..."
            rows={2}
          />
          <button type="submit" className="btn-primary btn-sm" disabled={submitting}>
            {submitting ? 'Отправка...' : 'Отправить'}
          </button>
        </form>
      )}

      {review.replies.length > 0 && (
        <div className="replies-list">
          {review.replies.map(reply => (
            <div key={reply.id} className="reply-card">
              <div className="reply-header">
                <span className="reply-author">{reply.username}</span>
                <span className="review-date">{new Date(reply.createdAt).toLocaleDateString('ru-RU')}</span>
              </div>
              <p className="reply-text">{reply.text}</p>
              {(user?.id === reply.userId || user?.role === 'admin') && (
                <button className="delete-btn" onClick={() => handleDeleteReply(reply.id)}>Удалить</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
