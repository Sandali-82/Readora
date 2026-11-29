import type { FavouritesState } from '@/features/favourites/favouritesSlice';

type StateWithFavourites = { favourites: FavouritesState };

export const selectFavourites = (state: StateWithFavourites) =>
  state.favourites.items;

export const selectIsFavourite = (
  state: StateWithFavourites,
  bookId: string | undefined,
) =>
  bookId !== undefined &&
  state.favourites.items.some(book => book.id === bookId);