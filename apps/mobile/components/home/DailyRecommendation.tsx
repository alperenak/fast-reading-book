import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useSettingsStore } from '../../stores/settings-store';

interface RecommendedBook {
  id: string;
  title: string;
  author: string | null;
  coverUrl: string | null;
  difficulty: string;
  wordCount: number;
}

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Başlangıç',
  intermediate: 'Orta',
  advanced: 'İleri',
};

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#4CAF50',
  intermediate: '#FF9800',
  advanced: '#F44336',
};

export function DailyRecommendation() {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const [book, setBook] = useState<RecommendedBook | null>(null);

  useEffect(() => {
    fetchRecommendation();
  }, []);

  const fetchRecommendation = async () => {
    // Fetch a random public book from catalog
    const { count } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .eq('is_public', true);

    if (!count || count === 0) return;

    const randomOffset = Math.floor(Math.random() * count);
    const { data } = await supabase
      .from('books')
      .select('id, title, author, cover_url, difficulty, word_count')
      .eq('is_public', true)
      .range(randomOffset, randomOffset)
      .limit(1)
      .single();

    if (data) {
      setBook({
        id: data.id,
        title: data.title,
        author: data.author,
        coverUrl: data.cover_url,
        difficulty: data.difficulty,
        wordCount: data.word_count,
      });
    }
  };

  if (!book) return null;

  const readingTime = Math.ceil(book.wordCount / 200); // ~200 wpm avg

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Günün Önerisi</Text>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push(`/book/${book.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.row}>
          {book.coverUrl ? (
            <Image source={{ uri: book.coverUrl }} style={[styles.cover, { backgroundColor: colors.surfaceSecondary }]} />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="book" size={20} color={colors.textTertiary} />
            </View>
          )}

          <View style={styles.textContainer}>
            <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={2}>
              {book.title}
            </Text>
            {book.author && (
              <Text style={[styles.author, { color: colors.textSecondary }]} numberOfLines={1}>
                {book.author}
              </Text>
            )}
            <View style={styles.metaRow}>
              <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[book.difficulty] + '20' }]}>
                <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[book.difficulty] }]}>
                  {DIFFICULTY_LABELS[book.difficulty] || book.difficulty}
                </Text>
              </View>
              <Text style={[styles.readingTime, { color: colors.textTertiary }]}>~{readingTime} dk</Text>
            </View>
          </View>

          <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cover: {
    width: 44,
    height: 60,
    borderRadius: 8,
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  author: {
    fontSize: 12,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  readingTime: {
    fontSize: 11,
  },
});
