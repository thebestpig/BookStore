import { getAuth } from '../store/authStore';

const BASE_URL = 'http://localhost:5000/api';

export const api = async (path: string, options: RequestInit = {}) => {
  const { token } = getAuth();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Ошибка сервера' }));
    throw new Error(err.message || 'Ошибка сервера');
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const get = (path: string) => api(path);
export const post = (path: string, body: unknown) => api(path, { method: 'POST', body: JSON.stringify(body) });
export const put = (path: string, body: unknown) => api(path, { method: 'PUT', body: JSON.stringify(body) });
export const del = (path: string) => api(path, { method: 'DELETE' });
