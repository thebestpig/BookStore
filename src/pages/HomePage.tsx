import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBooks } from '../api/books';
import BookCard from '../components/BookCard';
import type { Book } from '../types';
import './HomePage.css';

const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<Book[]>([]);

  useEffect(() => {
    getBooks().then(books => {
      const sorted = [...books].sort((a, b) => b.reviewCount - a.reviewCount);
      setFeatured(sorted.slice(0, 4));
    }).catch(() => {});
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>Книжный магазин<br />и форум читателей</h1>
          <p className="hero-sub">Покупайте книги, делитесь впечатлениями, общайтесь с другими читателями</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn-primary">Перейти в магазин</Link>
            <Link to="/forum" className="btn-outline">Открыть форум</Link>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Популярные книги</h2>
          <Link to="/shop" className="section-link">Все книги →</Link>
        </div>
        <div className="books-grid">
          {featured.map(book => (
            <BookCard key={book.id} book={book} showForumLink />
          ))}
        </div>
      </section>

      <section className="home-features">
        <div className="feature-card">
          <span className="feature-icon">🛒</span>
          <h3>Удобный магазин</h3>
          <p>Большой выбор книг с фильтрацией по жанрам и авторам</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">💬</span>
          <h3>Форум читателей</h3>
          <p>Обсуждайте прочитанные книги и делитесь мнениями</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📦</span>
          <h3>История покупок</h3>
          <p>Все ваши заказы в одном месте в личном кабинете</p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
