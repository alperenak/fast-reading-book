import { StyleSheet, View, Text } from 'react-native';
import { useSettingsStore } from '../../stores/settings-store';

interface QuizProgressProps {
  current: number; // 0-indexed
  total: number;
}

export function QuizProgress({ current, total }: QuizProgressProps) {
  const colors = useSettingsStore((s) => s.colors);
  const progress = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <View style={styles.container}>
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {current + 1} / {total}
      </Text>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { backgroundColor: colors.primary, width: `${progress}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
