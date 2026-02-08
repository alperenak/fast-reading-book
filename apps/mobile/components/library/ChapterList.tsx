import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

export interface ChapterItem {
  id: string;
  chapter_number: number;
  title: string;
  word_count: number;
}

interface ChapterListProps {
  chapters: ChapterItem[];
  currentChapter: number; // user's current chapter (1-based)
  isCompleted: boolean;
}

function formatWordCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace('.0', '')}k`;
  return count.toString();
}

export function ChapterList({ chapters, currentChapter, isCompleted }: ChapterListProps) {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);

  function handleChapterPress(chapter: ChapterItem) {
    router.push(`/reader/${chapter.id}`);
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Bölümler</Text>
      {chapters.map((chapter) => {
        const isRead = isCompleted || chapter.chapter_number < currentChapter;
        const isCurrent = !isCompleted && chapter.chapter_number === currentChapter;

        return (
          <TouchableOpacity
            key={chapter.id}
            style={[styles.chapterRow, isCurrent && { backgroundColor: colors.primaryLight }]}
            onPress={() => handleChapterPress(chapter)}
            activeOpacity={0.7}
          >
            <View style={[styles.numberCircle, { backgroundColor: colors.border }, isRead && styles.numberCircleRead, isCurrent && { backgroundColor: colors.primary }]}>
              {isRead ? (
                <Ionicons name="checkmark" size={14} color="#fff" />
              ) : (
                <Text style={[styles.numberText, { color: colors.textTertiary }, isCurrent && styles.numberTextCurrent]}>
                  {chapter.chapter_number}
                </Text>
              )}
            </View>

            <View style={styles.chapterInfo}>
              <Text style={[styles.chapterTitle, { color: colors.text }, isCurrent && { color: colors.primary, fontWeight: '600' }]} numberOfLines={1}>
                {chapter.title}
              </Text>
              <Text style={[styles.chapterMeta, { color: colors.textTertiary }]}>
                {formatWordCount(chapter.word_count)} kelime
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  numberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberCircleRead: {
    backgroundColor: '#4CAF50',
  },
  numberText: {
    fontSize: 13,
    fontWeight: '600',
  },
  numberTextCurrent: {
    color: '#fff',
  },
  chapterInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  chapterTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  chapterMeta: {
    fontSize: 12,
  },
});
