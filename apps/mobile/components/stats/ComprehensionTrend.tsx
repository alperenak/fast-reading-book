import { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useSettingsStore } from '../../stores/settings-store';

interface ComprehensionDataPoint {
  date: string;
  score: number;
}

interface ComprehensionTrendProps {
  userId: string;
}

export function ComprehensionTrend({ userId }: ComprehensionTrendProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [dataPoints, setDataPoints] = useState<ComprehensionDataPoint[]>([]);
  const [averageScore, setAverageScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    setIsLoading(true);

    const { data, error } = await supabase
      .from('quiz_results')
      .select('score_percentage, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(20);

    if (!error && data && data.length > 0) {
      // Group by date
      const dayMap = new Map<string, number[]>();
      for (const r of data) {
        const day = r.created_at.split('T')[0];
        if (!dayMap.has(day)) dayMap.set(day, []);
        dayMap.get(day)!.push(Number(r.score_percentage));
      }

      const points: ComprehensionDataPoint[] = [];
      let totalScore = 0;
      let max = 0;
      let count = 0;

      for (const [date, scores] of dayMap) {
        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        points.push({ date, score: avg });
        totalScore += avg;
        count++;
        if (avg > max) max = avg;
      }

      setDataPoints(points);
      setAverageScore(count > 0 ? Math.round(totalScore / count) : 0);
      setBestScore(max);
    }

    setIsLoading(false);
  };

  if (isLoading) return null;

  if (dataPoints.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Anlama Puanı</Text>
        <View style={styles.emptyState}>
          <Ionicons name="school-outline" size={36} color={colors.textTertiary} />
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
            Quiz çözdüğünüzde anlama puanı trendiniz burada görünecek.
          </Text>
        </View>
      </View>
    );
  }

  const maxScore = 100;
  const chartHeight = 100;

  const scoreColor = (score: number): string => {
    if (score >= 70) return '#28A745';
    if (score >= 40) return colors.warning;
    return colors.error;
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>Anlama Puanı</Text>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Ortalama</Text>
          <Text style={[styles.statValue, { color: scoreColor(averageScore) }]}>
            %{averageScore}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>En İyi</Text>
          <Text style={[styles.statValue, { color: scoreColor(bestScore) }]}>
            %{bestScore}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Quiz Sayısı</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>{dataPoints.length}</Text>
        </View>
      </View>

      {/* Bar chart of scores */}
      <View style={[styles.chartArea, { height: chartHeight }]}>
        {dataPoints.map((point) => {
          const barHeight = (point.score / maxScore) * chartHeight;

          return (
            <View key={point.date} style={styles.barColumn}>
              <Text style={[styles.barLabel, { color: colors.textSecondary }]}>%{point.score}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, 4),
                      backgroundColor: scoreColor(point.score),
                    },
                  ]}
                />
              </View>
              <Text style={[styles.dateLabel, { color: colors.textTertiary }]}>
                {point.date.slice(5).replace('-', '/')}
              </Text>
            </View>
          );
        })}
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  barColumn: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    gap: 3,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  barTrack: {
    width: '60%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: 3,
    minWidth: 16,
  },
  dateLabel: {
    fontSize: 9,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
