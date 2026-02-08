import { useState, useCallback, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../stores/settings-store';

const PRESETS = [
  { label: 'Yavaş', wpm: 200 },
  { label: 'Normal', wpm: 300 },
  { label: 'Hızlı', wpm: 450 },
  { label: 'Çok Hızlı', wpm: 600 },
];



export interface SpeedSliderProps {
  speed: number;
  onSpeedChange: (wpm: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function SpeedSlider({
  speed,
  onSpeedChange,
  min = 150,
  max = 1200,
  step = 10,
}: SpeedSliderProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [localValue, setLocalValue] = useState(speed);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleValueChange = useCallback(
    (value: number) => {
      setLocalValue(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onSpeedChange(value);
      }, 50);
    },
    [onSpeedChange]
  );

  const handleSlidingComplete = useCallback(
    (value: number) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      onSpeedChange(value);
      setLocalValue(value);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    [onSpeedChange]
  );

  const handlePreset = useCallback(
    (wpm: number) => {
      setLocalValue(wpm);
      onSpeedChange(wpm);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    },
    [onSpeedChange]
  );

  const getTrackColor = (wpm: number): string => {
    if (wpm <= 250) return colors.success;
    if (wpm <= 400) return colors.warning;
    if (wpm <= 600) return '#FF9800';
    return '#F44336';
  };
  const trackColor = getTrackColor(localValue);

  const sliderContent = (large?: boolean) => (
    <View style={large ? styles.overlayContent : undefined}>
      <Text
        style={[styles.wpmDisplay, { color: colors.text }, large && styles.wpmDisplayLarge]}
        accessibilityLabel={`Okuma hızı ${localValue} kelime dakika`}
      >
        {localValue} <Text style={[styles.wpmUnit, { color: colors.textTertiary }]}>WPM</Text>
      </Text>

      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={localValue}
        onValueChange={handleValueChange}
        onSlidingComplete={handleSlidingComplete}
        minimumTrackTintColor={trackColor}
        maximumTrackTintColor="rgba(255,255,255,0.15)"
        thumbTintColor="#fff"
        accessibilityLabel="Okuma hızı"
        accessibilityValue={{ min, max, now: localValue }}
      />

      <View style={styles.rangeRow}>
        <Text style={[styles.rangeText, { color: colors.textSecondary }]}>{min}</Text>
        <Text style={[styles.rangeText, { color: colors.textSecondary }]}>{max}</Text>
      </View>

      <View style={styles.presets}>
        {PRESETS.map((p) => (
          <TouchableOpacity
            key={p.wpm}
            style={[
              styles.presetBtn,
              localValue === p.wpm && { backgroundColor: colors.primary },
            ]}
            onPress={() => handlePreset(p.wpm)}
          >
            <Text
              style={[
                styles.presetLabel,
                localValue === p.wpm && { color: '#fff' },
              ]}
            >
              {p.label}
            </Text>
            <Text
              style={[
                styles.presetWpm,
                localValue === p.wpm && { color: 'rgba(255,255,255,0.8)' },
              ]}
            >
              {p.wpm}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={() => setOverlayVisible(true)}
        style={styles.container}
      >
        {sliderContent()}
      </TouchableOpacity>

      <Modal
        visible={overlayVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOverlayVisible(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setOverlayVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.overlayBox, { backgroundColor: colors.surface }]}>
            <Text style={[styles.overlayTitle, { color: colors.text }]}>Okuma Hızı</Text>
            {sliderContent(true)}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  wpmDisplay: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  wpmDisplayLarge: {
    fontSize: 48,
    marginBottom: 16,
  },
  wpmUnit: {
    fontSize: 14,
    fontWeight: '400',
    },
  slider: {
    width: '100%',
    height: 40,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  rangeText: {
    fontSize: 11,
    },
  presets: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  presetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
  },
  presetBtnActive: {},
  presetLabel: {
    fontSize: 12,
    
    fontWeight: '600',
  },
  
  presetWpm: {
    fontSize: 10,
    marginTop: 2,
  },
  
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  overlayBox: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
  },
  overlayTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  overlayContent: {},
});
