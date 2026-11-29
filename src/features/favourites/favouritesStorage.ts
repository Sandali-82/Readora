import type { Book } from '@/features/books/types';
import { storage } from '@/shared/storage/mmkv';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

function isBook(value: unknown): value is Book {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    Array.isArray(item.authors)
  );
}

// Reads the saved favourites. Broken or unexpected data gives an empty list instead of a crash.
export function loadFavourites(): Book[] {
  try {
    const raw = storage.getString(STORAGE_KEYS.favourites);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isBook) : [];
  } catch {
    return [];
  }
}

export function saveFavourites(books: Book[]): void {
  try {
    storage.set(STORAGE_KEYS.favourites, JSON.stringify(books));
  } catch {
    // A failed save must not crash the app. The favourites stay in memory for this session.
  }
}