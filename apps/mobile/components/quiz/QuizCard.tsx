import { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QuizQuestion } from '../../lib/quiz/quiz-engine';
import { useSettingsStore } from '../../stores/settings-store';

interface QuizCardProps {
  question: QuizQuestion;
  onAnswer: (optionId: string) => void;
}

export function QuizCard({ question, onAnswer }: QuizCardProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const handleSelect = (optionId: string) => {
    if (revealed) return;
    setSelectedId(optionId);
    setRevealed(true);

    // Delay before advancing to next question
    setTimeout(() => {
      onAnswer(optionId);
      setSelectedId(null);
      setRevealed(false);
    }, 1200);
  };

  const getOptionStyle = (optionId: string, isCorrect: boolean) => {
    if (!revealed) {
      return [styles.option, { backgroundColor: colors.surface, borderColor: colors.border }];
    }
    if (isCorrect) {
      return [styles.option, { backgroundColor: colors.surface, borderColor: colors.success }, styles.optionCorrect];
    }
    if (optionId === selectedId && !isCorrect) {
      return [styles.option, { backgroundColor: colors.surface, borderColor: colors.error }, styles.optionWrong];
    }
    return [styles.option, { backgroundColor: colors.surface, borderColor: colors.border }, styles.optionDimmed];
  };

  const getOptionTextStyle = (optionId: string, isCorrect: boolean) => {
    if (!revealed) return [styles.optionText, { color: colors.text }];
    if (isCorrect) return [styles.optionText, { color: colors.success, fontWeight: "600" }];
    if (optionId === selectedId && !isCorrect) return [styles.optionText, { color: colors.error }];
    return [styles.optionText, { color: colors.textTertiary }];
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>

      <View style={styles.optionsContainer}>
        {question.options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={getOptionStyle(option.id, option.is_correct)}
            onPress={() => handleSelect(option.id)}
            activeOpacity={revealed ? 1 : 0.7}
            disabled={revealed}
          >
            <View style={styles.optionContent}>
              <Text style={getOptionTextStyle(option.id, option.is_correct)}>
                {option.text}
              </Text>
              {revealed && option.is_correct && (
                <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              )}
              {revealed && option.id === selectedId && !option.is_correct && (
                <Ionicons name="close-circle" size={22} color={colors.error} />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {revealed && question.explanation && (
        <View style={[styles.explanationContainer, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
          <Text style={[styles.explanationText, { color: colors.textSecondary }]}>{question.explanation}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 10,
  },
  option: {
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optionCorrect: {

  },
  optionWrong: {

  },
  optionDimmed: {
    opacity: 0.5,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  optionTextCorrect: {
    
    fontWeight: '600',
  },
  optionTextWrong: {
  },
  optionTextDimmed: {
  },
  explanationContainer: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
  },
  explanationText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});
