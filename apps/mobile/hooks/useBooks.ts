import { useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';
import { useLibraryStore, BookItem, UserBookItem } from '../stores/library-store';

const PAGE_SIZE = 20;

export function useBooks() {
  const user = useAuthStore((s) => s.user);
  const {
    books, userBooks, isLoading, error, viewMode,
    selectedCategory, selectedDifficulty, searchQuery,
    page, hasMore,
    setBooks, appendBooks, setUserBooks, setLoading, setError,
    setViewMode, setSelectedCategory, setSelectedDifficulty,
    setSearchQuery, setPage, setHasMore, clearFilters, activeFilterCount,
    reset,
  } = useLibraryStore();

  const fetchBooks = useCallback(async (pageNum: number = 0, refresh: boolean = false) => {
    setLoading(true);
    setError(null);

    let query = supabase
      .from('books')
      .select('id, title, author, description, cover_url, difficulty, word_count, chapter_count, is_public, language, categories(name, slug)')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

    if (selectedCategory) {
      query = query.eq('categories.slug', selectedCategory);
    }

    if (selectedDifficulty !== 'all') {
      query = query.eq('difficulty', selectedDifficulty);
    }

    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,author.ilike.%${searchQuery}%`);
    }

    const { data, error: fetchError } = await query;

    setLoading(false);

    if (fetchError) {
      setError('Kitaplar yüklenemedi.');
      return;
    }

    // When filtering by category via join, null categories are also returned
    // Filter them out client-side when a category is selected
    let filtered = data || [];
    if (selectedCategory) {
      filtered = filtered.filter((b: any) => b.categories?.slug === selectedCategory);
    }

    const mapped: BookItem[] = filtered.map((b: any) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      description: b.description,
      cover_url: b.cover_url,
      difficulty: b.difficulty,
      word_count: b.word_count,
      chapter_count: b.chapter_count,
      is_public: b.is_public,
      language: b.language,
      category: b.categories,
    }));

    if (refresh || pageNum === 0) {
      setBooks(mapped);
    } else {
      appendBooks(mapped);
    }

    setPage(pageNum);
    setHasMore(mapped.length === PAGE_SIZE);
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  const fetchUserBooks = useCallback(async () => {
    if (!user) return;

    const { data, error: fetchError } = await supabase
      .from('user_books')
      .select('id, book_id, current_chapter, current_position, is_completed, last_read_at, books(id, title, author, description, cover_url, difficulty, word_count, chapter_count, is_public, language, categories(name, slug))')
      .eq('user_id', user.id)
      .order('last_read_at', { ascending: false });

    if (fetchError) return;

    const mapped: UserBookItem[] = (data || []).map((ub: any) => ({
      id: ub.id,
      book_id: ub.book_id,
      current_chapter: ub.current_chapter,
      current_position: ub.current_position,
      is_completed: ub.is_completed,
      last_read_at: ub.last_read_at,
      book: {
        ...ub.books,
        category: ub.books?.categories || null,
      },
    }));

    setUserBooks(mapped);
  }, [user]);

  const refresh = useCallback(async () => {
    await fetchBooks(0, true);
    await fetchUserBooks();
  }, [fetchBooks, fetchUserBooks]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    await fetchBooks(page + 1);
  }, [isLoading, hasMore, page, fetchBooks]);

  useEffect(() => {
    fetchBooks(0, true);
    fetchUserBooks();
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  return {
    books,
    userBooks,
    isLoading,
    error,
    viewMode,
    selectedCategory,
    selectedDifficulty,
    searchQuery,
    hasMore,
    setViewMode,
    setSelectedCategory,
    setSelectedDifficulty,
    setSearchQuery,
    clearFilters,
    activeFilterCount,
    refresh,
    loadMore,
  };
}
