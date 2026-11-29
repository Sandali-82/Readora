import reducer, { favouriteToggled } from '@/features/favourites/favouritesSlice';
import type { FavouritesState } from '@/features/favourites/favouritesSlice';
import {
  selectFavourites,
  selectIsFavourite,
} from '@/features/favourites/selectors';
import type { Book } from '@/features/books/types';

function makeBook(id: string): Book {
  return {
    id,
    title: `Book ${id}`,
    authors: ['Author'],
    coverUrl: null,
    firstPublishYear: 2000,
  };
}

const emptyState: FavouritesState = { items: [] };

describe('favouritesSlice', () => {
  it('starts with no favourites', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(emptyState);
  });

  it('adds a book that is not a favourite yet', () => {
    const state = reducer(emptyState, favouriteToggled(makeBook('OL1W')));

    expect(state.items).toEqual([makeBook('OL1W')]);
  });

  it('removes a book that is already a favourite', () => {
    const added = reducer(emptyState, favouriteToggled(makeBook('OL1W')));
    const removed = reducer(added, favouriteToggled(makeBook('OL1W')));

    expect(removed.items).toEqual([]);
  });

  it('puts the newest favourite first and never adds a duplicate', () => {
    let state = reducer(emptyState, favouriteToggled(makeBook('OL1W')));
    state = reducer(state, favouriteToggled(makeBook('OL2W')));

    expect(state.items.map(book => book.id)).toEqual(['OL2W', 'OL1W']);

    state = reducer(state, favouriteToggled(makeBook('OL2W')));
    state = reducer(state, favouriteToggled(makeBook('OL2W')));

    expect(state.items.map(book => book.id)).toEqual(['OL2W', 'OL1W']);
  });

  it('keeps the other favourites when one is removed', () => {
    let state = reducer(emptyState, favouriteToggled(makeBook('OL1W')));
    state = reducer(state, favouriteToggled(makeBook('OL2W')));
    state = reducer(state, favouriteToggled(makeBook('OL1W')));

    expect(state.items.map(book => book.id)).toEqual(['OL2W']);
  });
});

describe('favourites selectors', () => {
  const state = { favourites: { items: [makeBook('OL1W')] } };

  it('selects the list of favourites', () => {
    expect(selectFavourites(state)).toHaveLength(1);
  });

  it('tells whether a book is a favourite', () => {
    expect(selectIsFavourite(state, 'OL1W')).toBe(true);
    expect(selectIsFavourite(state, 'OL9W')).toBe(false);
    expect(selectIsFavourite(state, undefined)).toBe(false);
  });
});