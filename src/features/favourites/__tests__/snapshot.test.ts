import type { Book } from '@/features/books/types';
import { toFavouriteSnapshot } from '@/features/favourites/utils/snapshot';

const book: Book = {
  id: 'OL1W',
  title: 'Book one',
  authors: ['Author'],
  coverUrl: 'https://covers.openlibrary.org/b/id/1-M.jpg',
  firstPublishYear: 1999,
};

describe('toFavouriteSnapshot', () => {
  it('keeps the fields of a book', () => {
    expect(toFavouriteSnapshot(book)).toEqual(book);
  });

  it('drops the extra data of the details screen', () => {
    const details = {
      ...book,
      description: 'A long description',
      subjects: ['Fantasy'],
      rating: { average: 4.2, count: 100 },
    };

    expect(Object.keys(toFavouriteSnapshot(details)).sort()).toEqual([
      'authors',
      'coverUrl',
      'firstPublishYear',
      'id',
      'title',
    ]);
  });
});