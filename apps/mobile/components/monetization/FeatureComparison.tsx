import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface Feature {
  label: string;
  free: boolean | string;
  pro: boolean | string;
}

const FEATURES: Feature[] = [
  { label: 'Günlük okuma', free: '1.000 kelime', pro: 'Sınırsız' },
  { label: 'Katalog kitapları', free: 'Sınırlı', pro: 'Tamamı' },
  { label: 'RSVP okuyucu', free: true, pro: true },
  { label: 'PDF/EPUB yükleme', free: false, pro: true },
  { label: 'Gelişmiş istatistikler', free: false, pro: true },
  { label: 'Tema seçenekleri', free: false, pro: true },
  { label: 'Quiz sistemi', free: false, pro: true },
  { label: 'Hız adaptasyonu', free: false, pro: true },
];

function CheckIcon({ value }: { value: boolean | string }) {
  const colors = useSettingsStore((s) => s.colors);
  if (typeof value === 'string') {
    return <Text style={[styles.valueText, { color: colors.textSecondary }]}>{value}</Text>;
  }
  if (value) {
    return <Ionicons name="checkmark-circle" size={20} color={colors.success} />;
  }
  return <Ionicons name="close-circle" size={20} color={colors.border} />;
}

export function FeatureComparison() {
  const colors = useSettingsStore((s) => s.colors);
  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {/* Header */}
      <View style={[styles.headerRow, { backgroundColor: colors.surfaceSecondary, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerCell, styles.featureCol, { color: colors.textSecondary }]} />
        <Text style={[styles.headerCell, styles.planCol, { color: colors.textSecondary }]}>Ücretsiz</Text>
        <Text style={[styles.headerCell, styles.planCol, styles.proHeader, { color: colors.primary }]}>Pro</Text>
      </View>

      {/* Rows */}
      {FEATURES.map((feature, index) => (
        <View
          key={feature.label}
          style={[styles.row, index % 2 === 0 && { backgroundColor: colors.surfaceSecondary }]}
        >
          <Text style={[styles.cellText, styles.featureCol, { color: colors.text }]}>{feature.label}</Text>
          <View style={[styles.cellView, styles.planCol]}>
            <CheckIcon value={feature.free} />
          </View>
          <View style={[styles.cellView, styles.planCol]}>
            <CheckIcon value={feature.pro} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  rowAlt: {},
  headerCell: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  cellText: {
    fontSize: 13,
  },
  cellView: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  featureCol: {
    flex: 2,
    paddingLeft: 14,
  },
  planCol: {
    flex: 1,
    textAlign: 'center',
  },
  proHeader: {
  },
  valueCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
