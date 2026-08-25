import React from 'react';
import { Link } from 'react-router-dom';
import { addToCart } from '../store/cartStore';
import StarRating from './StarRating';
import type { Book } from '../types';
import './BookCard.css';

interface Props {
  book: Book;
  showForumLink?: boolean;
}

const BookCard: React.FC<Props> = ({ book, showForumLink = false }) => {
  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({ id: book.id, title: book.title, author: book.author, coverUrl: book.coverUrl, price: book.price });
  };

  return (
    <div className="book-card">
      <Link to={`/shop/book/${book.id}`} className="book-card-link">
        <div className="book-cover">
          {book.coverUrl
            ? <img src={book.coverUrl} alt={book.title} />
            : <div className="book-cover-placeholder"><span>📖</span></div>
          }
        </div>
        <div className="book-card-body">
          <h3 className="book-title">{book.title}</h3>
          <p className="book-author">{book.author}</p>
          <div className="book-genres">
            {book.genres.map(g => <span key={g} className="book-genre-pill">{g}</span>)}
          </div>
          <div className="book-meta">
            <StarRating value={Math.round(book.rating)} size={14} />
            <span className="book-reviews">({book.reviewCount})</span>
          </div>
          <p className="book-price">{book.price} ₽</p>
          <span className={`book-status ${book.isAvailable ? 'available' : 'unavailable'}`}>
            {book.isAvailable ? 'В наличии' : 'Нет в наличии'}
          </span>
        </div>
      </Link>
      <div className="book-card-actions">
        <button
          className="btn-primary btn-sm btn-full"
          onClick={handleAdd}
          disabled={!book.isAvailable}
        >
          В корзину
        </button>
        {showForumLink && (
          <Link to={`/forum/book/${book.id}`} className="btn-outline btn-sm btn-full">
            Обсуждение
          </Link>
        )}
      </div>
    </div>
  );
};

export default BookCard;
