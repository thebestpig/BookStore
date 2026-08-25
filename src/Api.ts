import { booksData } from './Books';
export const fetchBooks = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(booksData);
    }, 1500);
  });
};