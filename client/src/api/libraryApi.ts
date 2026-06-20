import { Book, CreateBookInput } from '../types/book';

const API_URL = process.env.REACT_APP_API_URL ?? '/api';

export const getBooks = async (): Promise<Book[]> => {
  const response = await fetch(`${API_URL}/library`);

  return response.json();
};

export const getBook = async (id: number): Promise<Book> => {
  const response = await fetch(`${API_URL}/library/${id}`);

  return response.json();
};

export const createBook = async (book: CreateBookInput): Promise<Book> => {
  const response = await fetch(`${API_URL}/library`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });

  if (response.ok === false) {
    throw new Error('Create book request failed');
  }

  return response.json();
};

export const updateBook = async (id: number, book: CreateBookInput): Promise<Book> => {
  const response = await fetch(`${API_URL}/library/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });

  if (response.ok === false) {
    throw new Error('Update book request failed');
  }

  return response.json();
};
