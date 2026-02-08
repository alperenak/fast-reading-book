import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { FontFamily, useSettingsStore } from '../../stores/settings-store';

interface FontOption {
  family: FontFamily;
  label: string;
  style: string; // RN fontFamily value
}

const FONT_OPTIONS: FontOption[] = [
  { family: 'system', label: 'Sistem', style: Platform.OS === 'ios' ? 'System' : 'sans-serif' },
  { family: 'serif', label: 'Serif', style: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  { family: 'sans-serif', label: 'Sans-serif', style: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif' },
  { family: 'monospace', label: 'Monospace', style: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
];

const PREVIEW_TEXT = 'Hızlı okuma, bilgiyi daha verimli işlemenizi sağlar.';

function getFontFamily(family: FontFamily): string | undefined {
  const option = FONT_OPTIONS.find((o) => o.family === family);
  if (!option || family === 'system') return undefined; // system default
  return option.style;
}

export { getFontFamily };

export function FontSettings() {
  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const setFontFamily = useSettingsStore((s) => s.setFontFamily);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const colors = useSettingsStore((s) => s.colors);

  const currentFontStyle = getFontFamily(fontFamily);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Yazı Tipi</Text>

      {/* Font Family Selection */}
      <View style={styles.familyRow}>
        {FONT_OPTIONS.map((option) => {
          const isSelected = fontFamily === option.family;
          return (
            <TouchableOpacity
              key={option.family}
              style={[
                styles.familyOption,
                { borderColor: isSelected ? '#FF6B35' : colors.border },
                isSelected && styles.familyOptionSelected,
              ]}
              onPress={() => setFontFamily(option.family)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.familyLabel,
                  { color: isSelected ? '#FF6B35' : colors.text },
                  isSelected && styles.familyLabelSelected,
                ]}
              >
                {option.label}
              </Text>
              <Text
                style={[
                  styles.familySample,
                  { color: colors.textSecondary },
                  option.family !== 'system' && { fontFamily: option.style },
                ]}
              >
                Aa
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Font Size Slider */}
      <View style={styles.sizeSection}>
        <View style={styles.sizeHeader}>
          <Text style={[styles.sizeLabel, { color: colors.text }]}>Boyut</Text>
          <Text style={[styles.sizeValue, { color: '#FF6B35' }]}>{fontSize}px</Text>
        </View>
        <View style={styles.sliderRow}>
          <Text style={[styles.sliderMin, { color: colors.textTertiary }]}>A</Text>
          <Slider
            style={styles.slider}
            minimumValue={16}
            maximumValue={64}
            step={2}
            value={fontSize}
            onValueChange={(val) => setFontSize(Math.round(val))}
            minimumTrackTintColor="#FF6B35"
            maximumTrackTintColor={colors.border}
            thumbTintColor="#FF6B35"
          />
          <Text style={[styles.sliderMax, { color: colors.textTertiary }]}>A</Text>
        </View>
      </View>

      {/* Live Preview */}
      <View style={[styles.preview, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
        <Text style={[styles.previewLabel, { color: colors.textTertiary }]}>Önizleme</Text>
        <Text
          style={[
            styles.previewText,
            {
              fontSize,
              color: colors.text,
              fontFamily: currentFontStyle,
            },
          ]}
        >
          {PREVIEW_TEXT}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  familyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  familyOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    gap: 4,
  },
  familyOptionSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF8F4',
  },
  familyLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  familyLabelSelected: {
    fontWeight: '700',
  },
  familySample: {
    fontSize: 18,
    fontWeight: '600',
  },
  sizeSection: {
    gap: 8,
  },
  sizeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sizeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sizeValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  sliderMin: {
    fontSize: 12,
    fontWeight: '600',
  },
  sliderMax: {
    fontSize: 20,
    fontWeight: '600',
  },
  preview: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewText: {
    lineHeight: undefined, // let it auto-calculate from fontSize
  },
});
