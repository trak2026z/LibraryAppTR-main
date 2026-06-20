export interface Book {
  id: number;
  title: string;
  author: string;
  publicationYear: number;
  isbn: string;
  available: boolean;
}

export type CreateBookInput = Omit<Book, 'id'>;
