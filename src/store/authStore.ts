import { useState, useEffect } from 'react';
import type { User } from '../types';
import { switchCartUser } from './cartStore';

interface AuthState {
  user: User | null;
  token: string | null;
}

let state: AuthState = { user: null, token: null };
let listeners: (() => void)[] = [];

const notify = () => listeners.forEach(l => l());

const load = () => {
  const saved = localStorage.getItem('auth');
  if (saved) {
    state = JSON.parse(saved);
    if (state.user && state.user.canReview === undefined) {
      state.user.canReview = true;
    }
  }
};

const save = () => localStorage.setItem('auth', JSON.stringify(state));

load();

if (state.user) switchCartUser(state.user.id);

export const login = (user: User, token: string) => {
  state = { user, token };
  save();
  switchCartUser(user.id);
  notify();
};

export const logout = () => {
  state = { user: null, token: null };
  localStorage.removeItem('auth');
  switchCartUser(null);
  notify();
};

export const getAuth = () => state;

export const useAuth = () => {
  const [auth, setAuth] = useState<AuthState>(state);

  useEffect(() => {
    const update = () => setAuth({ ...state });
    listeners.push(update);
    return () => { listeners = listeners.filter(l => l !== update); };
  }, []);

  return auth;
};
