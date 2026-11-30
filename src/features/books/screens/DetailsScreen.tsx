import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useGetBookDetailsQuery } from '@/features/books/api/booksApi';
import BookCover from '@/features/books/components/BookCover';
import type { HomeStackScreenProps } from '@/navigation/types';
import AppIcon from '@/shared/components/AppIcon';
import Chip from '@/shared/components/Chip';
import ErrorView from '@/shared/components/ErrorView';
import ScreenContainer from '@/shared/components/ScreenContainer';
import { theme } from '@/theme';
import { useFavourite } from '@/features/favourites';
import FavouriteButton from '@/shared/components/FavouriteButton';

const COVER_WIDTH = 160;
const DESCRIPTION_PREVIEW_LINES = 5;
const LONG_DESCRIPTION_LENGTH = 240;

export default function DetailsScreen({
  navigation,
  route,
}: HomeStackScreenProps<'Details'>) {
  // The screen only receives the id and loads the book by itself.
  const { workId } = route.params;
  const {
    data: book,
    isLoading,
    isError,
    refetch,
  } = useGetBookDetailsQuery(workId);
  const [expanded, setExpanded] = useState(false);
  const { isFavourite, toggle } = useFavourite(book);

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (isError || !book) {
      return (
        <View style={styles.centered}>
          <ErrorView
            message="We could not load this book. Check your connection and try again."
            onRetry={refetch}
          />
        </View>
      );
    }

    const author =
      book.authors.length > 0 ? book.authors.join(', ') : 'Unknown author';
    const isLongDescription =
      (book.description?.length ?? 0) > LONG_DESCRIPTION_LENGTH;

    return (
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <BookCover uri={book.coverUrl} width={COVER_WIDTH} />
          <Text accessibilityRole="header" style={styles.title}>
            {book.title}
          </Text>
          <Text style={styles.author}>{author}</Text>
          {book.rating ? (
            <View style={styles.ratingRow}>
              <AppIcon name="star" size={18} color={theme.colors.star} />
              <Text style={styles.ratingText}>
                {book.rating.average} ({book.rating.count.toLocaleString()}{' '}
                ratings)
              </Text>
            </View>
          ) : null}
        </View>

        {book.subjects.length > 0 ? (
          <View style={styles.chips}>
            {book.subjects.map((subject, index) => (
              <Chip key={`${subject}-${index}`} label={subject} />
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            About this book
          </Text>
          {book.description ? (
            <>
              <Text
                numberOfLines={expanded ? undefined : DESCRIPTION_PREVIEW_LINES}
                style={styles.body}
              >
                {book.description}
              </Text>
              {isLongDescription ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setExpanded(current => !current)}
                  style={styles.readMore}
                >
                  <Text style={styles.readMoreText}>
                    {expanded ? 'Read less' : 'Read more'}
                  </Text>
                  <AppIcon
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={theme.colors.primary}
                  />
                </Pressable>
              ) : null}
            </>
          ) : (
            <Text style={styles.body}>
              No description available for this book.
            </Text>
          )}
        </View>

        {book.firstPublishYear ? (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              Book details
            </Text>
            <Text style={styles.body}>
              First published: {book.firstPublishYear}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <AppIcon name="arrow-left" size={22} color={theme.colors.primary} />
        </Pressable>
                {book ? (
          <FavouriteButton isFavourite={isFavourite} onPress={toggle} />
        ) : null}
      </View>
      {renderContent()}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.sm,
  },
  iconButton: {
    width: theme.touchTarget,
    height: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavender,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    ...theme.typography.heading,
    color: theme.colors.text,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  author: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  ratingText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    ...theme.typography.subheading,
    color: theme.colors.text,
  },
  body: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  readMore: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  readMoreText: {
    ...theme.typography.caption,
    fontWeight: theme.typography.subheading.fontWeight,
    color: theme.colors.primary,
  },
});