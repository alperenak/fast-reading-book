import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QuizResult as QuizResultData } from '../../lib/quiz/quiz-engine';
import { useSettingsStore } from '../../stores/settings-store';

interface QuizResultProps {
  result: QuizResultData;
  onRetry: () => void;
  onClose: () => void;
}

export function QuizResult({ result, onRetry, onClose }: QuizResultProps) {
  const colors = useSettingsStore((s) => s.colors);
  const { totalQuestions, correctAnswers, scorePercentage } = result;
  const isGood = scorePercentage >= 70;
  const isMedium = scorePercentage >= 40 && scorePercentage < 70;

  const emoji = isGood ? '🎉' : isMedium ? '👍' : '📚';
  const message = isGood
    ? 'Harika! Metni çok iyi anlamışsın.'
    : isMedium
      ? 'İyi! Biraz daha pratikle daha iyi olabilir.'
      : 'Metni tekrar okumayı deneyin.';

  const scoreColor = isGood ? colors.success : isMedium ? colors.warning : colors.error;

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>

      <View style={[styles.scoreBadge, { backgroundColor: scoreColor }]}>
        <Text style={styles.scoreText}>%{scorePercentage}</Text>
      </View>

      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>

      <View style={[styles.statsRow, { backgroundColor: colors.surfaceSecondary }]}>
        <View style={styles.statItem}>
          <Ionicons name="checkmark-circle" size={24} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.text }]}>{correctAnswers}</Text>
          <Text style={styles.statLabel}>{"Doğru"}</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Ionicons name="close-circle" size={24} color={colors.error} />
          <Text style={[styles.statValue, { color: colors.text }]}>{totalQuestions - correctAnswers}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Yanlış</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Ionicons name="help-circle" size={24} color={colors.textSecondary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{totalQuestions}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={onRetry}>
          <Ionicons name="refresh-outline" size={20} color="#fff" />
          <Text style={styles.retryText}>Tekrar Dene</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={[styles.closeText, { color: colors.textSecondary }]}>Kütüphaneye Dön</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
    paddingTop: 20,
  },
  emoji: {
    fontSize: 48,
  },
  scoreBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  actions: {
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  closeText: {
    fontSize: 15,
  },
});
