import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface GoalOption {
  label: string;
  minutes: number;
  words: number;
  description: string;
}

const GOALS: GoalOption[] = [
  { label: '3 dakika', minutes: 3, words: 500, description: 'Hafif başlangıç' },
  { label: '5 dakika', minutes: 5, words: 1000, description: 'Önerilen' },
  { label: '10 dakika', minutes: 10, words: 2000, description: 'Ciddi okuyucu' },
  { label: '20 dakika', minutes: 20, words: 4000, description: 'Profesyonel' },
];

interface GoalSelectorProps {
  selectedGoal: number; // words per day
  onSelect: (words: number) => void;
}

export function GoalSelector({ selectedGoal, onSelect }: GoalSelectorProps) {
  const colors = useSettingsStore((s) => s.colors);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="flag" size={24} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>Günlük Hedefiniz</Text>
      </View>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Her gün ne kadar okumak istiyorsunuz?
      </Text>

      <View style={styles.options}>
        {GOALS.map((goal) => {
          const isSelected = selectedGoal === goal.words;
          return (
            <TouchableOpacity
              key={goal.words}
              style={[styles.option, { borderColor: colors.border, backgroundColor: colors.surface }, isSelected && { borderColor: colors.primary, backgroundColor: colors.primaryLight }]}
              onPress={() => onSelect(goal.words)}
              activeOpacity={0.7}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.radio, { borderColor: colors.border }, isSelected && { borderColor: colors.primary }]}>
                  {isSelected && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                </View>
                <View>
                  <Text style={[styles.optionLabel, { color: colors.text }, isSelected && { color: colors.primary }]}>
                    {goal.label}
                  </Text>
                  <Text style={[styles.optionWords, { color: colors.textTertiary }]}>~{goal.words.toLocaleString('tr-TR')} kelime</Text>
                </View>
              </View>
              {goal.description === 'Önerilen' ? (
                <View style={[styles.recommendedBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.recommendedText}>Önerilen</Text>
                </View>
              ) : (
                <Text style={[styles.optionDesc, { color: colors.textTertiary }]}>{goal.description}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 12,
  },
  options: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,

  },
  optionSelected: {
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionLabelSelected: {
  },
  optionWords: {
    fontSize: 12,
    marginTop: 1,
  },
  optionDesc: {
    fontSize: 12,
  },
  recommendedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recommendedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
});
