import React, { FormEvent, useState } from 'react';
import { CreateBookInput } from '../types/book';

type RequiredField = 'title' | 'author' | 'publicationYear' | 'isbn';
type ValidationErrors = Partial<Record<RequiredField, string>>;

interface BookFormProps {
  initialValues?: CreateBookInput;
  isEditing?: boolean;
  onCreate: (book: CreateBookInput) => Promise<void>;
  onUpdate?: (book: CreateBookInput) => Promise<void>;
}

function BookForm({ initialValues, isEditing = false, onCreate, onUpdate }: BookFormProps) {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasCreateError, setHasCreateError] = useState(false);
  const [hasUpdateError, setHasUpdateError] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const nextErrors: ValidationErrors = {};

    if (!String(formData.get('title') ?? '').trim()) {
      nextErrors.title = 'Tytuł jest wymagany.';
    }
    if (!String(formData.get('author') ?? '').trim()) {
      nextErrors.author = 'Autor jest wymagany.';
    }
    if (!String(formData.get('publicationYear') ?? '').trim()) {
      nextErrors.publicationYear = 'Rok publikacji jest wymagany.';
    }
    if (!String(formData.get('isbn') ?? '').trim()) {
      nextErrors.isbn = 'ISBN jest wymagany.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const book = {
      title: String(formData.get('title')).trim(),
      author: String(formData.get('author')).trim(),
      publicationYear: Number(formData.get('publicationYear')),
      isbn: String(formData.get('isbn')).trim(),
      available: formData.get('available') === 'on',
    };

    if (isEditing && onUpdate) {
      try {
        await onUpdate(book);
        setHasUpdateError(false);
        form.reset();
      } catch {
        setHasUpdateError(true);
      }
      return;
    }

    try {
      await onCreate(book);
      setHasCreateError(false);
      form.reset();
    } catch {
      setHasCreateError(true);
    }
  };

  return (
    <form aria-label="Dodawanie książki" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title">Tytuł</label>
        <input
          aria-describedby={errors.title ? 'title-error' : undefined}
          aria-invalid={Boolean(errors.title)}
          id="title"
          name="title"
          type="text"
          defaultValue={initialValues?.title ?? ''}
        />
        {errors.title ? <p id="title-error">{errors.title}</p> : null}
      </div>
      <div>
        <label htmlFor="author">Autor</label>
        <input
          aria-describedby={errors.author ? 'author-error' : undefined}
          aria-invalid={Boolean(errors.author)}
          id="author"
          name="author"
          type="text"
          defaultValue={initialValues?.author ?? ''}
        />
        {errors.author ? <p id="author-error">{errors.author}</p> : null}
      </div>
      <div>
        <label htmlFor="publicationYear">Rok publikacji</label>
        <input
          aria-describedby={errors.publicationYear ? 'publicationYear-error' : undefined}
          aria-invalid={Boolean(errors.publicationYear)}
          id="publicationYear"
          name="publicationYear"
          type="number"
          defaultValue={initialValues?.publicationYear ?? ''}
        />
        {errors.publicationYear ? (
          <p id="publicationYear-error">{errors.publicationYear}</p>
        ) : null}
      </div>
      <div>
        <label htmlFor="isbn">ISBN</label>
        <input
          aria-describedby={errors.isbn ? 'isbn-error' : undefined}
          aria-invalid={Boolean(errors.isbn)}
          id="isbn"
          name="isbn"
          type="text"
          defaultValue={initialValues?.isbn ?? ''}
        />
        {errors.isbn ? <p id="isbn-error">{errors.isbn}</p> : null}
      </div>
      <div>
        <input
          defaultChecked={initialValues?.available ?? false}
          id="available"
          name="available"
          type="checkbox"
        />
        <label htmlFor="available">Dostępna</label>
      </div>
      <button disabled={isEditing && !onUpdate} type="submit">
        {isEditing ? 'Zapisz zmiany' : 'Dodaj książkę'}
      </button>
      {hasCreateError ? <p role="alert">Nie udało się dodać książki.</p> : null}
      {hasUpdateError ? (
        <p role="alert">Nie udało się zaktualizować książki.</p>
      ) : null}
    </form>
  );
}

export default BookForm;
