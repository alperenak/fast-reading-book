import { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CalibrationResult } from '@fastread/shared';
import type { SpeedCategory } from '../../lib/calibration/calculator';
import { useSettingsStore } from '../../stores/settings-store';

interface CalibrationResultViewProps {
  result: CalibrationResult;
  speedCategory: SpeedCategory;
  tips: string[];
  comprehensionPercent: number;
  saving: boolean;
  onApply: () => void;
  onRetry: () => void;
}

function useCountUp(target: number, durationMs: number = 1200): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / durationMs, 1);
      setValue(Math.round(target * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    tick();
  }, [target, durationMs]);
  return value;
}

export function CalibrationResultView({
  result,
  speedCategory,
  tips,
  comprehensionPercent,
  saving,
  onApply,
  onRetry,
}: CalibrationResultViewProps) {
  const colors = useSettingsStore((s) => s.colors);
  const animatedWPM = useCountUp(result.recommended_wpm);
  const animatedRaw = useCountUp(result.raw_wpm);
  const animatedComp = useCountUp(Math.round(comprehensionPercent));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Ionicons name="trophy" size={48} color={colors.primary} />
      <Text style={[styles.heading, { color: colors.text }]}>Kalibrasyon Tamamlandı!</Text>

      {/* Main WPM */}
      <View style={[styles.mainCard, { backgroundColor: colors.primaryLight }]}>
        <Text style={[styles.mainLabel, { color: colors.textTertiary }]}>Önerilen Hız</Text>
        <Text style={[styles.mainValue, { color: colors.primary }]}>{animatedWPM}</Text>
        <Text style={[styles.mainUnit, { color: colors.textTertiary }]}>KDK (Kelime / Dakika)</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surfaceSecondary }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{animatedRaw}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Ham WPM</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surfaceSecondary }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>%{animatedComp}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Anlama</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surfaceSecondary }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{result.reading_time_seconds}s</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Süre</Text>
        </View>
      </View>

      {/* Speed Category */}
      <View style={[styles.categoryCard, { backgroundColor: colors.surfaceSecondary, borderLeftColor: speedCategory.color }]}>
        <Text style={[styles.categoryLabel, { color: speedCategory.color }]}>
          {speedCategory.label}
        </Text>
        <Text style={[styles.categoryDesc, { color: colors.textSecondary }]}>{speedCategory.description}</Text>
      </View>

      {/* Tips */}
      {tips.length > 0 && (
        <View style={styles.tipsSection}>
          <Text style={[styles.tipsTitle, { color: colors.text }]}>Gelişim Önerileri</Text>
          {tips.map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="bulb-outline" size={16} color="#FF9800" />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>{tip}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <TouchableOpacity
        style={[styles.applyBtn, { backgroundColor: colors.primary }, saving && styles.btnDisabled]}
        onPress={onApply}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="rocket" size={20} color="#fff" />
            <Text style={styles.applyBtnText}>Bu Hızla Başla</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Ionicons name="refresh" size={18} color={colors.textSecondary} />
        <Text style={[styles.retryBtnText, { color: colors.textSecondary }]}>Tekrar Dene</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, alignItems: 'center', paddingBottom: 40 },
  heading: { fontSize: 22, fontWeight: '700', marginTop: 12, marginBottom: 24 },
  mainCard: {
    width: '100%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  mainLabel: { fontSize: 14, marginBottom: 4 },
  mainValue: { fontSize: 56, fontWeight: '800' },
  mainUnit: { fontSize: 13, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20, width: '100%' },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 2 },
  categoryCard: {
    width: '100%',
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 20,
  },
  categoryLabel: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  categoryDesc: { fontSize: 14, lineHeight: 20 },
  tipsSection: { width: '100%', marginBottom: 24 },
  tipsTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20 },
  applyBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 12,
  },
  btnDisabled: { opacity: 0.6 },
  applyBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  retryBtnText: { fontSize: 14, fontWeight: '500' },
});
