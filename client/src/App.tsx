import React, { useEffect, useState } from 'react';
import { createBook, getBook, getBooks, updateBook } from './api/libraryApi';
import BookForm from './components/BookForm';
import { Book, CreateBookInput } from './types/book';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    let isActive = true;

    getBooks().then(
      (loadedBooks) => {
        if (isActive) {
          setBooks(loadedBooks);
          setIsLoading(false);
        }
      },
      () => {
        if (isActive) {
          setHasLoadError(true);
          setIsLoading(false);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, []);

  const handleCreateBook = async (book: CreateBookInput) => {
    const createdBook = await createBook(book);

    setBooks((currentBooks) => [...currentBooks, createdBook]);
  };

  const handleEditBook = async (id: number) => {
    const book = await getBook(id);

    setSelectedBook(book);
  };

  const handleUpdateBook = async (book: CreateBookInput) => {
    if (!selectedBook) {
      return;
    }

    const selectedBookId = selectedBook.id;
    const updatedBook = await updateBook(selectedBookId, book);

    setBooks((currentBooks) =>
      currentBooks.map((currentBook) =>
        currentBook.id === selectedBookId ? updatedBook : currentBook
      )
    );
    setSelectedBook(null);
  };

  if (isLoading) {
    return (
      <main className="App">
        <p role="status">Ładowanie książek...</p>
      </main>
    );
  }

  if (hasLoadError) {
    return (
      <main className="App">
        <p role="alert">Nie udało się pobrać książek.</p>
      </main>
    );
  }

  return (
    <main className="App">
      <BookForm
        initialValues={selectedBook ?? undefined}
        isEditing={selectedBook !== null}
        key={selectedBook ? `edit-${selectedBook.id}` : 'create'}
        onCreate={handleCreateBook}
        onUpdate={handleUpdateBook}
      />
      {books.length === 0 ? (
        <p>Brak książek w bibliotece.</p>
      ) : (
        <ul aria-label="Lista książek">
          {books.map((book) => (
            <li key={book.id}>
              <article>
                <h2>{book.title}</h2>
                <dl>
                  <div>
                    <dt>Autor</dt>
                    <dd>{book.author}</dd>
                  </div>
                  <div>
                    <dt>Rok publikacji</dt>
                    <dd>{book.publicationYear}</dd>
                  </div>
                  <div>
                    <dt>ISBN</dt>
                    <dd>{book.isbn}</dd>
                  </div>
                  <div>
                    <dt>Dostępność</dt>
                    <dd>{book.available ? 'Dostępna' : 'Niedostępna'}</dd>
                  </div>
                </dl>
                <button type="button" onClick={() => handleEditBook(book.id)}>
                  Edytuj
                </button>
              </article>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
