import { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ReadingChart } from '../../components/stats/ReadingChart';
import { WPMTrend } from '../../components/stats/WPMTrend';
import { ComprehensionTrend } from '../../components/stats/ComprehensionTrend';
import { StreakDisplay } from '../../components/stats/StreakDisplay';
import { useStatsStore } from '../../stores/stats-store';
import { useAuthStore } from '../../stores/auth-store';
import { useSettingsStore } from '../../stores/settings-store';
import { useStreak } from '../../hooks/useStreak';

export default function StatsScreen() {
  const user = useAuthStore((s) => s.user);
  const colors = useSettingsStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const { weeklyData, weeklySummary, isLoading, error, fetchWeeklyStats } = useStatsStore();
  const { streak, isLoading: streakLoading } = useStreak(user?.id);

  useEffect(() => {
    if (user) {
      fetchWeeklyStats(user.id);
    }
  }, [user, fetchWeeklyStats]);

  const handleRefresh = () => {
    if (user) fetchWeeklyStats(user.id);
  };

  const hasData = weeklyData.some((d) => d.wordsRead > 0);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <Text style={[styles.title, { color: colors.text }]}>İstatistikler</Text>

      {isLoading && !weeklyData.length && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      {error && (
        <View style={[styles.errorCard, { backgroundColor: colors.errorLight, borderColor: colors.errorLight }]}>
          <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      )}

      {!isLoading && !hasData && !error && (
        <View style={styles.emptyState}>
          <Ionicons name="bar-chart-outline" size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.textTertiary }]}>Henüz veri yok</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
            Okumaya başladığınızda istatistikleriniz burada görünecek.
          </Text>
        </View>
      )}

      {user && !streakLoading && (
        <StreakDisplay streak={streak} />
      )}

      {weeklyData.length > 0 && (
        <ReadingChart data={weeklyData} summary={weeklySummary} />
      )}

      {user && (
        <View style={{ gap: 16 }}>
          <WPMTrend userId={user.id} />
          <ComprehensionTrend userId={user.id} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
  },
  centered: {
    alignItems: 'center',
    paddingTop: 100,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 14,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
});
