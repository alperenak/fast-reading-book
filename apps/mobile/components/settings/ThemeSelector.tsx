import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeMode } from '../../constants/theme';
import { useSettingsStore } from '../../stores/settings-store';

interface ThemeOption {
  mode: ThemeMode;
  label: string;
  icon: 'sunny-outline' | 'moon-outline' | 'contrast-outline';
  previewBg: string;
  previewSurface: string;
  previewText: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    mode: 'light',
    label: 'Açık',
    icon: 'sunny-outline',
    previewBg: '#F9F9F9',
    previewSurface: '#FFFFFF',
    previewText: '#1A1A1A',
  },
  {
    mode: 'dark',
    label: 'Koyu',
    icon: 'moon-outline',
    previewBg: '#121212',
    previewSurface: '#1E1E1E',
    previewText: '#E8E8E8',
  },
  {
    mode: 'amoled',
    label: 'AMOLED',
    icon: 'contrast-outline',
    previewBg: '#000000',
    previewSurface: '#0A0A0A',
    previewText: '#E8E8E8',
  },
];

export function ThemeSelector() {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Tema</Text>
      <View style={styles.options}>
        {THEME_OPTIONS.map((option) => {
          const isSelected = themeMode === option.mode;
          return (
            <TouchableOpacity
              key={option.mode}
              style={[
                styles.option,
                { borderColor: isSelected ? '#FF6B35' : colors.border },
                isSelected && styles.optionSelected,
              ]}
              onPress={() => setThemeMode(option.mode)}
              activeOpacity={0.7}
            >
              {/* Preview */}
              <View style={[styles.preview, { backgroundColor: option.previewBg }]}>
                <View style={[styles.previewBar, { backgroundColor: '#FF6B35' }]} />
                <View style={[styles.previewCard, { backgroundColor: option.previewSurface }]}>
                  <View style={[styles.previewLine, { backgroundColor: option.previewText, opacity: 0.7 }]} />
                  <View style={[styles.previewLineShort, { backgroundColor: option.previewText, opacity: 0.3 }]} />
                </View>
              </View>

              {/* Label */}
              <View style={styles.labelRow}>
                <Ionicons
                  name={option.icon}
                  size={16}
                  color={isSelected ? '#FF6B35' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.label,
                    { color: isSelected ? '#FF6B35' : colors.text },
                    isSelected && styles.labelSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </View>

              {isSelected && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark-circle" size={18} color="#FF6B35" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  options: {
    flexDirection: 'row',
    gap: 10,
  },
  option: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  optionSelected: {
    borderColor: '#FF6B35',
  },
  preview: {
    height: 72,
    padding: 8,
    gap: 4,
  },
  previewBar: {
    height: 4,
    borderRadius: 2,
    width: '60%',
  },
  previewCard: {
    flex: 1,
    borderRadius: 4,
    padding: 6,
    gap: 3,
    justifyContent: 'center',
  },
  previewLine: {
    height: 3,
    borderRadius: 1.5,
    width: '80%',
  },
  previewLineShort: {
    height: 3,
    borderRadius: 1.5,
    width: '50%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  labelSelected: {
    fontWeight: '700',
  },
  checkBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
});
