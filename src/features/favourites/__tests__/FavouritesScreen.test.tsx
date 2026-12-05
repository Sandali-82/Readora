import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import type { Book } from '@/features/books/types';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import FavouritesScreen from '@/features/favourites/screens/FavouritesScreen';
import type { MainTabScreenProps } from '@/navigation/types';

function makeBook(id: string, title: string): Book {
  return {
    id,
    title,
    authors: ['Author'],
    coverUrl: null,
    firstPublishYear: 2000,
  };
}

async function renderFavourites(items: Book[]) {
  const store = configureStore({
    reducer: { favourites: favouritesReducer },
    preloadedState: { favourites: { items } },
  });
  const navigate = jest.fn();
  const navigation = {
    navigate,
  } as unknown as MainTabScreenProps<'FavouritesTab'>['navigation'];
  const route = {
    key: 'FavouritesTab-1',
    name: 'FavouritesTab',
  } as MainTabScreenProps<'FavouritesTab'>['route'];

  await render(
    <Provider store={store}>
      <FavouritesScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { store, navigate };
}

const hobbit = makeBook('OL1W', 'The Hobbit');
const dune = makeBook('OL2W', 'Dune');

describe('FavouritesScreen', () => {
  it('shows an empty state with a button to browse books', async () => {
    const { navigate } = await renderFavourites([]);

    expect(screen.getByText('No favourites yet')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Browse books'));
    expect(navigate).toHaveBeenCalledWith('HomeTab', { screen: 'Home' });
  });

  it('shows the saved books under the title', async () => {
    await renderFavourites([hobbit, dune]);

    expect(screen.getByText('My Favourites')).toBeOnTheScreen();
    expect(screen.getByText('The Hobbit')).toBeOnTheScreen();
    expect(screen.getByText('Dune')).toBeOnTheScreen();
    expect(screen.queryByText('No favourites yet')).toBeNull();
  });

  it('opens the details of a favourite through the Home tab', async () => {
    const { navigate } = await renderFavourites([hobbit]);

    await fireEvent.press(screen.getByLabelText('The Hobbit by Author'));

    expect(navigate).toHaveBeenCalledWith('HomeTab', {
      screen: 'Details',
      params: { workId: 'OL1W' },
    });
  });

  it('removes a book from the list when its heart is pressed', async () => {
    const { store } = await renderFavourites([hobbit, dune]);

    await fireEvent.press(screen.getAllByLabelText('Remove from favourites')[0]);

    expect(store.getState().favourites.items.map(book => book.id)).toEqual([
      'OL2W',
    ]);
    expect(screen.queryByText('The Hobbit')).toBeNull();
    expect(screen.getByText('Dune')).toBeOnTheScreen();
  });

  it('shows the empty state again after the last favourite is removed', async () => {
    await renderFavourites([hobbit]);

    await fireEvent.press(screen.getByLabelText('Remove from favourites'));

    expect(screen.getByText('No favourites yet')).toBeOnTheScreen();
  });
});