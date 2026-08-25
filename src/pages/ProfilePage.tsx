import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { getMyOrders, cancelOrder } from '../api/orders';
import { getMyReviews, deleteReview, deleteReply } from '../api/reviews';
import StarRating from '../components/StarRating';
import type { Order, Review, ReviewReply } from '../types';
import './ProfilePage.css';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидает оплаты', paid: 'Оплачен',
  delivered: 'Доставлен', cancelled: 'Отменён',
};

type Tab = 'orders' | 'reviews' | 'info';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [myReviews, setMyReviews] = useState<{ review: Review; bookTitle: string; bookId: number }[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [tab, setTab] = useState<Tab>('orders');
  const [cancelling, setCancelling] = useState<number | null>(null);

  const [reviewsError, setReviewsError] = useState('');

  useEffect(() => {
    if (!user) return;
    if (tab === 'orders') {
      setOrdersLoading(true);
      getMyOrders().then(setOrders).catch(() => {}).finally(() => setOrdersLoading(false));
    }
    if (tab === 'reviews') {
      setReviewsLoading(true);
      setReviewsError('');
      getMyReviews()
        .then(setMyReviews)
        .catch((e) => setReviewsError(e.message || 'Не удалось загрузить отзывы'))
        .finally(() => setReviewsLoading(false));
    }
  }, [user, tab]);

  const handleCancel = async (orderId: number) => {
    setCancelling(orderId);
    try {
      await cancelOrder(orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch (e: any) { alert(e.message); }
    finally { setCancelling(null); }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await deleteReview(reviewId);
      setMyReviews(prev => prev.filter(r => r.review.id !== reviewId));
    } catch (e: any) { alert(e.message); }
  };

  const handleDeleteReply = async (reviewId: number, replyId: number) => {
    try {
      await deleteReply(replyId);
      setMyReviews(prev => prev.map(r =>
        r.review.id === reviewId
          ? { ...r, review: { ...r.review, replies: r.review.replies.filter(rp => rp.id !== replyId) } }
          : r
      ));
    } catch (e: any) { alert(e.message); }
  };

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="profile-page">
      <div className="page-header"><h1>Личный кабинет</h1></div>

      <div className="profile-tabs">
        <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>История покупок</button>
        <button className={`tab-btn ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>Мои отзывы</button>
        <button className={`tab-btn ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>Профиль</button>
      </div>

      {tab === 'info' && (
        <div className="profile-info-card">
          <div className="profile-avatar">{user.username[0].toUpperCase()}</div>
          <div className="profile-details">
            <p><span>Имя:</span> {user.username}</p>
            <p><span>Email:</span> {user.email}</p>
            <p><span>Роль:</span> {user.role === 'admin' ? 'Администратор' : 'Пользователь'}</p>
            <p><span>Дата регистрации:</span> {new Date(user.createdAt).toLocaleDateString('ru-RU')}</p>
            {user.isBanned && <p className="status-banned">Аккаунт заблокирован</p>}
            {!user.canReview && !user.isBanned && <p className="status-no-review">Отзывы запрещены</p>}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="orders-section">
          {ordersLoading ? (
            <div className="loading-state"><div className="spinner" /></div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <p>У вас пока нет заказов</p>
              <Link to="/shop" className="btn-primary">Перейти в магазин</Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <span className="order-id">Заказ #{order.id}</span>
                    <span className={`order-status status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div className="order-items">
                    {order.items.map((item, i) => (
                      <div key={i} className={`order-item ${!item.isAvailable ? 'order-item-unavailable' : ''}`}>
                        {item.coverUrl && <img src={item.coverUrl} alt={item.title} className="order-item-cover" />}
                        <div className="order-item-info">
                          <Link to={`/shop/book/${item.bookId}`}>{item.title}</Link>
                          <p>{item.author}</p>
                          <p>{item.quantity} × {item.price} ₽</p>
                          {!item.isAvailable && <p className="order-item-unavailable-label">Книга снята с продажи</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                  {order.items.some(i => !i.isAvailable) && (order.status === 'pending' || order.status === 'paid') && (
                    <div className="order-unavailable-warning">
                      ⚠️ Некоторые книги сняты с продажи. Рекомендуем отменить заказ.
                    </div>
                  )}
                  <div className="order-footer">
                    <div className="order-total">Итого: {order.total} ₽</div>
                    {(order.status === 'pending' || order.status === 'paid') && (
                      <button className="btn-danger btn-sm" onClick={() => handleCancel(order.id)} disabled={cancelling === order.id}>
                        {cancelling === order.id ? 'Отмена...' : 'Отменить заказ'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="my-reviews-section">
          {reviewsLoading ? (
            <div className="loading-state"><div className="spinner" /></div>
          ) : reviewsError ? (
            <div className="empty-state"><p className="form-error">{reviewsError}</p></div>
          ) : myReviews.length === 0 ? (
            <div className="empty-state">
              <p>Вы ещё не оставляли отзывов</p>
              <Link to="/forum" className="btn-primary">Перейти на форум</Link>
            </div>
          ) : (
            <div className="my-reviews-list">
              {myReviews.map(({ review, bookTitle, bookId }) => (
                <div key={review.id} className="my-review-card">
                  <div className="my-review-book">
                    <Link to={`/forum/book/${bookId}`} className="my-review-book-link">{bookTitle}</Link>
                    <Link to={`/shop/book/${bookId}`} className="my-review-shop-link">в магазине →</Link>
                  </div>
                  <div className="my-review-body">
                    <div className="my-review-meta">
                      <StarRating value={review.rating} size={14} />
                      <span className="review-date">{new Date(review.createdAt).toLocaleDateString('ru-RU')}</span>
                      {review.isPurchased && <span className="purchased-badge">✓ Купил книгу</span>}
                    </div>
                    <p className="review-text">{review.text}</p>
                    <button className="delete-btn" onClick={() => handleDeleteReview(review.id)}>Удалить отзыв</button>
                  </div>

                  {review.replies.length > 0 && (
                    <div className="my-review-replies">
                      <p className="my-review-replies-title">Ответы ({review.replies.length})</p>
                      {review.replies.map((reply: ReviewReply) => (
                        <div key={reply.id} className="reply-card">
                          <div className="reply-header">
                            <span className="reply-author">{reply.username}</span>
                            <span className="review-date">{new Date(reply.createdAt).toLocaleDateString('ru-RU')}</span>
                          </div>
                          <p className="reply-text">{reply.text}</p>
                          {(user.id === reply.userId || user.role === 'admin') && (
                            <button className="delete-btn" onClick={() => handleDeleteReply(review.id, reply.id)}>Удалить</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
