import type { Book } from '@/features/books/types';

// Keeps only the fields that are saved for a favourite. The details screen has more data
// (description, subjects, rating), but it is loaded again from the API when needed.
export function toFavouriteSnapshot(book: Book): Book {
  return {
    id: book.id,
    title: book.title,
    authors: book.authors,
    coverUrl: book.coverUrl,
    firstPublishYear: book.firstPublishYear,
  };
}