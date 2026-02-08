import { useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Animated } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { UploadedBook, FileType, ProcessingStatus } from '../../stores/library-store';
import { useSettingsStore } from '../../stores/settings-store';

interface UploadCardProps {
  upload: UploadedBook;
  onDelete: (bookId: string) => void;
}

const FILE_TYPE_CONFIG: Record<string, { icon: string; color: string; label: string }> = {
  pdf: { icon: 'document-text', color: '#E53935', label: 'PDF' },
  epub: { icon: 'book', color: '#1E88E5', label: 'EPUB' },
  txt: { icon: 'document', color: '#43A047', label: 'TXT' },
};

const STATUS_CONFIG: Record<ProcessingStatus, { label: string; color: string; bg: string }> = {
  processing: { label: 'İşleniyor', color: '#FF9800', bg: '#FFF3E0' },
  ready: { label: 'Hazır', color: '#4CAF50', bg: '#E8F5E9' },
  error: { label: 'Hata', color: '#F44336', bg: '#FFEBEE' },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatWordCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace('.0', '')}k`;
  return count.toString();
}

export function UploadCard({ upload, onDelete }: UploadCardProps) {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const swipeableRef = useRef<Swipeable>(null);
  const ft = FILE_TYPE_CONFIG[upload.file_type || ''] || FILE_TYPE_CONFIG.txt;
  const status = STATUS_CONFIG[upload.processing_status];

  function handlePress() {
    if (upload.processing_status === 'ready') {
      router.push(`/book/${upload.id}`);
    }
  }

  function handleDelete() {
    swipeableRef.current?.close();
    Alert.alert(
      'Kitabı Sil',
      `"${upload.title}" silinecek. Bu işlem geri alınamaz.`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => onDelete(upload.id) },
      ],
    );
  }

  function renderRightActions(
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity style={styles.deleteAction} onPress={handleDelete}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
          <Text style={styles.deleteText}>Sil</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  }

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      rightThreshold={40}
      overshootRight={false}
    >
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={handlePress}
        activeOpacity={0.7}
        disabled={upload.processing_status !== 'ready'}
      >
        {/* File Type Icon */}
        <View style={[styles.iconContainer, { backgroundColor: ft.color + '15' }]}>
          <Ionicons name={ft.icon as any} size={28} color={ft.color} />
          <Text style={[styles.fileTypeLabel, { color: ft.color }]}>{ft.label}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{upload.title}</Text>
          {upload.author && (
            <Text style={[styles.author, { color: colors.textTertiary }]} numberOfLines={1}>{upload.author}</Text>
          )}

          <View style={styles.metaRow}>
            <Text style={[styles.date, { color: colors.textTertiary }]}>{formatDate(upload.created_at)}</Text>
            {upload.word_count > 0 && (
              <Text style={[styles.wordCount, { color: colors.textTertiary }]}>{formatWordCount(upload.word_count)} kelime</Text>
            )}
          </View>

          {/* Progress bar - only for ready books with progress */}
          {upload.processing_status === 'ready' && upload.progress > 0 && (
            <View style={styles.progressRow}>
              <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
                <View style={[styles.progressFill, { width: `${upload.progress}%`, backgroundColor: colors.primary }]} />
              </View>
              <Text style={[styles.progressText, { color: colors.primary }]}>%{upload.progress}</Text>
            </View>
          )}
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconContainer: {
    width: 56,
    height: 68,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  fileTypeLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  author: {
    fontSize: 13,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  date: {
    fontSize: 12,
  },
  wordCount: {
    fontSize: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  progressBg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  deleteAction: {
    width: 72,
    backgroundColor: '#F44336',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
    marginRight: 12,
  },
  deleteText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
