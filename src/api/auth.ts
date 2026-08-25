import { post } from './client';

export const loginApi = (email: string, password: string) =>
  post('/auth/login', { email, password });

export const registerApi = (username: string, email: string, password: string) =>
  post('/auth/register', { username, email, password });
