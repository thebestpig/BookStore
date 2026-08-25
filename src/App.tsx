import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import BookPage from './pages/BookPage';
import ForumPage from './pages/ForumPage';
import ForumBookPage from './pages/ForumBookPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import { getAuth, login } from './store/authStore';
import { get } from './api/client';
import './App.css';

function App() {
  useEffect(() => {
    // Refresh user data on app start to get latest canReview/isBanned from server
    const { token } = getAuth();
    if (token) {
      get('/auth/me').then((user: any) => {
        login(user, token);
      }).catch(() => {});
    }
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/book/:id" element={<BookPage />} />
          <Route path="/forum" element={<ForumPage />} />
          <Route path="/forum/book/:id" element={<ForumBookPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/orders" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
