import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CalibrationPassage } from '@fastread/shared';
import { useSettingsStore } from '../../stores/settings-store';

interface CalibrationPassageViewProps {
  passage: CalibrationPassage;
  elapsedSeconds: number;
  onFinish: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  easy: { label: 'Kolay', color: '#4CAF50' },
  medium: { label: 'Orta', color: '#FF9800' },
  hard: { label: 'Zor', color: '#F44336' },
};

export function CalibrationPassageView({ passage, elapsedSeconds, onFinish }: CalibrationPassageViewProps) {
  const colors = useSettingsStore((s) => s.colors);
  const diff = DIFFICULTY_LABELS[passage.difficulty] || DIFFICULTY_LABELS.easy;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: diff.color + '20' }]}>
          <Text style={[styles.badgeText, { color: diff.color }]}>{diff.label}</Text>
        </View>
        <View style={[styles.timer, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="time-outline" size={18} color={colors.primary} />
          <Text style={[styles.timerText, { color: colors.primary }]}>{formatTime(elapsedSeconds)}</Text>
        </View>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{passage.title}</Text>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.content, { color: colors.text }]}>{passage.content}</Text>
      </ScrollView>

      <TouchableOpacity style={[styles.finishBtn, { backgroundColor: colors.primary }]} onPress={onFinish}>
        <Ionicons name="checkmark-circle" size={22} color="#fff" />
        <Text style={styles.finishBtnText}>Okudum, Devam Et</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { fontSize: 13, fontWeight: '600' },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  timerText: { fontSize: 16, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },
  content: { fontSize: 17, lineHeight: 28 },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 16,
  },
  finishBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
