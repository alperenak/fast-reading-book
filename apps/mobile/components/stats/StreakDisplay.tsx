import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StreakData } from '../../lib/streak-tracker';
import { useSettingsStore } from '../../stores/settings-store';

interface StreakDisplayProps {
  streak: StreakData;
}

export function StreakDisplay({ streak }: StreakDisplayProps) {
  const colors = useSettingsStore((s) => s.colors);
  const { currentStreak, longestStreak } = streak;
  const isActive = currentStreak > 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.mainRow}>
        <View style={[styles.iconContainer, { backgroundColor: colors.surfaceSecondary }, isActive && { backgroundColor: colors.primaryLight }]}>
          <Ionicons
            name="flame"
            size={32}
            color={isActive ? colors.primary : colors.textTertiary}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.streakCount, { color: colors.text }]}>
            {currentStreak} gün
          </Text>
          <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>
            {isActive ? 'üst üste okuma serisi' : 'Bugün henüz okuma yapmadınız'}
          </Text>
        </View>
      </View>

      {longestStreak > 0 && (
        <View style={[styles.bestRow, { borderTopColor: colors.border }]}>
          <Ionicons name="trophy-outline" size={16} color={colors.warning} />
          <Text style={[styles.bestText, { color: colors.textTertiary }]}>
            En uzun seri: {longestStreak} gün
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 12,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textContainer: {
    flex: 1,
  },
  streakCount: {
    fontSize: 28,
    fontWeight: '800',
  },
  streakLabel: {
    fontSize: 14,
    marginTop: 2,
  },
  bestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
  },
  bestText: {
    fontSize: 13,
  },
});
