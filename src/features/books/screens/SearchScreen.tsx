import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSearchBooksQuery } from '@/features/books/api/booksApi';
import BookListItem from '@/features/books/components/BookListItem';
import { BOOK_CATEGORIES } from '@/features/books/constants';
import { useDebouncedValue } from '@/features/books/hooks/useDebouncedValue';
import { buildSearchQuery } from '@/features/books/utils/bookUtils';
import type { HomeStackScreenProps } from '@/navigation/types';
import AppIcon from '@/shared/components/AppIcon';
import Chip from '@/shared/components/Chip';
import EmptyView from '@/shared/components/EmptyView';
import ErrorView from '@/shared/components/ErrorView';
import ScreenContainer from '@/shared/components/ScreenContainer';
import { theme } from '@/theme';

const DEBOUNCE_MS = 400;

function ResultSeparator() {
  return <View style={styles.separator} />;
}

export default function SearchScreen({
  navigation,
  route,
}: HomeStackScreenProps<'Search'>) {
  // A category card on Home opens this screen with that subject already selected.
  const initialSubject = route.params?.subject ?? null;
  const [text, setText] = useState('');
  const [subject, setSubject] = useState<string | null>(initialSubject);

  // The request uses the debounced text, so it is not sent on every keystroke.
  const debouncedText = useDebouncedValue(text, DEBOUNCE_MS);
  const hasQuery = buildSearchQuery(debouncedText, subject) !== '';
  const isTyping = text.trim() !== debouncedText.trim();

  // `currentData` only holds the results of the current search. `data` would keep the results of the
  // previous search while the new one loads, which showed the old books for a moment.
  const { currentData, isFetching, isError, refetch } = useSearchBooksQuery(
    { text: debouncedText, subject },
    { skip: !hasQuery },
  );

  const books = currentData?.books ?? [];
  const isLoading = isFetching || isTyping;

  const clearFilters = () => {
    setText('');
    setSubject(null);
  };

  const renderBody = () => {
    if (isError && hasQuery) {
      return <ErrorView onRetry={refetch} />;
    }

    if (!hasQuery) {
      return isTyping ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <EmptyView
          icon="search"
          title="Find your next book"
          message="Search by title or author, or pick a category."
        />
      );
    }

    if (books.length === 0) {
      if (isLoading) {
        return (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        );
      }
      return (
        <EmptyView
          icon="search"
          title="No books found!"
          message="Try another title or adjust your filters."
          actionLabel="Clear filters"
          onAction={clearFilters}
          secondaryLabel="Go back home"
          onSecondary={() => navigation.navigate('Home')}
        />
      );
    }

    return (
      <FlatList
        data={books}
        keyExtractor={book => book.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={ResultSeparator}
        ListHeaderComponent={
          <View style={styles.resultsHeader}>
            <Text accessibilityRole="header" style={styles.resultsTitle}>
              Search results ({(currentData?.total ?? 0).toLocaleString()})
            </Text>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : null}
          </View>
        }
        ListFooterComponent={
          currentData && currentData.total > books.length ? (
            <Text style={styles.footerNote}>
              Showing the first {books.length} results. Type more words or pick
              a category to narrow it down.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <BookListItem
            book={item}
            onPress={() => navigation.navigate('Details', { workId: item.id })}
          />
        )}
      />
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

        <View style={styles.searchField}>
          <AppIcon
            name="search"
            size={20}
            color={theme.colors.textSecondary}
          />
          <TextInput
            accessibilityLabel="Search books"
            autoFocus={!initialSubject}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            placeholder="Search books, authors..."
            placeholderTextColor={theme.colors.textSecondary}
            value={text}
            onChangeText={setText}
            style={styles.input}
          />
          {text.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search text"
              onPress={() => setText('')}
              style={styles.clearButton}
            >
              <AppIcon
                name="x"
                size={18}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chips}
        >
          <Chip
            label="All"
            selected={subject === null}
            onPress={() => setSubject(null)}
          />
          {BOOK_CATEGORIES.map(category => (
            <Chip
              key={category.subject}
              label={category.label}
              selected={subject === category.subject}
              onPress={() => setSubject(category.subject)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.body}>{renderBody()}</View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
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
  searchField: {
    flex: 1,
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingLeft: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  input: {
    flex: 1,
    ...theme.typography.body,
    color: theme.colors.text,
  },
  clearButton: {
    width: theme.touchTarget,
    height: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: {
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
  },
  body: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: theme.spacing.xl,
  },
  separator: {
    height: theme.spacing.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  resultsTitle: {
    ...theme.typography.subheading,
    color: theme.colors.text,
  },
  footerNote: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.lg,
  },
});