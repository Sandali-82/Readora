import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import BookCard from '@/features/books/components/BookCard';
import type { Book } from '@/features/books/types';
import favouritesReducer from '@/features/favourites/favouritesSlice';

const hobbit: Book = {
  id: 'OL1W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverUrl: null,
  firstPublishYear: 1937,
};

async function renderCard(book: Book = hobbit) {
  const store = configureStore({ reducer: { favourites: favouritesReducer } });
  const onPress = jest.fn();
  await render(
    <Provider store={store}>
      <BookCard book={book} onPress={onPress} />
    </Provider>,
  );
  return { store, onPress };
}

describe('BookCard', () => {
  it('shows the title and the first author', async () => {
    await renderCard();

    expect(screen.getByText('The Hobbit')).toBeOnTheScreen();
    expect(screen.getByText('J.R.R. Tolkien')).toBeOnTheScreen();
  });

  it('shows "Unknown author" when the book has no author', async () => {
    await renderCard({ ...hobbit, authors: [] });

    expect(screen.getByText('Unknown author')).toBeOnTheScreen();
  });

  it('opens the book when the card is pressed', async () => {
    const { onPress } = await renderCard();

    await fireEvent.press(screen.getByLabelText('The Hobbit by J.R.R. Tolkien'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('adds the book to the favourites with the heart, without opening it', async () => {
    const { store, onPress } = await renderCard();

    await fireEvent.press(screen.getByLabelText('Add to favourites'));

    expect(store.getState().favourites.items.map(book => book.id)).toEqual([
      'OL1W',
    ]);
    expect(screen.getByLabelText('Remove from favourites')).toBeOnTheScreen();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('removes the book from the favourites when the heart is pressed again', async () => {
    const { store } = await renderCard();

    await fireEvent.press(screen.getByLabelText('Add to favourites'));
    await fireEvent.press(screen.getByLabelText('Remove from favourites'));

    expect(store.getState().favourites.items).toEqual([]);
    expect(screen.getByLabelText('Add to favourites')).toBeOnTheScreen();
  });
});