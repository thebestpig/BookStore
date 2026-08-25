import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBooks, getGenres } from '../api/books';
import StarRating from '../components/StarRating';
import type { Book } from '../types';
import './ForumPage.css';

const ForumPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<Set<string>>(new Set());
  const [availability, setAvailability] = useState<'all' | 'available' | 'unavailable'>('all');
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    getGenres().then(setGenres).catch(() => {});
    getBooks().then(setBooks).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleGenre = (g: string) => {
    setSelectedGenres(prev => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g); else next.add(g);
      return next;
    });
  };

  const preFiltered = books.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchAvail = availability === 'all' ||
      (availability === 'available' ? b.isAvailable : !b.isAvailable);
    const matchRating = minRating === 0 || b.rating >= minRating;
    return matchSearch && matchAvail && matchRating;
  });

  const filtered = selectedGenres.size === 0
    ? preFiltered
    : preFiltered.filter(b => [...selectedGenres].every(g => b.genres.includes(g)));

  const availableGenres = new Set(
    preFiltered
      .filter(b => selectedGenres.size === 0 || [...selectedGenres].every(g => b.genres.includes(g)))
      .flatMap(b => b.genres)
  );

  return (
    <div className="forum-page">
      <div className="page-header">
        <h1>Форум</h1>
        <p className="page-sub">Обсуждения книг — делитесь мнениями и читайте отзывы</p>
      </div>

      <input
        className="search-input"
        type="text"
        placeholder="Найти книгу для обсуждения..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="forum-filters">
        <div className="filter-group">
          <span className="filter-label">Жанр</span>
          <div className="genre-filters">
            <button
              className={`filter-btn ${selectedGenres.size === 0 ? 'active' : ''}`}
              onClick={() => setSelectedGenres(new Set())}
            >
              Все
            </button>
            {genres.map(g => (
              <button
                key={g}
                className={`filter-btn ${selectedGenres.has(g) ? 'active' : ''} ${!availableGenres.has(g) && !selectedGenres.has(g) ? 'filter-btn-disabled' : ''}`}
                onClick={() => (availableGenres.has(g) || selectedGenres.has(g)) && toggleGenre(g)}
                disabled={!availableGenres.has(g) && !selectedGenres.has(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Наличие</span>
          <div className="avail-filters">
            {(['all', 'available', 'unavailable'] as const).map(a => (
              <button
                key={a}
                className={`filter-btn ${availability === a ? 'active' : ''}`}
                onClick={() => setAvailability(a)}
              >
                {a === 'all' ? 'Все' : a === 'available' ? 'В наличии' : 'Нет в наличии'}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Оценка</span>
          <div className="rating-filter">
            <button
              className={`filter-btn ${minRating === 0 ? 'active' : ''}`}
              onClick={() => setMinRating(0)}
            >
              Любая
            </button>
            {[1, 2, 3, 4, 5].map(r => (
              <button
                key={r}
                className={`filter-btn rating-filter-btn ${minRating === r ? 'active' : ''}`}
                onClick={() => setMinRating(minRating === r ? 0 : r)}
                title={`от ${r} звёзд`}
              >
                <StarRating value={r} size={13} />
                <span>+</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : (
        <div className="forum-list">
          {filtered.map(book => (
            <Link key={book.id} to={`/forum/book/${book.id}`} className="forum-item">
              <div className="forum-item-cover">
                {book.coverUrl
                  ? <img src={book.coverUrl} alt={book.title} />
                  : <div className="book-cover-placeholder small"><span>📖</span></div>
                }
              </div>
              <div className="forum-item-info">
                <h3>{book.title}</h3>
                <p className="forum-item-author">{book.author} · {book.year}</p>
                <div className="forum-item-genres">
                  {book.genres.map(g => <span key={g} className="book-genre-pill">{g}</span>)}
                </div>
                <div className="forum-item-meta">
                  <StarRating value={Math.round(book.rating)} size={14} />
                  <span className="forum-item-reviews">{book.reviewCount} отзывов</span>
                  {!book.isAvailable && <span className="forum-item-unavailable">Нет в наличии</span>}
                </div>
              </div>
              <div className="forum-item-actions">
                <span className="forum-arrow">→</span>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state"><p>Ничего не найдено</p></div>
          )}
        </div>
      )}
    </div>
  );
};

export default ForumPage;
