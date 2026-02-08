import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DailyStats, WeeklySummary } from '../../stores/stats-store';
import { useSettingsStore } from '../../stores/settings-store';

interface ReadingChartProps {
  data: DailyStats[];
  summary: WeeklySummary;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}sn`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}dk`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hrs}sa ${remainMins}dk`;
}

export function ReadingChart({ data, summary }: ReadingChartProps) {
  const colors = useSettingsStore((s) => s.colors);
  const maxWords = Math.max(...data.map((d) => d.wordsRead), 1);

  return (
    <View style={styles.container}>
      {/* Weekly Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.summaryTitle, { color: colors.text }]}>Bu Hafta</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {summary.totalWords.toLocaleString('tr-TR')}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>kelime</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {formatDuration(summary.totalDuration)}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>süre</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Ionicons name="speedometer-outline" size={18} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.text }]}>{summary.averageWpm}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>ort. WPM</Text>
          </View>
        </View>

        {summary.changePercent !== null && (
          <View style={styles.changeRow}>
            <Ionicons
              name={summary.changePercent >= 0 ? 'trending-up' : 'trending-down'}
              size={16}
              color={summary.changePercent >= 0 ? '#28A745' : colors.error}
            />
            <Text
              style={[
                styles.changeText,
                { color: summary.changePercent >= 0 ? '#28A745' : colors.error },
              ]}
            >
              {summary.changePercent >= 0 ? '+' : ''}
              {summary.changePercent}% geçen haftaya göre
            </Text>
          </View>
        )}
      </View>

      {/* Bar Chart */}
      <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>Günlük Okuma</Text>
        <View style={styles.chartArea}>
          {data.map((day) => {
            const barHeight = maxWords > 0 ? (day.wordsRead / maxWords) * 140 : 0;
            const isToday = day.date === new Date().toISOString().split('T')[0];

            return (
              <View key={day.date} style={styles.barColumn}>
                {day.wordsRead > 0 && (
                  <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                    {day.wordsRead >= 1000
                      ? `${(day.wordsRead / 1000).toFixed(1)}k`
                      : day.wordsRead}
                  </Text>
                )}
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max(barHeight, day.wordsRead > 0 ? 4 : 0),
                        backgroundColor: isToday ? colors.primary : '#FFB899',
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.dayLabel, { color: colors.textTertiary }, isToday && { color: colors.primary, fontWeight: "700" }]}>
                  {day.dayLabel}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  // Summary Card
  summaryCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryDivider: {
    width: 1,
    height: 36,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 4,
  },
  changeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Chart Card
  chartCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  chartArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  barTrack: {
    width: '60%',
    height: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minWidth: 20,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: "500",
  },

});
