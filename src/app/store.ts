import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/authSlice';
import { booksApi } from '@/features/books/api/booksApi';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import {
  loadFavourites,
  saveFavourites,
} from '@/features/favourites/favouritesStorage';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  // The saved favourites are read once when the app starts.
  preloadedState: {
    favourites: { items: loadFavourites() },
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(booksApi.middleware),
});

// Save the favourites to MMKV every time the list changes.
let savedItems = store.getState().favourites.items;
store.subscribe(() => {
  const items = store.getState().favourites.items;
  if (items !== savedItems) {
    savedItems = items;
    saveFavourites(items);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;