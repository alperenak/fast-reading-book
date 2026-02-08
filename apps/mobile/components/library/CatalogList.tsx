import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookCard } from './BookCard';
import type { BookItem } from '../../stores/library-store';
import { useSettingsStore } from '../../stores/settings-store';

interface CatalogListProps {
  books: BookItem[];
  viewMode: 'grid' | 'list';
  isLoading: boolean;
  hasMore: boolean;
  onRefresh: () => void;
  onLoadMore: () => void;
}

function EmptyState() {
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={styles.emptyContainer}>
      <Ionicons name="library-outline" size={56} color={colors.border} />
      <Text style={[styles.emptyTitle, { color: colors.textTertiary }]}>Kitap bulunamadı</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>Bu kategoride henüz kitap yok.</Text>
    </View>
  );
}

function LoadingSkeleton({ mode }: { mode: 'grid' | 'list' }) {
  const colors = useSettingsStore((s) => s.colors);
  const items = mode === 'grid' ? [1, 2, 3, 4] : [1, 2, 3];
  return (
    <View style={mode === 'grid' ? styles.skeletonGrid : undefined}>
      {items.map((i) => (
        <View
          key={i}
          style={mode === 'grid' ? styles.skeletonGridItem : styles.skeletonListItem}
        >
          <View style={[mode === 'grid' ? styles.skeletonGridCover : styles.skeletonListCover, { backgroundColor: colors.border }]} />
          <View style={styles.skeletonLines}>
            <View style={[styles.skeletonLine, { backgroundColor: colors.border }]} />
            <View style={[styles.skeletonLine, { width: '60%', backgroundColor: colors.border }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function CatalogList({ books, viewMode, isLoading, hasMore, onRefresh, onLoadMore }: CatalogListProps) {
  const colors = useSettingsStore((s) => s.colors);
  if (isLoading && books.length === 0) {
    return <LoadingSkeleton mode={viewMode} />;
  }

  return (
    <FlatList
      data={books}
      keyExtractor={(item) => item.id}
      numColumns={viewMode === 'grid' ? 2 : 1}
      key={viewMode} // Force re-render when switching modes
      contentContainerStyle={[
        styles.listContent,
        books.length === 0 && styles.emptyContent,
      ]}
      renderItem={({ item }) => (
        <BookCard book={item} mode={viewMode} />
      )}
      ListEmptyComponent={<EmptyState />}
      ListFooterComponent={
        hasMore && books.length > 0 ? (
          <ActivityIndicator style={styles.footer} color={colors.primary} />
        ) : null
      }
      refreshControl={
        <RefreshControl
          refreshing={isLoading && books.length > 0}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.3}
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 6, paddingBottom: 20 },
  emptyContent: { flex: 1 },
  footer: { paddingVertical: 16 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  emptySubtitle: { fontSize: 14, marginTop: 4 },
  // Skeleton
  skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 6 },
  skeletonGridItem: { width: '50%', padding: 6 },
  skeletonGridCover: { width: '100%', height: 140, borderRadius: 12 },
  skeletonListItem: { flexDirection: 'row', padding: 12, marginHorizontal: 12, marginVertical: 4 },
  skeletonListCover: { width: 60, height: 85, borderRadius: 8 },
  skeletonLines: { flex: 1, marginLeft: 12, justifyContent: 'center', gap: 8 },
  skeletonLine: { width: '80%', height: 12, borderRadius: 6 },
});
