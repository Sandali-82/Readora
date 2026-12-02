import { configureStore } from '@reduxjs/toolkit';
import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { useSearchBooksQuery } from '@/features/books/api/booksApi';
import SearchScreen from '@/features/books/screens/SearchScreen';
import type { Book } from '@/features/books/types';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import type { HomeStackScreenProps } from '@/navigation/types';

jest.mock('@/features/books/api/booksApi', () => ({
  useSearchBooksQuery: jest.fn(),
}));

jest.useFakeTimers();

const mockedSearch = jest.mocked(useSearchBooksQuery);
const refetch = jest.fn();
type SearchResult = ReturnType<typeof useSearchBooksQuery>;
type SentRequest = { text: string; subject?: string | null };

const hobbit: Book = {
  id: 'OL1W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverUrl: null,
  firstPublishYear: 1937,
};

function mockSearchResult(result: {
  data?: { books: Book[]; total: number };
  // The results of an earlier search, which the real hook keeps in `data` while a new search loads.
  staleData?: { books: Book[]; total: number };
  isFetching?: boolean;
  isError?: boolean;
}) {
  const { data, staleData, ...rest } = result;
  mockedSearch.mockReturnValue({
    data: data ?? staleData,
    currentData: data,
    isFetching: false,
    isError: false,
    refetch,
    ...rest,
  } as unknown as SearchResult);
}

async function renderSearch(params?: { subject?: string }) {
  const store = configureStore({ reducer: { favourites: favouritesReducer } });
  const navigate = jest.fn();
  const navigation = {
    navigate,
    goBack: jest.fn(),
  } as unknown as HomeStackScreenProps<'Search'>['navigation'];
  const route = {
    key: 'Search-1',
    name: 'Search',
    params,
  } as HomeStackScreenProps<'Search'>['route'];

  await render(
    <Provider store={store}>
      <SearchScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { navigate };
}

async function typeText(text: string) {
  await fireEvent.changeText(screen.getByLabelText('Search books'), text);
}

async function passTime(ms: number) {
  await act(() => {
    jest.advanceTimersByTime(ms);
  });
}

// The requests that were really sent (the hook is skipped when there is nothing to search for).
function sentRequests(): SentRequest[] {
  return mockedSearch.mock.calls
    .filter(([, options]) => options?.skip === false)
    .map(([args]) => args as SentRequest);
}

beforeEach(() => {
  mockedSearch.mockReset();
  refetch.mockReset();
  mockSearchResult({});
});

describe('SearchScreen', () => {
  it('shows a hint and sends no request when there is no text and no chip', async () => {
    await renderSearch();

    expect(screen.getByText('Find your next book')).toBeOnTheScreen();
    expect(sentRequests()).toHaveLength(0);
  });

  it('sends no request while the user types, and one request after the pause', async () => {
    await renderSearch();

    await typeText('d');
    await typeText('dr');
    await typeText('dra');
    await passTime(399);
    expect(sentRequests()).toHaveLength(0);

    await passTime(1);
    const texts = sentRequests().map(request => request.text);
    expect(texts.length).toBeGreaterThan(0);
    expect(new Set(texts)).toEqual(new Set(['dra']));
  });

  it('searches with the chosen category', async () => {
    await renderSearch();

    await fireEvent.press(screen.getByText('Fantasy'));

    expect(mockedSearch).toHaveBeenLastCalledWith(
      { text: '', subject: 'fantasy' },
      { skip: false },
    );
  });

  it('combines the typed text with the chosen category', async () => {
    await renderSearch();

    await typeText('dragon');
    await fireEvent.press(screen.getByText('Fantasy'));
    await passTime(400);

    expect(mockedSearch).toHaveBeenLastCalledWith(
      { text: 'dragon', subject: 'fantasy' },
      { skip: false },
    );
  });

  it('starts with the category that was chosen on the home screen', async () => {
    await renderSearch({ subject: 'romance' });

    expect(mockedSearch).toHaveBeenLastCalledWith(
      { text: '', subject: 'romance' },
      { skip: false },
    );
  });

  it('shows the results with their count', async () => {
    mockSearchResult({ data: { books: [hobbit], total: 1 } });
    await renderSearch();

    await fireEvent.press(screen.getByText('Fantasy'));

    expect(screen.getByText('Search results (1)')).toBeOnTheScreen();
    expect(screen.getByText('The Hobbit')).toBeOnTheScreen();
  });

  it('shows the empty state when nothing matches and goes back home', async () => {
    mockSearchResult({ data: { books: [], total: 0 } });
    const { navigate } = await renderSearch();

    await fireEvent.press(screen.getByText('Mystery'));

    expect(screen.getByText('No books found!')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Go back home'));
    expect(navigate).toHaveBeenCalledWith('Home');
  });

  it('clears the text and the chip from the empty state', async () => {
    mockSearchResult({ data: { books: [], total: 0 } });
    await renderSearch();

    await fireEvent.press(screen.getByText('Mystery'));
    await fireEvent.press(screen.getByText('Clear filters'));

    expect(screen.getByText('Find your next book')).toBeOnTheScreen();
  });

  it('shows an error with a retry button when the request fails', async () => {
    mockSearchResult({ isError: true });
    await renderSearch();

    await fireEvent.press(screen.getByText('Mystery'));
    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

    it('does not show the results of the previous search while a new search loads', async () => {
    mockSearchResult({
      staleData: { books: [hobbit], total: 1 },
      isFetching: true,
    });
    await renderSearch();

    await fireEvent.press(screen.getByText('Mystery'));

    expect(screen.queryByText('The Hobbit')).toBeNull();
    expect(screen.queryByText('No books found!')).toBeNull();
  });
});