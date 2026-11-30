import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppSelector } from '@/app/hooks';
import { BookCard } from '@/features/books';
import { selectFavourites } from '@/features/favourites/selectors';
import type { MainTabScreenProps } from '@/navigation/types';
import EmptyView from '@/shared/components/EmptyView';
import ScreenContainer from '@/shared/components/ScreenContainer';
import { theme } from '@/theme';

const COLUMNS = 2;

export default function FavouritesScreen({
  navigation,
}: MainTabScreenProps<'FavouritesTab'>) {
  const favourites = useAppSelector(selectFavourites);
  const { width: screenWidth } = useWindowDimensions();

  // The cards share the screen width, so the grid fits any screen size.
  const cardWidth = Math.floor(
    (screenWidth - theme.spacing.xl * 2 - theme.spacing.lg) / COLUMNS,
  );

  return (
    <ScreenContainer>
      <FlatList
        data={favourites}
        keyExtractor={book => book.id}
        numColumns={COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              My Favourites
            </Text>
            <Text style={styles.subtitle}>
              Your saved books, all in one place
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyView
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on a book to save it here."
            actionLabel="Browse books"
            onAction={() => navigation.navigate('HomeTab', { screen: 'Home' })}
          />
        }
        renderItem={({ item }) => (
          <BookCard
            book={item}
            width={cardWidth}
            onPress={() =>
              navigation.navigate('HomeTab', {
                screen: 'Details',
                params: { workId: item.id },
              })
            }
          />
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: theme.spacing.xl,
  },
  header: {
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.typography.heading,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  row: {
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
});