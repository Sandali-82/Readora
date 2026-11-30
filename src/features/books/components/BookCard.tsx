import { Pressable, StyleSheet, Text, View } from 'react-native';
import BookCover from '@/features/books/components/BookCover';
import type { Book } from '@/features/books/types';
import { useFavourite } from '@/features/favourites';
import FavouriteButton from '@/shared/components/FavouriteButton';
import { theme } from '@/theme';

const DEFAULT_WIDTH = 120;

type Props = {
  book: Book;
  onPress: () => void;
  width?: number;
};

export default function BookCard({
  book,
  onPress,
  width = DEFAULT_WIDTH,
}: Props) {
  const { isFavourite, toggle } = useFavourite(book);
  const author = book.authors[0] ?? 'Unknown author';

  return (
    <View style={{ width }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${book.title} by ${author}`}
        onPress={onPress}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <BookCover uri={book.coverUrl} width={width} />
        <Text numberOfLines={2} style={styles.title}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {author}
        </Text>
      </Pressable>
      <View style={styles.badge}>
        <FavouriteButton compact isFavourite={isFavourite} onPress={toggle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.spacing.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  title: {
    ...theme.typography.caption,
    fontWeight: theme.typography.subheading.fontWeight,
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
  },
  author: {
    ...theme.typography.small,
    color: theme.colors.textSecondary,
  },
  badge: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
  },
});