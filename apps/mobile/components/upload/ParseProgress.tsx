import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface ParseProgressProps {
  fileName: string;
  fileType: string;
  progress: number; // 0-1
  onCancel: () => void;
}

export function ParseProgress({ fileName, fileType, progress, onCancel }: ParseProgressProps) {
  const colors = useSettingsStore((s) => s.colors);
  const percent = Math.round(progress * 100);

  const fileTypeIcon = (): { name: keyof typeof Ionicons.glyphMap; color: string } => {
    switch (fileType.toLowerCase()) {
      case 'pdf': return { name: 'document-text', color: colors.primary };
      case 'epub': return { name: 'book', color: '#28A745' };
      default: return { name: 'reader', color: '#4A90D9' };
    }
  };

  const icon = fileTypeIcon();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.fileInfo}>
          <Ionicons name={icon.name} size={24} color={icon.color} />
          <View style={styles.fileDetails}>
            <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>{fileName}</Text>
            <Text style={[styles.fileType, { color: colors.textSecondary }]}>{fileType.toUpperCase()} dosyası</Text>
          </View>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${percent}%` }]} />
        </View>
        <Text style={[styles.progressText, { color: colors.primary }]}>{percent}%</Text>
      </View>

      <Text style={[styles.statusText, { color: colors.textSecondary }]}>
        {percent < 100 ? 'Dosya işleniyor...' : 'Tamamlandı!'}
      </Text>

      {percent < 100 && (
        <TouchableOpacity style={[styles.cancelButton, { borderTopColor: colors.border }]} onPress={onCancel}>
          <Ionicons name="close-circle-outline" size={18} color={colors.error} />
          <Text style={[styles.cancelText, { color: colors.error }]}>İptal</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
  },
  fileType: {
    fontSize: 13,
    marginTop: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  statusText: {
    fontSize: 13,
    marginBottom: 12,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
