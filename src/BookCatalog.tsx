import React, { useState, useEffect } from 'react';
import { fetchBooks } from './Api';
import BookCard from './BookCard';
import CommentForm from './CommentForm';

const BookCatalog = () => {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedBook, setSelectedBook] = useState<any>(null);

  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      try {
        const data = await fetchBooks();
        setBooks(data as any[]);
      } catch (error) {
        console.error('Ошибка загрузки:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadBooks();
  }, []);

  const filteredBooks = books.filter((book: any) => {
    if (filter === 'available') return book.isAvailable;
    if (filter === 'unavailable') return !book.isAvailable;
    return true;
  });

  const handleBookClick = (book: any) => {
    setSelectedBook(book);
  };

  const handleCloseForm = () => {
    setSelectedBook(null);
  };

  return (
    <div>
      <div className="filters">
        <button 
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          Все книги
        </button>
        <button 
          className={filter === 'available' ? 'active' : ''}
          onClick={() => setFilter('available')}
        >
          В наличии
        </button>
        <button 
          className={filter === 'unavailable' ? 'active' : ''}
          onClick={() => setFilter('unavailable')}
        >
          Нет в наличии
        </button>
      </div>

      {loading && (
        <div className="loading">
          <p>Загрузка книг...</p>
        </div>
      )}

      {!loading && filteredBooks.length === 0 && (
        <div className="empty">
          <p>Книги не найдены</p>
        </div>
      )}

      {!loading && filteredBooks.length > 0 && (
        <div className="books-list">
          {filteredBooks.map((book: any) => (
            <BookCard 
              key={book.id} 
              book={book} 
              onBookClick={handleBookClick}
            />
          ))}
        </div>
      )}
      {selectedBook && (
        <CommentForm book={selectedBook} onClose={handleCloseForm} />
      )}
    </div>
  );
};

export default BookCatalog;