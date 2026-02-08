import { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useSettingsStore } from '../../stores/settings-store';

interface DailyProgressProps {
  userId: string;
  dailyGoal?: number; // words per day, default 1000
}

export function DailyProgress({ userId, dailyGoal = 1000 }: DailyProgressProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [wordsToday, setWordsToday] = useState(0);
  const [sessionsToday, setSessionsToday] = useState(0);

  useEffect(() => {
    fetchTodayStats();
  }, [userId]);

  const fetchTodayStats = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('reading_sessions')
      .select('words_read')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`);

    if (data) {
      setWordsToday(data.reduce((sum, s) => sum + (s.words_read || 0), 0));
      setSessionsToday(data.length);
    }
  };

  const progress = Math.min(wordsToday / dailyGoal, 1);
  const percent = Math.round(progress * 100);
  const reachedGoal = progress >= 1;

  // Circular progress dimensions
  const size = 80;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.row}>
        <View style={styles.circleContainer}>
          <View style={{ width: size, height: size }}>
            {/* Background circle */}
            <View style={[styles.circleTrack, { width: size, height: size, borderRadius: size / 2, borderWidth: strokeWidth, borderColor: colors.border }]} />
            {/* We'll use a simple fill approach for RN */}
            <View style={[styles.circleCenter, { width: size - strokeWidth * 2, height: size - strokeWidth * 2, borderRadius: (size - strokeWidth * 2) / 2, backgroundColor: colors.surface }]}>
              {reachedGoal ? (
                <Ionicons name="checkmark-circle" size={28} color={colors.success} />
              ) : (
                <Text style={[styles.percentText, { color: colors.primary }]}>{percent}%</Text>
              )}
            </View>
          </View>
          {/* Progress overlay using absolute positioning */}
          <View
            style={[
              styles.progressArc,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: strokeWidth,
                borderColor: reachedGoal ? colors.success : colors.primary,
                borderRightColor: progress > 0.25 ? (reachedGoal ? colors.success : colors.primary) : 'transparent',
                borderBottomColor: progress > 0.5 ? (reachedGoal ? colors.success : colors.primary) : 'transparent',
                borderLeftColor: progress > 0.75 ? (reachedGoal ? colors.success : colors.primary) : 'transparent',
                transform: [{ rotate: '-90deg' }],
              },
            ]}
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.wordsText, { color: colors.text }]}>
            {wordsToday.toLocaleString('tr-TR')} / {dailyGoal.toLocaleString('tr-TR')}
          </Text>
          <Text style={[styles.label, { color: colors.textSecondary }]}>kelime okundu</Text>
          {sessionsToday > 0 && (
            <Text style={[styles.sessions, { color: colors.textTertiary }]}>
              {sessionsToday} oturum tamamlandı
            </Text>
          )}
          {reachedGoal && (
            <View style={styles.goalBadge}>
              <Ionicons name="trophy" size={12} color={colors.warning} />
              <Text style={styles.goalText}>Günlük hedefe ulaştınız!</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  circleContainer: {
    position: 'relative',
  },
  circleTrack: {
    position: 'absolute',
  },
  progressArc: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  circleCenter: {
    position: 'absolute',
    top: 6, // strokeWidth
    left: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentText: {
    fontSize: 18,
    fontWeight: '700',
  },
  textContainer: {
    flex: 1,
  },
  wordsText: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    marginTop: 2,
  },
  sessions: {
    fontSize: 12,
    marginTop: 4,
  },
  goalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  goalText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F59E0B',
  },
});
