import { configureStore } from '@reduxjs/toolkit';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';
import authReducer from '@/features/auth/authSlice';
import { useGetBooksBySubjectQuery } from '@/features/books/api/booksApi';
import HomeScreen from '@/features/books/screens/HomeScreen';
import type { Book } from '@/features/books/types';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import type { HomeStackScreenProps } from '@/navigation/types';

jest.mock('@/features/books/api/booksApi', () => ({
  useGetBooksBySubjectQuery: jest.fn(),
}));

const mockedBooks = jest.mocked(useGetBooksBySubjectQuery);
const refetch = jest.fn();
type BooksResult = ReturnType<typeof useGetBooksBySubjectQuery>;

const hobbit: Book = {
  id: 'OL1W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverUrl: null,
  firstPublishYear: 1937,
};

function mockBooks(result: {
  data?: Book[];
  isLoading?: boolean;
  isError?: boolean;
}) {
  mockedBooks.mockReturnValue({
    data: undefined,
    isLoading: false,
    isFetching: false,
    isError: false,
    refetch,
    ...result,
  } as unknown as BooksResult);
}

async function renderHome() {
  const store = configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer },
    preloadedState: {
      auth: { isAuthenticated: true, isRestoring: false, userName: 'Emily' },
    },
  });
  const navigate = jest.fn();
  const navigation = {
    navigate,
  } as unknown as HomeStackScreenProps<'Home'>['navigation'];
  const route = {
    key: 'Home-1',
    name: 'Home',
  } as HomeStackScreenProps<'Home'>['route'];

  await render(
    <Provider store={store}>
      <HomeScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { store, navigate };
}

beforeEach(() => {
  mockedBooks.mockReset();
  refetch.mockReset();
  mockBooks({ data: [hobbit] });
});

describe('HomeScreen', () => {
  it('greets the user by name', async () => {
    await renderHome();

    expect(screen.getByText(/Hello, Emily!/)).toBeOnTheScreen();
  });

  it('shows the popular books', async () => {
    await renderHome();

    expect(screen.getByText('The Hobbit')).toBeOnTheScreen();
  });

  it('shows neither an error nor the empty message while the books load', async () => {
    mockBooks({ isLoading: true });
    await renderHome();

    expect(screen.queryByText('Something went wrong')).toBeNull();
    expect(screen.queryByText('No books to show yet')).toBeNull();
    expect(screen.queryByText('The Hobbit')).toBeNull();
  });

  it('shows an error with a retry button when the books fail to load', async () => {
    mockBooks({ isError: true });
    await renderHome();

    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('shows a message when there are no books', async () => {
    mockBooks({ data: [] });
    await renderHome();

    expect(screen.getByText('No books to show yet')).toBeOnTheScreen();
  });

  it('opens the details of a book with only its id', async () => {
    const { navigate } = await renderHome();

    await fireEvent.press(screen.getByLabelText('The Hobbit by J.R.R. Tolkien'));

    expect(navigate).toHaveBeenCalledWith('Details', { workId: 'OL1W' });
  });

  it('opens the search from the search bar and from the banner', async () => {
    const { navigate } = await renderHome();

    await fireEvent.press(screen.getByLabelText('Search books'));
    await fireEvent.press(screen.getByLabelText('Explore books'));

    expect(navigate).toHaveBeenNthCalledWith(1, 'Search');
    expect(navigate).toHaveBeenNthCalledWith(2, 'Search');
  });

  it('opens the search with the subject of a category card', async () => {
    const { navigate } = await renderHome();

    await fireEvent.press(screen.getByLabelText('Browse Fantasy books'));

    expect(navigate).toHaveBeenCalledWith('Search', { subject: 'fantasy' });
  });

  it('opens the search with the popular subject from "See all"', async () => {
    const { navigate } = await renderHome();

    await fireEvent.press(screen.getByLabelText('See all popular books'));

    expect(navigate).toHaveBeenCalledWith('Search', { subject: 'fiction' });
  });

  it('logs the user out with the logout button', async () => {
    const { store } = await renderHome();

    await fireEvent.press(screen.getByLabelText('Log out'));

    await waitFor(() =>
      expect(store.getState().auth.isAuthenticated).toBe(false),
    );
  });
});