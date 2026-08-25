import React from 'react';
import { addToCart } from './CartStore';

const BookCard = ({ book, onBookClick }: any) => {
  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(book);
  };

  return (
    <div 
      className="book-card" 
      onClick={() => onBookClick(book)}
    >
      <h3>{book.title}</h3>
      <p>Автор: {book.author}</p>
      <p>Год: {book.year}</p>
      <span className={book.isAvailable ? 'available' : 'unavailable'}>
        {book.isAvailable ? 'В наличии' : 'Нет в наличии'}
      </span>
      <button 
        className="add-to-cart-btn"
        onClick={handleAddToCart}
        disabled={!book.isAvailable}
      >
        В корзину
      </button>
    </div>
  );
};

export default BookCard;