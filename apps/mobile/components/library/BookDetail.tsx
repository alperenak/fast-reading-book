import { useState } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ChapterList, ChapterItem } from './ChapterList';
import { useSettingsStore } from '../../stores/settings-store';

interface BookDetailData {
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

interface BookDetailProps {
  book: BookDetailData;
  progress: UserProgress;
  onAddToLibrary: () => void;
  isAddingToLibrary: boolean;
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

function estimateReadingTime(wordCount: number): string {
  const minutes = Math.round(wordCount / 250);
  if (minutes < 1) return '< 1 dk';
  return `~${minutes} dk`;
}

function ExpandableText({ text, maxLines = 3 }: { text: string; maxLines?: number }) {
  const [expanded, setExpanded] = useState(false);
  const [needsExpand, setNeedsExpand] = useState(false);
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View>
      <Text
        style={[styles.descriptionText, { color: colors.textSecondary }]}
        numberOfLines={expanded ? undefined : maxLines}
        onTextLayout={(e) => {
          if (e.nativeEvent.lines.length > maxLines) {
            setNeedsExpand(true);
          }
        }}
      >
        {text}
      </Text>
      {needsExpand && (
        <TouchableOpacity onPress={() => setExpanded(!expanded)}>
          <Text style={[styles.expandBtn, { color: colors.primary }]}>
            {expanded ? 'Daha az göster' : 'Devamını oku'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function BookDetail({ book, progress, onAddToLibrary, isAddingToLibrary }: BookDetailProps) {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const diff = DIFFICULTY[book.difficulty] || DIFFICULTY.beginner;

  function getActionButton() {
    if (progress.is_completed) {
      return { label: 'Tekrar Oku', icon: 'refresh' as const };
    }
    if (progress.current_chapter > 1) {
      return { label: `Okumaya Devam Et (Bölüm ${progress.current_chapter})`, icon: 'play' as const };
    }
    return { label: 'Okumaya Başla', icon: 'play' as const };
  }

  function handleStartReading() {
    if (book.chapters.length === 0) {
      Alert.alert('İçerik Henüz Hazır Değil', 'Bu kitabın içeriği henüz eklenmemiş.');
      return;
    }
    const targetChapterNum = progress.is_completed ? 1 : progress.current_chapter;
    const chapter = book.chapters.find((c) => c.chapter_number === targetChapterNum) || book.chapters[0];
    if (chapter) {
      router.push(`/reader/${chapter.id}`);
    }
  }

  const action = getActionButton();

  return (
    <View>
      {/* Cover & Header */}
      <View style={styles.header}>
        {book.cover_url ? (
          <Image source={{ uri: book.cover_url }} style={[styles.cover, { backgroundColor: colors.surfaceSecondary }]} />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="book" size={48} color={colors.textTertiary} />
          </View>
        )}

        <Text style={[styles.title, { color: colors.text }]}>{book.title}</Text>
        <Text style={[styles.author, { color: colors.textTertiary }]}>{book.author || 'Bilinmeyen Yazar'}</Text>

        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: diff.color + '18' }]}>
            <Text style={[styles.badgeText, { color: diff.color }]}>{diff.label}</Text>
          </View>
          {book.category_name && (
            <View style={[styles.badge, { backgroundColor: colors.border }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{book.category_name}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Metadata */}
      <View style={[styles.metaGrid, { backgroundColor: colors.surfaceSecondary }]}>
        <View style={styles.metaItem}>
          <Ionicons name="document-text-outline" size={20} color={colors.primary} />
          <Text style={[styles.metaValue, { color: colors.text }]}>{formatWordCount(book.word_count)}</Text>
          <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>kelime</Text>
        </View>
        <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
        <View style={styles.metaItem}>
          <Ionicons name="layers-outline" size={20} color={colors.primary} />
          <Text style={[styles.metaValue, { color: colors.text }]}>{book.chapter_count}</Text>
          <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>bölüm</Text>
        </View>
        <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={20} color={colors.primary} />
          <Text style={[styles.metaValue, { color: colors.text }]}>{estimateReadingTime(book.word_count)}</Text>
          <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>okuma süresi</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.primary }]} onPress={handleStartReading}>
          <Ionicons name={action.icon} size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>{action.label}</Text>
        </TouchableOpacity>

        {progress.is_in_library ? (
          <View style={styles.libraryBadge}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={[styles.libraryBadgeText, { color: colors.success }]}>Kütüphanede</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: colors.primary }]}
            onPress={onAddToLibrary}
            disabled={isAddingToLibrary}
          >
            <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
            <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
              {isAddingToLibrary ? 'Ekleniyor...' : 'Kütüphaneye Ekle'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Description */}
      {book.description ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Açıklama</Text>
          <ExpandableText text={book.description} />
        </View>
      ) : null}

      {/* Chapter List */}
      {book.chapters.length > 0 && (
        <ChapterList
          chapters={book.chapters}
          currentChapter={progress.current_chapter}
          isCompleted={progress.is_completed}
        />
      )}

      <View style={{ height: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  cover: {
    width: 160,
    height: 220,
    borderRadius: 12,
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 28,
  },
  author: {
    fontSize: 15,
    marginTop: 4,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Metadata
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 14,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  metaLabel: {
    fontSize: 12,
  },
  metaDivider: {
    width: 1,
    height: 36,
  },
  // Actions
  actions: {
    paddingHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  libraryBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  libraryBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Description
  section: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
  },
  expandBtn: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
});
