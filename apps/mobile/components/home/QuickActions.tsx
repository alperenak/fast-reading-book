import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '../../stores/settings-store';

export function QuickActions() {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push('/upload')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
        </View>
        <Text style={[styles.label, { color: colors.text }]}>Dosya Yükle</Text>
        <Text style={[styles.sublabel, { color: colors.textTertiary }]}>PDF, EPUB, TXT</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push('/(tabs)/library')}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: '#E8F5E9' }]}>
          <Ionicons name="library-outline" size={24} color={colors.success} />
        </View>
        <Text style={[styles.label, { color: colors.text }]}>Kataloğu Keşfet</Text>
        <Text style={[styles.sublabel, { color: colors.textTertiary }]}>Hazır kitaplar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  sublabel: {
    fontSize: 11,
  },
});
