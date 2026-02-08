import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useSettingsStore } from '../../stores/settings-store';

interface LastReadBook {
  bookId: string;
  title: string;
  author: string | null;
  coverUrl: string | null;
  progressPercent: number;
  chapterTitle: string | null;
}

interface ContinueReadingProps {
  userId: string;
}

export function ContinueReading({ userId }: ContinueReadingProps) {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const [lastBook, setLastBook] = useState<LastReadBook | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLastRead();
  }, [userId]);

  const fetchLastRead = async () => {
    const { data } = await supabase
      .from('user_books')
      .select(`
        book_id,
        current_chapter,
        current_position,
        is_completed,
        books (title, author, cover_url, word_count)
      `)
      .eq('user_id', userId)
      .eq('is_completed', false)
      .order('last_read_at', { ascending: false })
      .limit(1)
      .single();

    if (data) {
      const book = data.books as any;
      const wordCount = book?.word_count || 1;
      const progressPercent = Math.min(
        Math.round((data.current_position / wordCount) * 100),
        99
      );

      setLastBook({
        bookId: data.book_id,
        title: book?.title || 'Bilinmeyen Kitap',
        author: book?.author || null,
        coverUrl: book?.cover_url || null,
        progressPercent,
        chapterTitle: null,
      });
    }
    setIsLoading(false);
  };

  if (isLoading) return null;

  if (!lastBook) {
    return (
      <TouchableOpacity
        style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push('/(tabs)/library')}
        activeOpacity={0.7}
      >
        <View style={[styles.emptyIcon, { backgroundColor: colors.background }]}>
          <Ionicons name="book-outline" size={32} color={colors.textTertiary} />
        </View>
        <View style={styles.emptyTextContainer}>
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>İlk kitabınızı seçin</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
            Kütüphaneden bir kitap seçerek okumaya başlayın
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => router.push(`/reader/${lastBook.bookId}`)}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        {lastBook.coverUrl ? (
          <Image source={{ uri: lastBook.coverUrl }} style={[styles.cover, { backgroundColor: colors.surfaceSecondary }]} />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="book" size={24} color={colors.textTertiary} />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={1}>
            {lastBook.title}
          </Text>
          {lastBook.author && (
            <Text style={[styles.author, { color: colors.textSecondary }]} numberOfLines={1}>
              {lastBook.author}
            </Text>
          )}

          <View style={styles.progressRow}>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: colors.primary, width: `${lastBook.progressPercent}%` },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: colors.primary }]}>%{lastBook.progressPercent}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.continueBtn, { backgroundColor: colors.primary }]}>
        <Ionicons name="play" size={14} color="#fff" />
        <Text style={styles.continueBtnText}>Devam Et</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  cover: {
    width: 50,
    height: 70,
    borderRadius: 8,
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  author: {
    fontSize: 13,
    marginTop: 2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  continueBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  emptyCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  emptyIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTextContainer: {
    flex: 1,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
