import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface FilePickerButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function FilePickerButton({ onPress, disabled }: FilePickerButtonProps) {
  const colors = useSettingsStore((s) => s.colors);
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.primaryLight, borderColor: colors.primary }, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.iconRow}>
        <View style={[styles.iconBadge, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="document-text" size={28} color={colors.primary} />
        </View>
        <View style={[styles.iconBadge, { backgroundColor: '#E8F4E8' }]}>
          <Ionicons name="book" size={28} color="#28A745" />
        </View>
        <View style={[styles.iconBadge, { backgroundColor: '#E8EEF4' }]}>
          <Ionicons name="reader" size={28} color="#4A90D9" />
        </View>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>Dosya Seçin</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>PDF, TXT veya EPUB dosyası yükleyin</Text>
      <View style={[styles.browseButton, { backgroundColor: colors.primary }]}>
        <Ionicons name="folder-open-outline" size={18} color="#fff" />
        <Text style={styles.browseText}>Dosya Ara</Text>
      </View>
      <Text style={[styles.sizeNote, { color: colors.textTertiary }]}>Maksimum dosya boyutu: 50MB</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  iconRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  browseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  sizeNote: {
    fontSize: 12,
  },
});
