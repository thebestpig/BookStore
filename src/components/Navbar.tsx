import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, logout } from '../store/authStore';
import { useCart } from '../store/cartStore';
import CartSidebar from './CartSidebar';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="navbar-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Книжный
          </Link>

          <button className="navbar-burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Меню">
            <span /><span /><span />
          </button>

          <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
            <Link to="/shop" className={isActive('/shop') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Магазин</Link>
            <Link to="/forum" className={isActive('/forum') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Форум</Link>
            {user && (
              <Link to="/profile" className={isActive('/profile') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Профиль</Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className={isActive('/admin') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Админ</Link>
            )}
          </div>

          <div className="navbar-actions">
            <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Корзина">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
            </button>

            {user ? (
              <div className="navbar-user">
                <span className="navbar-username">{user.username}</span>
                <button className="btn-outline btn-sm" onClick={handleLogout}>Выйти</button>
              </div>
            ) : (
              <div className="navbar-auth">
                <Link to="/login" className="btn-outline btn-sm">Войти</Link>
                <Link to="/register" className="btn-primary btn-sm">Регистрация</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default Navbar;
