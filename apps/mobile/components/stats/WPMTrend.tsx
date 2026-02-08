import { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useSettingsStore } from '../../stores/settings-store';

interface WPMDataPoint {
  date: string;
  wpmAvg: number;
}

interface WPMTrendProps {
  userId: string;
  calibrationWpm?: number;
}

export function WPMTrend({ userId, calibrationWpm }: WPMTrendProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [dataPoints, setDataPoints] = useState<WPMDataPoint[]>([]);
  const [bestWpm, setBestWpm] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWPMData();
  }, [userId]);

  const fetchWPMData = async () => {
    setIsLoading(true);

    const { data, error } = await supabase
      .from('reading_sessions')
      .select('wpm_average, created_at')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .gt('wpm_average', 0)
      .order('created_at', { ascending: true })
      .limit(30);

    if (!error && data) {
      // Group by date, average the WPM
      const dayMap = new Map<string, number[]>();
      for (const s of data) {
        const day = s.created_at.split('T')[0];
        if (!dayMap.has(day)) dayMap.set(day, []);
        dayMap.get(day)!.push(s.wpm_average);
      }

      const points: WPMDataPoint[] = [];
      let max = 0;
      for (const [date, wpms] of dayMap) {
        const avg = Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length);
        points.push({ date, wpmAvg: avg });
        if (avg > max) max = avg;
      }

      setDataPoints(points);
      setBestWpm(max);
    }

    setIsLoading(false);
  };

  if (isLoading) return null;

  if (dataPoints.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>WPM İlerlemesi</Text>
        <View style={styles.emptyState}>
          <Ionicons name="trending-up-outline" size={36} color={colors.textTertiary} />
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
            Okuma oturumlarınız başladığında WPM trendiniz burada görünecek.
          </Text>
        </View>
      </View>
    );
  }

  const maxWpm = Math.max(...dataPoints.map((d) => d.wpmAvg), calibrationWpm || 0, 1);
  const chartHeight = 120;

  // Recent trend: last 3 sessions vs previous 3
  const recent = dataPoints.slice(-3);
  const previous = dataPoints.slice(-6, -3);
  const recentAvg = recent.length > 0
    ? Math.round(recent.reduce((s, d) => s + d.wpmAvg, 0) / recent.length)
    : 0;
  const prevAvg = previous.length > 0
    ? Math.round(previous.reduce((s, d) => s + d.wpmAvg, 0) / previous.length)
    : 0;
  const trendChange = prevAvg > 0 ? Math.round(((recentAvg - prevAvg) / prevAvg) * 100) : null;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>WPM İlerlemesi</Text>
        {trendChange !== null && (
          <View style={[styles.trendBadge, { backgroundColor: colors.border }]}>
            <Ionicons
              name={trendChange >= 0 ? 'trending-up' : 'trending-down'}
              size={14}
              color={trendChange >= 0 ? '#28A745' : colors.error}
            />
            <Text
              style={[
                styles.trendText,
                { color: trendChange >= 0 ? '#28A745' : colors.error },
              ]}
            >
              {trendChange >= 0 ? '+' : ''}{trendChange}%
            </Text>
          </View>
        )}
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Son Ort.</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>{recentAvg}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>En İyi</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>{bestWpm}</Text>
        </View>
        {calibrationWpm && (
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Başlangıç</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{calibrationWpm}</Text>
          </View>
        )}
      </View>

      {/* Simple line chart */}
      <View style={styles.chartContainer}>
        {/* Calibration baseline */}
        {calibrationWpm && (
          <View
            style={[
              styles.baselineLine,
              { bottom: (calibrationWpm / maxWpm) * chartHeight, borderTopColor: colors.textTertiary },
            ]}
          >
            <Text style={[styles.baselineLabel, { color: colors.textTertiary }]}>{calibrationWpm}</Text>
          </View>
        )}

        <View style={[styles.chartArea, { height: chartHeight }]}>
          {dataPoints.map((point, idx) => {
            const height = (point.wpmAvg / maxWpm) * chartHeight;
            const isBest = point.wpmAvg === bestWpm;
            const barWidth = Math.max(100 / dataPoints.length - 2, 8);

            return (
              <View key={point.date} style={styles.pointColumn}>
                <View
                  style={[
                    styles.pointBar,
                    {
                      height: Math.max(height, 4),
                      backgroundColor: isBest ? colors.primary : '#FFB899',
                      width: barWidth,
                    },
                  ]}
                />
                {isBest && (
                  <Ionicons
                    name="star"
                    size={12}
                    color={colors.primary}
                    style={styles.starIcon}
                  />
                )}
              </View>
            );
          })}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '600',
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
  chartContainer: {
    position: 'relative',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  pointColumn: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
  },
  pointBar: {
    borderRadius: 3,
  },
  starIcon: {
    marginTop: 2,
  },
  baselineLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    zIndex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  baselineLabel: {
    fontSize: 10,
    marginTop: -12,
    marginRight: 2,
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
