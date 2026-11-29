import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Book } from '@/features/books/types';

// A favourite is a small snapshot of the book (id, title, authors, cover, year).
// The Favourites tab can show it without any API request, even when the device is offline.
export type FavouritesState = {
  items: Book[];
};

const initialState: FavouritesState = {
  items: [],
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    // Adds the book at the top of the list, or removes it when it is already a favourite.
    favouriteToggled(state, action: PayloadAction<Book>) {
      const index = state.items.findIndex(
        book => book.id === action.payload.id,
      );
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
  },
});

export const { favouriteToggled } = favouritesSlice.actions;
export default favouritesSlice.reducer;