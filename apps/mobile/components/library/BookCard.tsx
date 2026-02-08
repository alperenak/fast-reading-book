import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { BookItem } from '../../stores/library-store';
import { useSettingsStore } from '../../stores/settings-store';

interface BookCardProps {
  book: BookItem;
  mode: 'grid' | 'list';
  progress?: number; // 0-100
}

const DIFFICULTY = {
  beginner: { label: 'Başlangıç', color: '#4CAF50' },
  intermediate: { label: 'Orta', color: '#FF9800' },
  advanced: { label: 'İleri', color: '#F44336' },
};

function formatWordCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace('.0', '')}k`;
  return count.toString();
}

export function BookCard({ book, mode, progress }: BookCardProps) {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const diff = DIFFICULTY[book.difficulty] || DIFFICULTY.beginner;

  function handlePress() {
    router.push(`/book/${book.id}`);
  }

  if (mode === 'list') {
    return (
      <TouchableOpacity style={[styles.listCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handlePress} activeOpacity={0.7}>
        {book.cover_url ? (
          <Image source={{ uri: book.cover_url }} style={[styles.listCover, { backgroundColor: colors.surfaceSecondary }]} />
        ) : (
          <View style={[styles.listCover, styles.coverPlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="book" size={24} color={colors.textTertiary} />
          </View>
        )}
        <View style={styles.listInfo}>
          <Text style={[styles.listTitle, { color: colors.text }]} numberOfLines={2}>{book.title}</Text>
          <Text style={[styles.listAuthor, { color: colors.textSecondary }]} numberOfLines={1}>{book.author || 'Bilinmeyen'}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: diff.color + '18' }]}>
              <Text style={[styles.badgeText, { color: diff.color }]}>{diff.label}</Text>
            </View>
            <Text style={[styles.metaText, { color: colors.textTertiary }]}>{formatWordCount(book.word_count)} kelime</Text>
          </View>
          {progress !== undefined && progress > 0 && (
            <View style={styles.progressContainer}>
              <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
                <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progress}%` }]} />
              </View>
              <Text style={[styles.progressText, { color: colors.primary }]}>%{Math.round(progress)}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  // Grid mode
  return (
    <TouchableOpacity style={[styles.gridCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handlePress} activeOpacity={0.7}>
      {book.cover_url ? (
        <Image source={{ uri: book.cover_url }} style={[styles.gridCover, { backgroundColor: colors.surfaceSecondary }]} />
      ) : (
        <View style={[styles.gridCover, styles.coverPlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="book" size={32} color={colors.textTertiary} />
        </View>
      )}
      <View style={styles.gridInfo}>
        <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={2}>{book.title}</Text>
        <Text style={[styles.gridAuthor, { color: colors.textSecondary }]} numberOfLines={1}>{book.author || 'Bilinmeyen'}</Text>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: diff.color + '18' }]}>
            <Text style={[styles.badgeText, { color: diff.color }]}>{diff.label}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Grid
  gridCard: {
    flex: 1,
    margin: 6,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  gridCover: { width: '100%', height: 140 },
  coverPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  gridInfo: { padding: 10, gap: 4 },
  gridTitle: { fontSize: 14, fontWeight: '600', lineHeight: 18 },
  gridAuthor: { fontSize: 12 },

  // List
  listCard: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  listCover: { width: 60, height: 85, borderRadius: 8 },
  listInfo: { flex: 1, marginLeft: 12, justifyContent: 'center', gap: 4 },
  listTitle: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  listAuthor: { fontSize: 13 },

  // Shared
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  metaText: { fontSize: 12 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  progressBg: { flex: 1, height: 4, borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
  progressText: { fontSize: 11, fontWeight: '600' },
});
