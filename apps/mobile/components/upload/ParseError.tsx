import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface ParseErrorProps {
  message: string;
  onRetry: () => void;
  onPickDifferent: () => void;
}

export function ParseErrorView({ message, onRetry, onPickDifferent }: ParseErrorProps) {
  const colors = useSettingsStore((s) => s.colors);
  return (
    <View style={[styles.container, { backgroundColor: colors.errorLight, borderColor: colors.errorLight }]}>
      <View style={styles.iconContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error} />
      </View>
      <Text style={[styles.title, { color: colors.error }]}>Dosya İşlenemedi</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.error }]} onPress={onRetry}>
          <Ionicons name="refresh-outline" size={18} color="#fff" />
          <Text style={styles.retryText}>Tekrar Dene</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.differentButton, { backgroundColor: colors.surface, borderColor: colors.primary }]} onPress={onPickDifferent}>
          <Ionicons name="folder-open-outline" size={18} color={colors.primary} />
          <Text style={[styles.differentText, { color: colors.primary }]}>Farklı Dosya Seç</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  iconContainer: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  differentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  differentText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
