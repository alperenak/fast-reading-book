import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, DEFAULT_RSVP_PARAMS } from '../../stores/settings-store';

const ORP_COLORS = [
  '#FF6B35', '#E53E3E', '#DD6B20', '#D69E2E',
  '#38A169', '#3182CE', '#805AD5', '#D53F8C',
];

interface SliderRowProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onValueChange: (val: number) => void;
  textColor: string;
  descColor: string;
  trackColor: string;
}

function SettingSlider({ label, description, value, min, max, step, suffix, onValueChange, textColor, descColor, trackColor }: SliderRowProps) {
  return (
    <View style={styles.sliderSection}>
      <View style={styles.sliderHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sliderLabel, { color: textColor }]}>{label}</Text>
          <Text style={[styles.sliderDesc, { color: descColor }]}>{description}</Text>
        </View>
        <Text style={styles.sliderValue}>{value.toFixed(step < 1 ? 1 : 0)}{suffix}</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={(v) => onValueChange(Math.round(v / step) * step)}
        minimumTrackTintColor="#FF6B35"
        maximumTrackTintColor={trackColor}
        thumbTintColor="#FF6B35"
      />
    </View>
  );
}

export function RSVPSettings() {
  const rsvpParams = useSettingsStore((s) => s.rsvpParams);
  const setRSVPParams = useSettingsStore((s) => s.setRSVPParams);
  const resetRSVPParams = useSettingsStore((s) => s.resetRSVPParams);
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>RSVP Ayarları</Text>

      {/* ORP Color Picker */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.text }]}>ORP Vurgu Rengi</Text>
        <Text style={[styles.sectionDesc, { color: colors.textTertiary }]}>
          Kelimenin odak noktasını vurgulayan renk
        </Text>
        <View style={styles.colorRow}>
          {ORP_COLORS.map((color) => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorCircle,
                { backgroundColor: color },
                rsvpParams.orpColor === color && styles.colorCircleSelected,
              ]}
              onPress={() => setRSVPParams({ orpColor: color })}
              activeOpacity={0.7}
            >
              {rsvpParams.orpColor === color && (
                <Ionicons name="checkmark" size={16} color="#fff" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Punctuation Delays */}
      <SettingSlider
        label="Virgül Gecikmesi"
        description="Virgülden sonra eklenen bekleme süresi"
        value={rsvpParams.commaDelay}
        min={0.5}
        max={3.0}
        step={0.1}
        suffix="x"
        onValueChange={(v) => setRSVPParams({ commaDelay: v })}
        textColor={colors.text}
        descColor={colors.textTertiary}
        trackColor={colors.border}
      />

      <SettingSlider
        label="Nokta Gecikmesi"
        description="Cümle sonunda eklenen bekleme süresi"
        value={rsvpParams.periodDelay}
        min={0.5}
        max={3.0}
        step={0.1}
        suffix="x"
        onValueChange={(v) => setRSVPParams({ periodDelay: v })}
        textColor={colors.text}
        descColor={colors.textTertiary}
        trackColor={colors.border}
      />

      <SettingSlider
        label="Paragraf Gecikmesi"
        description="Paragraf sonunda eklenen bekleme süresi"
        value={rsvpParams.paragraphDelay}
        min={0.5}
        max={4.0}
        step={0.1}
        suffix="x"
        onValueChange={(v) => setRSVPParams({ paragraphDelay: v })}
        textColor={colors.text}
        descColor={colors.textTertiary}
        trackColor={colors.border}
      />

      {/* Long Word Settings */}
      <SettingSlider
        label="Uzun Kelime Eşiği"
        description="Bu karakter sayısından uzun kelimeler için ek süre verilir"
        value={rsvpParams.longWordThreshold}
        min={6}
        max={20}
        step={1}
        suffix=" harf"
        onValueChange={(v) => setRSVPParams({ longWordThreshold: v })}
        textColor={colors.text}
        descColor={colors.textTertiary}
        trackColor={colors.border}
      />

      <SettingSlider
        label="Uzun Kelime Ek Süresi"
        description="Uzun kelimelere eklenen ek gösterim süresi"
        value={rsvpParams.longWordExtraMs}
        min={0}
        max={200}
        step={10}
        suffix="ms"
        onValueChange={(v) => setRSVPParams({ longWordExtraMs: v })}
        textColor={colors.text}
        descColor={colors.textTertiary}
        trackColor={colors.border}
      />

      {/* Reset Button */}
      <TouchableOpacity
        style={[styles.resetBtn, { borderColor: colors.border }]}
        onPress={resetRSVPParams}
        activeOpacity={0.7}
      >
        <Ionicons name="refresh-outline" size={16} color={colors.textSecondary} />
        <Text style={[styles.resetText, { color: colors.textSecondary }]}>
          Varsayılanlara Sıfırla
        </Text>
      </TouchableOpacity>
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
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorCircleSelected: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderSection: {
    gap: 4,
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sliderDesc: {
    fontSize: 11,
    marginTop: 1,
  },
  sliderValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF6B35',
    minWidth: 50,
    textAlign: 'right',
  },
  slider: {
    height: 36,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
