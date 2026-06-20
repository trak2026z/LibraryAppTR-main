import React from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

afterEach(() => {
  jest.restoreAllMocks();
});

test('AC-1: shows a loading state while GET /library is pending', async () => {
  let resolveRequest: (response: Response) => void = () => undefined;

  jest
    .spyOn(global, 'fetch')
    .mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveRequest = resolve;
        })
    );

  render(<App />);

  expect(screen.getByRole('status')).toHaveTextContent('Ładowanie książek...');

  await act(async () => {
    resolveRequest({ json: async () => [] } as Response);
  });
});

test('AC-2: displays every field of each book returned by GET /library', async () => {
  const books = [
    {
      id: 1,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      publicationYear: 2008,
      isbn: '9780132350884',
      available: true,
    },
    {
      id: 2,
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt and David Thomas',
      publicationYear: 1999,
      isbn: '9780201616224',
      available: false,
    },
  ];

  jest.spyOn(global, 'fetch').mockResolvedValue({
    json: async () => books,
  } as Response);

  render(<App />);

  const bookItems = await screen.findAllByRole('listitem');

  expect(bookItems).toHaveLength(2);
  expect(within(bookItems[0]).getByText('Clean Code')).toBeInTheDocument();
  expect(within(bookItems[0]).getByText('Robert C. Martin')).toBeInTheDocument();
  expect(within(bookItems[0]).getByText('2008')).toBeInTheDocument();
  expect(within(bookItems[0]).getByText('9780132350884')).toBeInTheDocument();
  expect(within(bookItems[0]).getByText('Dostępna')).toBeInTheDocument();
  expect(within(bookItems[1]).getByText('The Pragmatic Programmer')).toBeInTheDocument();
  expect(within(bookItems[1]).getByText('Andrew Hunt and David Thomas')).toBeInTheDocument();
  expect(within(bookItems[1]).getByText('1999')).toBeInTheDocument();
  expect(within(bookItems[1]).getByText('9780201616224')).toBeInTheDocument();
  expect(within(bookItems[1]).getByText('Niedostępna')).toBeInTheDocument();
});

test('AC-3: displays an empty state when GET /library returns no books', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    json: async () => [],
  } as Response);

  render(<App />);

  expect(await screen.findByText('Brak książek w bibliotece.')).toBeInTheDocument();
});

test('AC-4: displays an error instead of the list or empty state when GET /library fails', async () => {
  jest.spyOn(global, 'fetch').mockRejectedValue(new Error('Request failed'));

  render(<App />);

  expect(await screen.findByText('Nie udało się pobrać książek.')).toBeInTheDocument();
  expect(screen.queryByText('Brak książek w bibliotece.')).not.toBeInTheDocument();
});

test('AC-5: provides every field required to add a book', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    json: async () => [],
  } as Response);

  render(<App />);

  expect(await screen.findByRole('textbox', { name: 'Tytuł' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Autor' })).toBeInTheDocument();
  expect(screen.getByRole('spinbutton', { name: 'Rok publikacji' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'ISBN' })).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Dostępna' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dodaj książkę' })).toBeInTheDocument();
});

test('AC-6: rejects an incomplete form with required-field errors and no POST request', async () => {
  const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
    json: async () => [],
  } as Response);

  render(<App />);

  userEvent.click(await screen.findByRole('button', { name: 'Dodaj książkę' }));

  expect(await screen.findByText('Tytuł jest wymagany.')).toBeInTheDocument();
  expect(screen.getByText('Autor jest wymagany.')).toBeInTheDocument();
  expect(screen.getByText('Rok publikacji jest wymagany.')).toBeInTheDocument();
  expect(screen.getByText('ISBN jest wymagany.')).toBeInTheDocument();
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
});

test('AC-7: creates a book with typed data, displays the response and clears the form', async () => {
  const createdBook = {
    id: 7,
    title: 'Refactoring',
    author: 'Martin Fowler',
    publicationYear: 1999,
    isbn: '9780201485677',
    available: true,
  };
  const fetchMock = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({ json: async () => [] } as Response)
    .mockResolvedValueOnce({ json: async () => createdBook } as Response);

  render(<App />);

  const titleInput = await screen.findByRole('textbox', { name: 'Tytuł' });
  const authorInput = screen.getByRole('textbox', { name: 'Autor' });
  const publicationYearInput = screen.getByRole('spinbutton', { name: 'Rok publikacji' });
  const isbnInput = screen.getByRole('textbox', { name: 'ISBN' });
  const availableInput = screen.getByRole('checkbox', { name: 'Dostępna' });

  userEvent.type(titleInput, createdBook.title);
  userEvent.type(authorInput, createdBook.author);
  userEvent.type(publicationYearInput, String(createdBook.publicationYear));
  userEvent.type(isbnInput, createdBook.isbn);
  userEvent.click(availableInput);
  userEvent.click(screen.getByRole('button', { name: 'Dodaj książkę' }));

  const createdBookItem = await screen.findByRole('listitem');
  const postCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');

  expect(postCall?.[0]).toBe('/api/library');
  expect(postCall?.[1]).toMatchObject({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  expect(JSON.parse(String(postCall?.[1]?.body))).toEqual({
    title: 'Refactoring',
    author: 'Martin Fowler',
    publicationYear: 1999,
    isbn: '9780201485677',
    available: true,
  });
  expect(within(createdBookItem).getByText('Refactoring')).toBeInTheDocument();
  expect(within(createdBookItem).getByText('Martin Fowler')).toBeInTheDocument();
  expect(within(createdBookItem).getByText('1999')).toBeInTheDocument();
  expect(within(createdBookItem).getByText('9780201485677')).toBeInTheDocument();
  expect(within(createdBookItem).getByText('Dostępna')).toBeInTheDocument();
  expect(titleInput).toHaveValue('');
  expect(authorInput).toHaveValue('');
  expect(publicationYearInput).toHaveValue(null);
  expect(isbnInput).toHaveValue('');
  expect(availableInput).not.toBeChecked();
});

test('AC-8: loads the selected book details into the form for editing', async () => {
  const listedBook = {
    id: 8,
    title: 'Domain-Driven Design',
    author: 'Eric Evans',
    publicationYear: 2003,
    isbn: '9780321125217',
    available: true,
  };
  const bookDetails = {
    id: 8,
    title: 'Domain-Driven Design: Tackling Complexity',
    author: 'Eric J. Evans',
    publicationYear: 2004,
    isbn: '9780321125217-detail',
    available: false,
  };
  const fetchMock = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({ json: async () => [listedBook] } as Response)
    .mockResolvedValueOnce({ json: async () => bookDetails } as Response);

  render(<App />);

  const listedBookItem = await screen.findByRole('listitem');
  userEvent.click(within(listedBookItem).getByRole('button', { name: 'Edytuj' }));

  expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/library/8');
  expect(
    await screen.findByDisplayValue('Domain-Driven Design: Tackling Complexity')
  ).toHaveAccessibleName('Tytuł');
  expect(screen.getByRole('textbox', { name: 'Autor' })).toHaveValue('Eric J. Evans');
  expect(screen.getByRole('spinbutton', { name: 'Rok publikacji' })).toHaveValue(2004);
  expect(screen.getByRole('textbox', { name: 'ISBN' })).toHaveValue(
    '9780321125217-detail'
  );
  expect(screen.getByRole('checkbox', { name: 'Dostępna' })).not.toBeChecked();
});

test('AC-9: updates the selected book with typed data and closes editing', async () => {
  const listedBooks = [
    {
      id: 9,
      title: 'Refactoring',
      author: 'Martin Fowler',
      publicationYear: 1999,
      isbn: '9780201485677',
      available: true,
    },
    {
      id: 10,
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      publicationYear: 1999,
      isbn: '9780201616224',
      available: true,
    },
  ];
  const bookDetails = { ...listedBooks[0] };
  const updatedBook = {
    id: 9,
    title: 'Refactoring (2nd Edition)',
    author: 'Martin Fowler and Kent Beck',
    publicationYear: 2019,
    isbn: '9780134757599-server',
    available: false,
  };
  const fetchMock = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({ json: async () => listedBooks } as Response)
    .mockResolvedValueOnce({ json: async () => bookDetails } as Response)
    .mockResolvedValueOnce({ json: async () => updatedBook } as Response);

  render(<App />);

  const bookItems = await screen.findAllByRole('listitem');
  userEvent.click(within(bookItems[0]).getByRole('button', { name: 'Edytuj' }));

  expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/library/9');
  const titleInput = await screen.findByDisplayValue('Refactoring');
  const authorInput = screen.getByRole('textbox', { name: 'Autor' });
  const publicationYearInput = screen.getByRole('spinbutton', { name: 'Rok publikacji' });
  const isbnInput = screen.getByRole('textbox', { name: 'ISBN' });
  const availableInput = screen.getByRole('checkbox', { name: 'Dostępna' });

  userEvent.clear(titleInput);
  userEvent.type(titleInput, 'Refactoring, Second Edition');
  userEvent.clear(authorInput);
  userEvent.type(authorInput, 'Martin Fowler');
  userEvent.clear(publicationYearInput);
  userEvent.type(publicationYearInput, '2018');
  userEvent.clear(isbnInput);
  userEvent.type(isbnInput, '9780134757599');
  userEvent.click(availableInput);
  userEvent.click(screen.getByRole('button', { name: 'Zapisz zmiany' }));

  const putCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT');

  expect(putCall?.[0]).toBe('/api/library/9');
  expect(putCall?.[1]).toMatchObject({
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  });
  expect(JSON.parse(String(putCall?.[1]?.body))).toEqual({
    title: 'Refactoring, Second Edition',
    author: 'Martin Fowler',
    publicationYear: 2018,
    isbn: '9780134757599',
    available: false,
  });
  expect(
    await screen.findByRole('heading', { name: 'Refactoring (2nd Edition)' })
  ).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Refactoring' })).not.toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'The Pragmatic Programmer' })
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dodaj książkę' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Zapisz zmiany' })).not.toBeInTheDocument();
});

test('AC-10: preserves the create form and shows an error when POST fails', async () => {
  jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({ json: async () => [] } as Response)
    .mockRejectedValueOnce(new Error('POST failed'));

  render(<App />);

  const titleInput = await screen.findByRole('textbox', { name: 'Tytuł' });
  const authorInput = screen.getByRole('textbox', { name: 'Autor' });
  const publicationYearInput = screen.getByRole('spinbutton', { name: 'Rok publikacji' });
  const isbnInput = screen.getByRole('textbox', { name: 'ISBN' });
  const availableInput = screen.getByRole('checkbox', { name: 'Dostępna' });

  userEvent.type(titleInput, 'Working Effectively with Legacy Code');
  userEvent.type(authorInput, 'Michael Feathers');
  userEvent.type(publicationYearInput, '2004');
  userEvent.type(isbnInput, '9780131177055');
  userEvent.click(availableInput);
  userEvent.click(screen.getByRole('button', { name: 'Dodaj książkę' }));

  expect(await screen.findByText('Nie udało się dodać książki.')).toBeInTheDocument();
  expect(titleInput).toHaveValue('Working Effectively with Legacy Code');
  expect(authorInput).toHaveValue('Michael Feathers');
  expect(publicationYearInput).toHaveValue(2004);
  expect(isbnInput).toHaveValue('9780131177055');
  expect(availableInput).toBeChecked();
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
});

test('AC-11: preserves editing and its form data when PUT fails', async () => {
  const listedBook = {
    id: 11,
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    publicationYear: 2017,
    isbn: '9780134494166',
    available: true,
  };
  const fetchMock = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({ json: async () => [listedBook] } as Response)
    .mockResolvedValueOnce({ json: async () => listedBook } as Response)
    .mockRejectedValueOnce(new Error('PUT failed'));

  render(<App />);

  const listedBookItem = await screen.findByRole('listitem');
  userEvent.click(within(listedBookItem).getByRole('button', { name: 'Edytuj' }));

  const titleInput = await screen.findByDisplayValue('Clean Architecture');
  const authorInput = screen.getByRole('textbox', { name: 'Autor' });
  const publicationYearInput = screen.getByRole('spinbutton', { name: 'Rok publikacji' });
  const isbnInput = screen.getByRole('textbox', { name: 'ISBN' });
  const availableInput = screen.getByRole('checkbox', { name: 'Dostępna' });

  userEvent.clear(titleInput);
  userEvent.type(titleInput, 'Clean Architecture Revised');
  userEvent.clear(authorInput);
  userEvent.type(authorInput, 'Robert Martin');
  userEvent.clear(publicationYearInput);
  userEvent.type(publicationYearInput, '2025');
  userEvent.clear(isbnInput);
  userEvent.type(isbnInput, '9780000000011');
  userEvent.click(availableInput);
  userEvent.click(screen.getByRole('button', { name: 'Zapisz zmiany' }));

  expect(await screen.findByText('Nie udało się zaktualizować książki.')).toBeInTheDocument();
  expect(fetchMock.mock.calls.some(([url, init]) =>
    url === '/api/library/11' && init?.method === 'PUT'
  )).toBe(true);
  expect(titleInput).toHaveValue('Clean Architecture Revised');
  expect(authorInput).toHaveValue('Robert Martin');
  expect(publicationYearInput).toHaveValue(2025);
  expect(isbnInput).toHaveValue('9780000000011');
  expect(availableInput).not.toBeChecked();
  expect(screen.getByRole('button', { name: 'Zapisz zmiany' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Dodaj książkę' })).not.toBeInTheDocument();
  expect(within(listedBookItem).getByText('Clean Architecture')).toBeInTheDocument();
  expect(within(listedBookItem).getByText('Robert C. Martin')).toBeInTheDocument();
  expect(within(listedBookItem).getByText('2017')).toBeInTheDocument();
  expect(within(listedBookItem).getByText('9780134494166')).toBeInTheDocument();
  expect(within(listedBookItem).getByText('Dostępna')).toBeInTheDocument();
});
