import React, { useEffect, useRef, useState } from 'react';
import { getBooks, getGenres } from '../api/books';
import BookCard from '../components/BookCard';
import StarRating from '../components/StarRating';
import type { Book } from '../types';
import './ShopPage.css';

const ShopPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenres, setSelectedGenres] = useState<Set<string>>(new Set());
  const [allGenres, setAllGenres] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState<'all' | 'available' | 'unavailable'>('all');
  const [minRating, setMinRating] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getGenres().then(setAllGenres).catch(() => {});
    setLoading(true);
    getBooks().then(setBooks).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleGenre = (g: string) => {
    setSelectedGenres(prev => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g); else next.add(g);
      return next;
    });
  };

  // Books matching all non-genre filters
  const preFiltered = books.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchAvail = availability === 'all' || (availability === 'available' ? b.isAvailable : !b.isAvailable);
    const matchRating = minRating === 0 || b.rating >= minRating;
    return matchSearch && matchAvail && matchRating;
  });

  // AND logic: book must have ALL selected genres
  const filtered = selectedGenres.size === 0
    ? preFiltered
    : preFiltered.filter(b => [...selectedGenres].every(g => b.genres.includes(g)));

  // Available genres = genres present in books that pass current genre filter
  // (so adding another genre only shows genres that would still return results)
  const availableGenres = new Set(
    preFiltered
      .filter(b => selectedGenres.size === 0 || [...selectedGenres].every(g => b.genres.includes(g)))
      .flatMap(b => b.genres)
  );

  return (
    <div className="shop-page">
      <div className="page-header"><h1>Магазин</h1></div>

      <div className="shop-controls">
        <input
          className="search-input"
          type="text"
          placeholder="Поиск по названию или автору..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-row">
          <div className="filter-group">
            <span className="filter-label">Жанр</span>
            <div className="genre-filters">
              <button
                className={`filter-btn ${selectedGenres.size === 0 ? 'active' : ''}`}
                onClick={() => setSelectedGenres(new Set())}
              >
                Все
              </button>
              {allGenres.map(g => {
                const isSelected = selectedGenres.has(g);
                const isAvailable = availableGenres.has(g) || isSelected;
                return (
                  <button
                    key={g}
                    className={`filter-btn ${isSelected ? 'active' : ''} ${!isAvailable ? 'filter-btn-disabled' : ''}`}
                    onClick={() => isAvailable && toggleGenre(g)}
                    disabled={!isAvailable}
                  >
                    {g}
                  </button>
                );
              })}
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
              <button className={`filter-btn ${minRating === 0 ? 'active' : ''}`} onClick={() => setMinRating(0)}>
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
      </div>

      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><p>Книги не найдены</p></div>
      ) : (
        <div className="books-grid">
          {filtered.map(book => (
            <BookCard key={book.id} book={book} showForumLink />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopPage;
