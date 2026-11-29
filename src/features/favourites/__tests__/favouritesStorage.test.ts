import type { Book } from '@/features/books/types';
import {
  loadFavourites,
  saveFavourites,
} from '@/features/favourites/favouritesStorage';
import { storage } from '@/shared/storage/mmkv';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

const book: Book = {
  id: 'OL1W',
  title: 'Book one',
  authors: ['Author'],
  coverUrl: 'https://covers.openlibrary.org/b/id/1-M.jpg',
  firstPublishYear: 1999,
};

beforeEach(() => {
  storage.remove(STORAGE_KEYS.favourites);
});

describe('favourites storage', () => {
  it('returns an empty list when nothing is saved', () => {
    expect(loadFavourites()).toEqual([]);
  });

  it('loads what was saved, which is what keeps favourites after a restart', () => {
    saveFavourites([book]);

    expect(loadFavourites()).toEqual([book]);
  });

  it('returns an empty list when the saved text is not valid JSON', () => {
    storage.set(STORAGE_KEYS.favourites, 'not json');

    expect(loadFavourites()).toEqual([]);
  });

  it('ignores saved entries that are not books', () => {
    storage.set(
      STORAGE_KEYS.favourites,
      JSON.stringify([book, { id: 5 }, null, 'text']),
    );

    expect(loadFavourites()).toEqual([book]);
  });
});