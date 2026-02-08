import { StyleSheet, View, Text, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/auth-store';
import { useSettingsStore } from '../../stores/settings-store';
import { useStreak } from '../../hooks/useStreak';
import { StreakDisplay } from '../../components/stats/StreakDisplay';
import { DailyProgress } from '../../components/home/DailyProgress';
import { ContinueReading } from '../../components/home/ContinueReading';
import { DailyRecommendation } from '../../components/home/DailyRecommendation';
import { QuickActions } from '../../components/home/QuickActions';
import { useState, useCallback } from 'react';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

function getDisplayName(user: { user_metadata?: { display_name?: string }; email?: string } | null): string {
  if (!user) return '';
  const name = user.user_metadata?.display_name;
  if (name) return name;
  if (user.email) return user.email.split('@')[0];
  return '';
}

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const colors = useSettingsStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const { streak, isLoading: streakLoading, refresh: refreshStreak } = useStreak(user?.id);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const displayName = getDisplayName(user);
  const greeting = getGreeting();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshStreak();
    setRefreshKey((k) => k + 1); // force child remount to refetch
    setRefreshing(false);
  }, [refreshStreak]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      }
    >
      {/* Greeting */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.text }]}>
          {greeting}{displayName ? `, ${displayName}` : ''} 👋
        </Text>
      </View>

      {/* Streak */}
      {!streakLoading && (
        <StreakDisplay streak={streak} />
      )}

      {/* Daily Progress */}
      {user && (
        <DailyProgress key={`dp-${refreshKey}`} userId={user.id} />
      )}

      {/* Continue Reading */}
      {user && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Okumaya Devam Et</Text>
          <ContinueReading key={`cr-${refreshKey}`} userId={user.id} />
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Hızlı Erişim</Text>
        <QuickActions />
      </View>

      {/* Daily Recommendation */}
      <DailyRecommendation key={`dr-${refreshKey}`} />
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
  header: {
    marginBottom: 4,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
});
