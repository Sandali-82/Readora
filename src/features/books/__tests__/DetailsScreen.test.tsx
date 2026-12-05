import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { useGetBookDetailsQuery } from '@/features/books/api/booksApi';
import DetailsScreen from '@/features/books/screens/DetailsScreen';
import type { BookDetails } from '@/features/books/types';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import type { HomeStackScreenProps } from '@/navigation/types';

jest.mock('@/features/books/api/booksApi', () => ({
  useGetBookDetailsQuery: jest.fn(),
}));

const mockedDetails = jest.mocked(useGetBookDetailsQuery);
const refetch = jest.fn();
type DetailsResult = ReturnType<typeof useGetBookDetailsQuery>;

const details: BookDetails = {
  id: 'OL1W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverUrl: null,
  firstPublishYear: 1937,
  description: 'A hobbit goes on an adventure.',
  subjects: ['Fantasy', 'Adventure'],
  rating: { average: 4.2, count: 120 },
};

function mockDetails(result: {
  data?: BookDetails;
  isLoading?: boolean;
  isError?: boolean;
}) {
  mockedDetails.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch,
    ...result,
  } as unknown as DetailsResult);
}

async function renderDetails() {
  const store = configureStore({ reducer: { favourites: favouritesReducer } });
  const goBack = jest.fn();
  const navigation = {
    goBack,
  } as unknown as HomeStackScreenProps<'Details'>['navigation'];
  const route = {
    key: 'Details-1',
    name: 'Details',
    params: { workId: 'OL1W' },
  } as HomeStackScreenProps<'Details'>['route'];

  await render(
    <Provider store={store}>
      <DetailsScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { store, goBack };
}

beforeEach(() => {
  mockedDetails.mockReset();
  refetch.mockReset();
  mockDetails({ data: details });
});

describe('DetailsScreen', () => {
  it('loads the book with the id from the route', async () => {
    await renderDetails();

    expect(mockedDetails).toHaveBeenCalledWith('OL1W');
  });

  it('shows the details of the book', async () => {
    await renderDetails();

    expect(screen.getByText('The Hobbit')).toBeOnTheScreen();
    expect(screen.getByText('J.R.R. Tolkien')).toBeOnTheScreen();
    expect(screen.getByText(/4\.2 \(120 ratings\)/)).toBeOnTheScreen();
    expect(screen.getByText('Fantasy')).toBeOnTheScreen();
    expect(screen.getByText('Adventure')).toBeOnTheScreen();
    expect(
      screen.getByText('A hobbit goes on an adventure.'),
    ).toBeOnTheScreen();
    expect(screen.getByText(/First published: 1937/)).toBeOnTheScreen();
  });

  it('hides the rating when the book has none', async () => {
    mockDetails({ data: { ...details, rating: null } });
    await renderDetails();

    expect(screen.queryByText(/ratings\)/)).toBeNull();
  });

  it('shows a message when there is no description', async () => {
    mockDetails({ data: { ...details, description: null } });
    await renderDetails();

    expect(
      screen.getByText('No description available for this book.'),
    ).toBeOnTheScreen();
  });

  it('shows "Unknown author" when the book has no author', async () => {
    mockDetails({ data: { ...details, authors: [] } });
    await renderDetails();

    expect(screen.getByText('Unknown author')).toBeOnTheScreen();
  });

  it('hides the book details section when the year is not known', async () => {
    mockDetails({ data: { ...details, firstPublishYear: null } });
    await renderDetails();

    expect(screen.queryByText('Book details')).toBeNull();
  });

  it('lets the user expand and collapse a long description', async () => {
    mockDetails({
      data: {
        ...details,
        description: 'A very long story about a hobbit. '.repeat(10),
      },
    });
    await renderDetails();

    await fireEvent.press(screen.getByText('Read more'));
    expect(screen.getByText('Read less')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Read less'));
    expect(screen.getByText('Read more')).toBeOnTheScreen();
  });

  it('has no "Read more" button for a short description', async () => {
    await renderDetails();

    expect(screen.queryByText('Read more')).toBeNull();
  });

  it('shows neither the book nor an error while it loads', async () => {
    mockDetails({ isLoading: true });
    await renderDetails();

    expect(screen.queryByText('The Hobbit')).toBeNull();
    expect(screen.queryByText('Something went wrong')).toBeNull();
    expect(screen.queryByLabelText('Add to favourites')).toBeNull();
  });

  it('shows an error with a retry button, and the user can still go back', async () => {
    mockDetails({ isError: true });
    const { goBack } = await renderDetails();

    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();
    expect(screen.getByText(/We could not load this book/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Try again'));
    expect(refetch).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByLabelText('Go back'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('adds and removes the book from the favourites with the heart', async () => {
    const { store } = await renderDetails();

    await fireEvent.press(screen.getByLabelText('Add to favourites'));
    expect(store.getState().favourites.items.map(book => book.id)).toEqual([
      'OL1W',
    ]);
    expect(screen.getByLabelText('Remove from favourites')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Remove from favourites'));
    expect(store.getState().favourites.items).toEqual([]);
  });

  it('saves only a small snapshot of the book as a favourite', async () => {
    const { store } = await renderDetails();

    await fireEvent.press(screen.getByLabelText('Add to favourites'));

    expect(store.getState().favourites.items[0]).toEqual({
      id: 'OL1W',
      title: 'The Hobbit',
      authors: ['J.R.R. Tolkien'],
      coverUrl: null,
      firstPublishYear: 1937,
    });
  });
});