import { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth-store';
import { useSettingsStore } from '../../stores/settings-store';
import { BookDetail } from '../../components/library/BookDetail';
import type { ChapterItem } from '../../components/library/ChapterList';

interface BookData {
  id: string;
  title: string;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  word_count: number;
  chapter_count: number;
  language: string;
  category_name: string | null;
  chapters: ChapterItem[];
}

interface UserProgress {
  current_chapter: number;
  is_completed: boolean;
  is_in_library: boolean;
}

function LoadingSkeleton() {
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={styles.skeletonContainer}>
      <View style={[styles.skeletonCover, { backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, { width: '60%', alignSelf: 'center', marginTop: 16, backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, { width: '40%', alignSelf: 'center', backgroundColor: colors.border }]} />
      <View style={[styles.skeletonMeta, { backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, { width: '90%', marginTop: 20, backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, { width: '80%', backgroundColor: colors.border }]} />
      <View style={[styles.skeletonLine, { width: '70%', backgroundColor: colors.border }]} />
    </View>
  );
}

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const colors = useSettingsStore((s) => s.colors);

  const [book, setBook] = useState<BookData | null>(null);
  const [progress, setProgress] = useState<UserProgress>({
    current_chapter: 1,
    is_completed: false,
    is_in_library: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddingToLibrary, setIsAddingToLibrary] = useState(false);

  const fetchBook = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('books')
      .select('id, title, author, description, cover_url, difficulty, word_count, chapter_count, language, categories(name), book_chapters(id, chapter_number, title, word_count)')
      .eq('id', id)
      .single();

    if (fetchError || !data) {
      setError('Kitap bulunamadı.');
      setIsLoading(false);
      return;
    }

    const chapters: ChapterItem[] = ((data as any).book_chapters || [])
      .sort((a: any, b: any) => a.chapter_number - b.chapter_number)
      .map((c: any) => ({
        id: c.id,
        chapter_number: c.chapter_number,
        title: c.title || `Bölüm ${c.chapter_number}`,
        word_count: c.word_count || 0,
      }));

    setBook({
      id: data.id,
      title: data.title,
      author: data.author,
      description: data.description,
      cover_url: data.cover_url,
      difficulty: data.difficulty as any,
      word_count: data.word_count,
      chapter_count: data.chapter_count,
      language: data.language,
      category_name: (data as any).categories?.name || null,
      chapters,
    });

    // Fetch user progress
    if (user) {
      const { data: ub } = await supabase
        .from('user_books')
        .select('current_chapter, is_completed')
        .eq('user_id', user.id)
        .eq('book_id', id)
        .maybeSingle();

      setProgress({
        current_chapter: ub?.current_chapter || 1,
        is_completed: ub?.is_completed || false,
        is_in_library: !!ub,
      });
    }

    setIsLoading(false);
  }, [id, user]);

  useEffect(() => {
    fetchBook();
  }, [fetchBook]);

  const handleAddToLibrary = useCallback(async () => {
    if (!user || !book) return;
    setIsAddingToLibrary(true);

    const { error: insertError } = await supabase.from('user_books').insert({
      user_id: user.id,
      book_id: book.id,
      current_chapter: 1,
      current_position: 0,
    });

    setIsAddingToLibrary(false);

    if (!insertError) {
      setProgress((prev) => ({ ...prev, is_in_library: true }));
    }
  }, [user, book]);

  const header = (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="chevron-back" size={28} color={colors.text} />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        {header}
        <ScrollView contentContainerStyle={styles.loadingContent}>
          <LoadingSkeleton />
        </ScrollView>
      </View>
    );
  }

  if (error || !book) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.surface }]}>
        {header}
        <View style={styles.errorContent}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error || 'Bir hata oluştu.'}</Text>
          <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={fetchBook}>
            <Text style={styles.retryBtnText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {header}
      <ScrollView showsVerticalScrollIndicator={false}>
        <BookDetail
          book={book}
          progress={progress}
          onAddToLibrary={handleAddToLibrary}
          isAddingToLibrary={isAddingToLibrary}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContent: {
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // Skeleton
  skeletonContainer: {
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    gap: 10,
  },
  skeletonCover: {
    width: 160,
    height: 220,
    borderRadius: 12,
    alignSelf: 'center',
  },
  skeletonLine: {
    height: 14,
    borderRadius: 7,
    width: '100%',
  },
  skeletonMeta: {
    width: '100%',
    height: 80,
    borderRadius: 14,
    marginTop: 10,
  },
});
