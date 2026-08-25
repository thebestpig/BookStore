import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { getBooks, createBook, updateBook, deactivateBook, forceDeleteBook, getGenres } from '../api/books';
import { getUsers, banUser, setCanReview, deleteUser } from '../api/admin';
import type { Book, User } from '../types';
import ConfirmModal from '../components/ConfirmModal';
import './AdminPage.css';

type AdminTab = 'books' | 'users';

const emptyBook = {
  title: '', author: '', year: new Date().getFullYear(),
  genres: [] as string[], description: '', price: 0, coverUrl: '', isAvailable: true,
};

interface ModalState {
  title: string; message: string; confirmText: string; danger: boolean; onConfirm: () => void;
}

const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<AdminTab>('books');
  const [books, setBooks] = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [bookForm, setBookForm] = useState<Partial<Book>>(emptyBook);
  const [editingBook, setEditingBook] = useState<number | null>(null);
  const [bookFormOpen, setBookFormOpen] = useState(false);
  const [genres, setGenres] = useState<string[]>([]);
  const [customGenre, setCustomGenre] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [modal, setModal] = useState<ModalState | null>(null);

  const showModal = (state: ModalState) => setModal(state);
  const closeModal = () => setModal(null);

  useEffect(() => {
    if (tab === 'books') {
      setBooksLoading(true);
      Promise.all([getBooks(), getGenres()])
        .then(([b, g]) => { setBooks(b); setGenres(g); })
        .catch(() => {})
        .finally(() => setBooksLoading(false));
    } else {
      setUsersLoading(true);
      getUsers().then(setUsers).catch(() => {}).finally(() => setUsersLoading(false));
    }
  }, [tab]);

  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!bookForm.title?.trim()) e.title = 'Укажите название';
    if (!bookForm.author?.trim()) e.author = 'Укажите автора';
    if (!bookForm.price || bookForm.price <= 0) e.price = 'Укажите цену больше 0';
    if (!bookForm.genres || bookForm.genres.length === 0) e.genres = 'Добавьте хотя бы один жанр';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleBookSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    try {
      if (editingBook !== null) {
        const updated = await updateBook(editingBook, bookForm);
        setBooks(prev => prev.map(b => b.id === editingBook ? updated : b));
      } else {
        const created = await createBook(bookForm);
        setBooks(prev => [...prev, created]);
      }
      setBookForm(emptyBook); setEditingBook(null); setBookFormOpen(false);
      setCustomGenre(false); setFormErrors({});
    } catch (e: any) {
      showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal });
    }
  };

  const handleEditBook = (book: Book) => {
    setBookForm({ ...book, genres: [...book.genres] });
    setEditingBook(book.id); setBookFormOpen(true); setCustomGenre(false); setFormErrors({});
  };

  const handleDeactivate = (id: number) => showModal({
    title: 'Снять с продажи',
    message: 'Книга будет помечена как недоступная. Историю заказов это не затронет.',
    confirmText: 'Снять с продажи', danger: false,
    onConfirm: async () => {
      closeModal();
      try { await deactivateBook(id); setBooks(prev => prev.map(b => b.id === id ? { ...b, isAvailable: false } : b)); }
      catch (e: any) { showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal }); }
    },
  });

  const handleForceDelete = (id: number, title: string) => showModal({
    title: 'Удалить полностью',
    message: `Книга «${title}» будет удалена вместе со всеми отзывами и историей заказов. Необратимо.`,
    confirmText: 'Удалить', danger: true,
    onConfirm: async () => {
      closeModal();
      try { await forceDeleteBook(id); setBooks(prev => prev.filter(b => b.id !== id)); }
      catch (e: any) { showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal }); }
    },
  });

  const handleBan = (id: number, isBanned: boolean, username: string) => showModal({
    title: isBanned ? 'Разблокировать' : 'Заблокировать',
    message: isBanned ? `«${username}» получит доступ к аккаунту.` : `«${username}» не сможет войти.`,
    confirmText: isBanned ? 'Разблокировать' : 'Заблокировать', danger: !isBanned,
    onConfirm: async () => {
      closeModal();
      try { await banUser(id, !isBanned); setUsers(prev => prev.map(u => u.id === id ? { ...u, isBanned: !isBanned } : u)); }
      catch (e: any) { showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal }); }
    },
  });

  const handleReviewPerm = (id: number, canReview: boolean, username: string) => showModal({
    title: canReview ? 'Запретить отзывы' : 'Разрешить отзывы',
    message: canReview ? `«${username}» не сможет оставлять отзывы.` : `«${username}» снова сможет оставлять отзывы.`,
    confirmText: canReview ? 'Запретить' : 'Разрешить', danger: canReview,
    onConfirm: async () => {
      closeModal();
      try { await setCanReview(id, !canReview); setUsers(prev => prev.map(u => u.id === id ? { ...u, canReview: !canReview } : u)); }
      catch (e: any) { showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal }); }
    },
  });

  const handleDeleteUser = (id: number, username: string) => showModal({
    title: 'Удалить пользователя',
    message: `Аккаунт «${username}» будет удалён безвозвратно.`,
    confirmText: 'Удалить', danger: true,
    onConfirm: async () => {
      closeModal();
      try { await deleteUser(id); setUsers(prev => prev.filter(u => u.id !== id)); }
      catch (e: any) { showModal({ title: 'Ошибка', message: e.message, confirmText: 'OK', danger: false, onConfirm: closeModal }); }
    },
  });

  const setErr = (key: string) => () => setFormErrors(p => ({ ...p, [key]: '' }));

  return (
    <div className="admin-page">
      {modal && (
        <ConfirmModal
          title={modal.title} message={modal.message} confirmText={modal.confirmText}
          danger={modal.danger} onConfirm={modal.onConfirm} onCancel={closeModal}
        />
      )}

      <div className="page-header"><h1>Панель администратора</h1></div>

      <div className="admin-tabs">
        <button className={`tab-btn ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>Книги</button>
        <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Пользователи</button>
      </div>

      {tab === 'books' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>Управление книгами</h2>
            <button className="btn-primary btn-sm" onClick={() => { setBookForm(emptyBook); setEditingBook(null); setBookFormOpen(true); setCustomGenre(false); setFormErrors({}); }}>
              + Добавить книгу
            </button>
          </div>

          {bookFormOpen && (
            <form className="admin-form" onSubmit={handleBookSubmit}>
              <h3>{editingBook !== null ? 'Редактировать книгу' : 'Новая книга'}</h3>
              <div className="admin-form-grid">

                <div className="form-group">
                  <label>Название</label>
                  <input value={bookForm.title || ''} onChange={e => { setBookForm(p => ({ ...p, title: e.target.value })); setErr('title')(); }} className={formErrors.title ? 'input-error' : ''} />
                  {formErrors.title && <p className="field-error">{formErrors.title}</p>}
                </div>

                <div className="form-group">
                  <label>Автор</label>
                  <input value={bookForm.author || ''} onChange={e => { setBookForm(p => ({ ...p, author: e.target.value })); setErr('author')(); }} className={formErrors.author ? 'input-error' : ''} />
                  {formErrors.author && <p className="field-error">{formErrors.author}</p>}
                </div>

                <div className="form-group">
                  <label>Год</label>
                  <input type="number" value={bookForm.year || ''} onChange={e => setBookForm(p => ({ ...p, year: Number(e.target.value) }))} />
                </div>

                <div className="form-group">
                  <label>Цена (₽)</label>
                  <input type="number" value={bookForm.price || ''} onChange={e => { setBookForm(p => ({ ...p, price: Number(e.target.value) })); setErr('price')(); }} className={formErrors.price ? 'input-error' : ''} />
                  {formErrors.price && <p className="field-error">{formErrors.price}</p>}
                </div>

                <div className="form-group">
                  <label>Обложка</label>
                  <div className="cover-input-wrap">
                    <input
                      value={bookForm.coverUrl?.startsWith('data:') ? '' : (bookForm.coverUrl || '')}
                      onChange={e => setBookForm(p => ({ ...p, coverUrl: e.target.value }))}
                      placeholder="https://..."
                    />
                    <span className="cover-input-or">или</span>
                    <label className="cover-file-btn">
                      Загрузить файл
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = ev => setBookForm(p => ({ ...p, coverUrl: ev.target?.result as string }));
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                    {bookForm.coverUrl && (
                      <img src={bookForm.coverUrl} alt="preview" className="cover-preview" />
                    )}
                  </div>
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '4px' }}>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={bookForm.isAvailable ?? true} onChange={e => setBookForm(p => ({ ...p, isAvailable: e.target.checked }))} />
                    В наличии
                  </label>
                </div>

                <div className="form-group form-group-full">
                  <label>Жанры</label>
                  <div className="genres-picker">
                    <div className="genres-selected">
                      {(bookForm.genres || []).map(g => (
                        <span key={g} className="genre-tag-removable">
                          {g}
                          <button type="button" onClick={() => setBookForm(p => ({ ...p, genres: (p.genres || []).filter(x => x !== g) }))}>×</button>
                        </span>
                      ))}
                    </div>
                    {!customGenre ? (
                      <select value="" onChange={e => {
                        if (e.target.value === '__custom__') { setCustomGenre(true); return; }
                        if (e.target.value && !(bookForm.genres || []).includes(e.target.value))
                          setBookForm(p => ({ ...p, genres: [...(p.genres || []), e.target.value] }));
                      }}>
                        <option value="">+ Добавить жанр из списка</option>
                        {genres.filter(g => !(bookForm.genres || []).includes(g)).map(g => <option key={g} value={g}>{g}</option>)}
                        <option value="__custom__">+ Новый жанр...</option>
                      </select>
                    ) : (
                      <div className="genre-custom-wrap">
                        <input autoFocus placeholder="Введите жанр и нажмите Enter"
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const val = (e.target as HTMLInputElement).value.trim();
                              if (val && !(bookForm.genres || []).includes(val)) {
                                setBookForm(p => ({ ...p, genres: [...(p.genres || []), val] }));
                                if (!genres.includes(val)) setGenres(prev => [...prev, val].sort());
                              }
                              (e.target as HTMLInputElement).value = '';
                              setCustomGenre(false);
                            }
                          }}
                        />
                        <button type="button" className="btn-outline btn-sm" onClick={() => setCustomGenre(false)}>Отмена</button>
                      </div>
                    )}
                  </div>
                  {formErrors.genres && <p className="field-error">{formErrors.genres}</p>}
                </div>

                <div className="form-group form-group-full">
                  <label>Описание</label>
                  <textarea value={bookForm.description || ''} onChange={e => setBookForm(p => ({ ...p, description: e.target.value }))} rows={3} />
                </div>

              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">{editingBook !== null ? 'Сохранить' : 'Добавить'}</button>
                <button type="button" className="btn-outline" onClick={() => { setBookFormOpen(false); setCustomGenre(false); }}>Отмена</button>
              </div>
            </form>
          )}

          {booksLoading ? (
            <div className="loading-state"><div className="spinner" /></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Обложка</th><th>Название</th><th>Автор</th><th>Жанры</th><th>Цена</th><th>Наличие</th><th>Действия</th></tr>
                </thead>
                <tbody>
                  {books.map(book => (
                    <tr key={book.id}>
                      <td>{book.coverUrl ? <img src={book.coverUrl} alt="" className="admin-book-cover" /> : <span>—</span>}</td>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.genres.join(', ')}</td>
                      <td className="price-cell">{book.price} ₽</td>
                      <td><span className={`book-status ${book.isAvailable ? 'available' : 'unavailable'}`}>{book.isAvailable ? 'Да' : 'Нет'}</span></td>
                      <td className="admin-actions">
                        <button className="btn-edit" onClick={() => handleEditBook(book)}>Изменить</button>
                        <button className="btn-deactivate" onClick={() => handleDeactivate(book.id)}>Снять с продажи</button>
                        <button className="btn-delete" onClick={() => handleForceDelete(book.id, book.title)}>Удалить полностью</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="admin-section">
          <div className="admin-section-header"><h2>Управление пользователями</h2></div>
          {usersLoading ? (
            <div className="loading-state"><div className="spinner" /></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Имя</th><th>Email</th><th>Роль</th><th>Статус</th><th>Отзывы</th><th>Действия</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.role === 'admin' ? 'Админ' : 'Пользователь'}</td>
                      <td><span className={u.isBanned ? 'status-banned' : 'status-active'}>{u.isBanned ? 'Заблокирован' : 'Активен'}</span></td>
                      <td><span className={u.canReview ? 'status-active' : 'status-banned'}>{u.canReview ? 'Разрешены' : 'Запрещены'}</span></td>
                      <td className="admin-actions">
                        <button
                          className={u.isBanned ? 'btn-allow' : 'btn-warn'}
                          onClick={() => handleBan(u.id, u.isBanned, u.username)}
                          disabled={u.role === 'admin'}
                        >
                          {u.isBanned ? 'Разблокировать' : 'Заблокировать'}
                        </button>
                        <button
                          className={u.canReview ? 'btn-warn' : 'btn-allow'}
                          onClick={() => handleReviewPerm(u.id, u.canReview, u.username)}
                          disabled={u.role === 'admin'}
                        >
                          {u.canReview ? 'Запретить отзывы' : 'Разрешить отзывы'}
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          disabled={u.role === 'admin'}
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
