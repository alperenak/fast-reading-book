import { useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilePickerButton } from '../components/upload/FilePickerButton';
import { ParseProgress } from '../components/upload/ParseProgress';
import { ParseErrorView } from '../components/upload/ParseError';
import { parseFile, ParsedDocument, ParseError } from '../lib/parser';
import { cleanDocument } from '../lib/parser/cleaner';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';
import { useSettingsStore } from '../stores/settings-store';

type UploadState = 'idle' | 'parsing' | 'preview' | 'saving' | 'error';

export default function UploadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const colors = useSettingsStore((s) => s.colors);

  const [state, setState] = useState<UploadState>('idle');
  const [fileName, setFileName] = useState('');
  const [fileUri, setFileUri] = useState('');
  const [fileType, setFileType] = useState('');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [parsedDoc, setParsedDoc] = useState<ParsedDocument | null>(null);
  const cancelledRef = useRef(false);

  const resetState = useCallback(() => {
    setState('idle');
    setFileName('');
    setFileUri('');
    setFileType('');
    setProgress(0);
    setErrorMessage('');
    setParsedDoc(null);
    cancelledRef.current = false;
  }, []);

  const detectFileType = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.endsWith('.pdf')) return 'pdf';
    if (lower.endsWith('.epub')) return 'epub';
    if (lower.endsWith('.txt') || lower.endsWith('.text')) return 'txt';
    return '';
  };

  const pickFile = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'text/plain',
          'application/epub+zip',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const name = asset.name || 'document';
      const type = detectFileType(name);

      if (!type) {
        Alert.alert(
          'Desteklenmeyen Format',
          'Yalnızca PDF, TXT ve EPUB dosyaları desteklenmektedir.',
        );
        return;
      }

      // Check file size (50MB limit)
      if (asset.size && asset.size > 50 * 1024 * 1024) {
        Alert.alert(
          'Dosya Çok Büyük',
          `Dosya boyutu ${Math.round(asset.size / 1024 / 1024)}MB. Maksimum 50MB desteklenmektedir.`,
        );
        return;
      }

      setFileName(name);
      setFileUri(asset.uri);
      setFileType(type);
      cancelledRef.current = false;

      // Start parsing
      setState('parsing');
      setProgress(0);

      const doc = await parseFile(asset.uri, (current, total) => {
        if (cancelledRef.current) return;
        setProgress(total > 0 ? current / total : 0);
      });

      if (cancelledRef.current) {
        resetState();
        return;
      }

      // Clean document text
      const cleanedPages = doc.pages.map((page) => ({
        ...page,
        text: cleanDocument(page.text),
      }));
      const cleanedDoc: ParsedDocument = { ...doc, pages: cleanedPages };

      setParsedDoc(cleanedDoc);
      setState('preview');
    } catch (err) {
      if (cancelledRef.current) {
        resetState();
        return;
      }
      if (err instanceof ParseError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Dosya işlenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.');
      }
      setState('error');
    }
  }, [resetState]);

  const handleCancel = useCallback(() => {
    cancelledRef.current = true;
    resetState();
  }, [resetState]);

  const handleRetry = useCallback(async () => {
    if (!fileUri) {
      resetState();
      return;
    }
    setState('parsing');
    setProgress(0);
    cancelledRef.current = false;

    try {
      const doc = await parseFile(fileUri, (current, total) => {
        if (cancelledRef.current) return;
        setProgress(total > 0 ? current / total : 0);
      });

      if (cancelledRef.current) {
        resetState();
        return;
      }

      const cleanedPages = doc.pages.map((page) => ({
        ...page,
        text: cleanDocument(page.text),
      }));
      const cleanedDoc: ParsedDocument = { ...doc, pages: cleanedPages };

      setParsedDoc(cleanedDoc);
      setState('preview');
    } catch (err) {
      if (cancelledRef.current) {
        resetState();
        return;
      }
      if (err instanceof ParseError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Dosya işlenirken beklenmeyen bir hata oluştu.');
      }
      setState('error');
    }
  }, [fileUri, resetState]);

  const handleSaveToLibrary = useCallback(async () => {
    if (!parsedDoc || !user) return;

    setState('saving');

    try {
      // 1. Insert book record
      const { data: book, error: bookError } = await supabase
        .from('books')
        .insert({
          title: parsedDoc.title,
          author: parsedDoc.author,
          word_count: parsedDoc.totalWordCount,
          chapter_count: parsedDoc.pages.length,
          is_public: false,
          uploaded_by: user.id,
          file_type: parsedDoc.fileType,
          processing_status: 'ready',
          difficulty: 'beginner',
        })
        .select('id')
        .single();

      if (bookError || !book) {
        throw new Error(bookError?.message || 'Kitap kaydedilemedi.');
      }

      // 2. Insert chapters
      const chapters = parsedDoc.pages.map((page, idx) => ({
        book_id: book.id,
        chapter_number: idx + 1,
        title: `Bölüm ${idx + 1}`,
        content: page.text,
        word_count: page.wordCount,
      }));

      const { error: chaptersError } = await supabase
        .from('book_chapters')
        .insert(chapters);

      if (chaptersError) {
        // Clean up the book if chapters fail
        await supabase.from('books').delete().eq('id', book.id);
        throw new Error('Bölümler kaydedilemedi.');
      }

      // 3. Add to user's library (user_books)
      await supabase.from('user_books').insert({
        user_id: user.id,
        book_id: book.id,
        current_chapter: 1,
        current_position: 0,
        is_completed: false,
      });

      // 4. Navigate to book detail
      router.replace(`/book/${book.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Kitap kütüphaneye eklenemedi.';
      Alert.alert('Kaydetme Hatası', msg);
      setState('preview');
    }
  }, [parsedDoc, user, router]);

  const getPreviewText = (): string => {
    if (!parsedDoc) return '';
    const allText = parsedDoc.pages.map((p) => p.text).join(' ');
    const words = allText.split(/\s+/);
    return words.slice(0, 200).join(' ') + (words.length > 200 ? '...' : '');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Dosya Yükle</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
      >
        {/* Idle: File Picker */}
        {state === 'idle' && (
          <FilePickerButton onPress={pickFile} />
        )}

        {/* Parsing: Progress */}
        {state === 'parsing' && (
          <ParseProgress
            fileName={fileName}
            fileType={fileType}
            progress={progress}
            onCancel={handleCancel}
          />
        )}

        {/* Error */}
        {state === 'error' && (
          <ParseErrorView
            message={errorMessage}
            onRetry={handleRetry}
            onPickDifferent={() => {
              resetState();
              setTimeout(pickFile, 300);
            }}
          />
        )}

        {/* Preview */}
        {(state === 'preview' || state === 'saving') && parsedDoc && (
          <View style={styles.previewContainer}>
            {/* File type badge */}
            <View style={styles.previewHeader}>
              <View style={[styles.typeBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.typeBadgeText}>
                  {parsedDoc.fileType.toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.previewTitle, { color: colors.text }]} numberOfLines={2}>
                {parsedDoc.title}
              </Text>
              {parsedDoc.author && (
                <Text style={[styles.previewAuthor, { color: colors.textSecondary }]}>{parsedDoc.author}</Text>
              )}
            </View>

            {/* Stats */}
            <View style={[styles.statsRow, { backgroundColor: colors.background }]}>
              <View style={styles.statItem}>
                <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {parsedDoc.totalWordCount.toLocaleString('tr-TR')}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>kelime</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Ionicons name="layers-outline" size={18} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>{parsedDoc.pages.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>bölüm</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Ionicons name="time-outline" size={18} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {Math.ceil(parsedDoc.totalWordCount / 200)}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>dk okuma</Text>
              </View>
            </View>

            {/* Preview text */}
            <View style={[styles.previewTextContainer, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
              <Text style={[styles.previewTextTitle, { color: colors.textTertiary }]}>Önizleme</Text>
              <Text style={[styles.previewText, { color: colors.textSecondary }]}>{getPreviewText()}</Text>
            </View>

            {/* Actions */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }, state === 'saving' && styles.savingButton]}
              onPress={handleSaveToLibrary}
              disabled={state === 'saving'}
            >
              <Ionicons
                name={state === 'saving' ? 'hourglass-outline' : 'library-outline'}
                size={20}
                color="#fff"
              />
              <Text style={styles.saveButtonText}>
                {state === 'saving' ? 'Kaydediliyor...' : 'Kütüphaneye Ekle'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.differentFileButton}
              onPress={resetState}
              disabled={state === 'saving'}
            >
              <Text style={[styles.differentFileText, { color: colors.textSecondary }]}>Farklı Dosya Seç</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: 20,
    paddingBottom: 40,
  },
  // Preview styles
  previewContainer: {
    gap: 16,
  },
  previewHeader: {
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  previewTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  previewAuthor: {
    fontSize: 15,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  previewTextContainer: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  previewTextTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 22,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  savingButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  differentFileButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  differentFileText: {
    fontSize: 15,
  },
});
