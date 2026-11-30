import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { Book } from '@/features/books/types';
import { favouriteToggled } from '@/features/favourites/favouritesSlice';
import { selectIsFavourite } from '@/features/favourites/selectors';
import { toFavouriteSnapshot } from '@/features/favourites/utils/snapshot';

// Connects a book to the favourites state. The book can be undefined while it is still loading.
export function useFavourite(book: Book | undefined) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, book?.id),
  );

  const toggle = useCallback(() => {
    if (book) {
      dispatch(favouriteToggled(toFavouriteSnapshot(book)));
    }
  }, [book, dispatch]);

  return { isFavourite, toggle };
}