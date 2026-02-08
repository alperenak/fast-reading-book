import { useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';
import { useLibraryStore, UploadedBook } from '../stores/library-store';

export function useUserUploads() {
  const user = useAuthStore((s) => s.user);
  const {
    userUploads, isUploadsLoading, activeTab,
    setUserUploads, removeUpload, setUploadsLoading,
  } = useLibraryStore();

  const fetchUploads = useCallback(async () => {
    if (!user) {
      setUserUploads([]);
      return;
    }

    setUploadsLoading(true);

    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, cover_url, difficulty, word_count, chapter_count, file_type, processing_status, created_at, user_books(current_chapter, current_position, is_completed)')
      .eq('uploaded_by', user.id)
      .order('created_at', { ascending: false });

    setUploadsLoading(false);

    if (error) return;

    const mapped: UploadedBook[] = (data || []).map((b: any) => {
      const ub = b.user_books?.[0];
      let progress = 0;
      if (ub?.is_completed) {
        progress = 100;
      } else if (ub && b.chapter_count > 0) {
        progress = Math.round(((ub.current_chapter - 1) / b.chapter_count) * 100);
      }

      return {
        id: b.id,
        title: b.title,
        author: b.author,
        cover_url: b.cover_url,
        difficulty: b.difficulty,
        word_count: b.word_count,
        chapter_count: b.chapter_count,
        file_type: b.file_type,
        processing_status: b.processing_status || 'ready',
        created_at: b.created_at,
        progress,
      };
    });

    setUserUploads(mapped);
  }, [user]);

  const deleteUpload = useCallback(async (bookId: string) => {
    const { error } = await supabase.from('books').delete().eq('id', bookId);
    if (error) {
      Alert.alert('Hata', 'Kitap silinemedi. Lütfen tekrar deneyin.');
      return;
    }
    removeUpload(bookId);
  }, []);

  useEffect(() => {
    if (activeTab === 'uploads') {
      fetchUploads();
    }
  }, [activeTab, fetchUploads]);

  return {
    uploads: userUploads,
    isLoading: isUploadsLoading,
    refresh: fetchUploads,
    deleteUpload,
  };
}
