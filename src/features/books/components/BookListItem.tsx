import { Pressable, StyleSheet, Text, View } from 'react-native';
import BookCover from '@/features/books/components/BookCover';
import type { Book } from '@/features/books/types';
import { useFavourite } from '@/features/favourites';
import FavouriteButton from '@/shared/components/FavouriteButton';
import { theme } from '@/theme';

const COVER_WIDTH = 56;

type Props = {
  book: Book;
  onPress: () => void;
};

// A book as a row (cover, title, author and year, favourite button), used for search results.
export default function BookListItem({ book, onPress }: Props) {
  const { isFavourite, toggle } = useFavourite(book);
  const author = book.authors[0] ?? 'Unknown author';
  const year = book.firstPublishYear ? ` · ${book.firstPublishYear}` : '';

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${book.title} by ${author}`}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <BookCover uri={book.coverUrl} width={COVER_WIDTH} />
        <View style={styles.text}>
          <Text numberOfLines={2} style={styles.title}>
            {book.title}
          </Text>
          <Text numberOfLines={1} style={styles.author}>
            {author}
            {year}
          </Text>
        </View>
      </Pressable>
      <FavouriteButton isFavourite={isFavourite} onPress={toggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  title: {
    ...theme.typography.body,
    fontWeight: theme.typography.subheading.fontWeight,
    color: theme.colors.text,
  },
  author: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
});