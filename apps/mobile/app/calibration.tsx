import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CalibrationDifficulty } from '@fastread/shared';
import { useCalibration } from '../hooks/useCalibration';
import { CalibrationPassageView } from '../components/calibration/CalibrationPassageView';
import { CalibrationResultView } from '../components/calibration/CalibrationResultView';
import { useSettingsStore } from '../stores/settings-store';

const STEPS = ['intro', 'reading', 'quiz', 'result'] as const;

const DIFFICULTIES: { value: CalibrationDifficulty; label: string; desc: string; icon: string; color: string }[] = [
  { value: 'easy', label: 'Kolay', desc: 'Günlük konu, kısa cümleler', icon: 'leaf', color: '#4CAF50' },
  { value: 'medium', label: 'Orta', desc: 'Bilimsel konu, teknik terimler', icon: 'flask', color: '#FF9800' },
  { value: 'hard', label: 'Zor', desc: 'Akademik konu, karmaşık cümleler', icon: 'school', color: '#F44336' },
];

export default function CalibrationScreen() {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);
  const cal = useCalibration();

  const stepIndex = STEPS.indexOf(cal.step);

  function handleBack() {
    if (cal.step === 'intro') {
      router.back();
    } else {
      cal.reset();
    }
  }

  async function handleApply() {
    const { error } = await cal.saveAndApply();
    if (error) {
      Alert.alert('Hata', error);
    } else {
      Alert.alert('Başarılı', 'Okuma hızınız güncellendi!', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Kalibrasyon</Text>
        <View style={styles.backBtn} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepRow}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.stepDot,
              { backgroundColor: colors.border },
              i <= stepIndex ? [styles.stepDotActive, { backgroundColor: colors.primary }] : null,
            ]}
          />
        ))}
      </View>

      {/* Step Content */}
      {cal.step === 'intro' && (
        <View style={styles.introContent}>
          <Ionicons name="speedometer-outline" size={56} color={colors.primary} />
          <Text style={[styles.introTitle, { color: colors.text }]}>Okuma Hızını Ölçelim</Text>
          <Text style={[styles.introDesc, { color: colors.textSecondary }]}>
            Bir metin parçası okuyacak ve ardından anlama sorularını cevaplayacaksınız. Bu test, size en uygun okuma hızını belirleyecek.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Zorluk Seçin</Text>
          {DIFFICULTIES.map((d) => (
            <TouchableOpacity
              key={d.value}
              style={[
                styles.diffCard,
                { borderColor: colors.border },
                cal.selectedDifficulty === d.value && { borderColor: d.color, backgroundColor: d.color + '08' },
              ]}
              onPress={() => cal.selectDifficulty(d.value)}
            >
              <Ionicons name={d.icon as any} size={24} color={cal.selectedDifficulty === d.value ? d.color : colors.textTertiary} />
              <View style={styles.diffInfo}>
                <Text style={[styles.diffLabel, { color: colors.text }, cal.selectedDifficulty === d.value && { color: d.color }]}>
                  {d.label}
                </Text>
                <Text style={[styles.diffDesc, { color: colors.textTertiary }]}>{d.desc}</Text>
              </View>
              {cal.selectedDifficulty === d.value && (
                <Ionicons name="checkmark-circle" size={22} color={d.color} />
              )}
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: colors.primary }, !cal.selectedDifficulty && styles.btnDisabled]}
            onPress={cal.startReading}
            disabled={!cal.selectedDifficulty}
          >
            <Text style={styles.startBtnText}>Başla</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {cal.step === 'reading' && cal.passage && (
        <CalibrationPassageView
          passage={cal.passage}
          elapsedSeconds={cal.elapsedSeconds}
          onFinish={cal.finishReading}
        />
      )}

      {cal.step === 'quiz' && cal.passage && (
        <View style={styles.quizContent}>
          <Text style={[styles.quizProgress, { color: colors.textTertiary }]}>
            Soru {cal.currentQuestionIndex + 1} / {cal.passage.questions.length}
          </Text>
          {(() => {
            const q = cal.passage.questions[cal.currentQuestionIndex];
            const currentAnswer = cal.answers.find((a) => a.question_id === q.id);
            return (
              <View style={styles.quizCard}>
                <Text style={[styles.questionText, { color: colors.text }]}>{q.question_text}</Text>
                {q.options.map((opt) => {
                  const selected = currentAnswer?.selected_option_id === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.optionBtn, { borderColor: colors.border }, selected && [styles.optionSelected, { borderColor: colors.primary, backgroundColor: colors.primaryLight }]]}
                      onPress={() => cal.answerQuestion(q.id, opt.id)}
                    >
                      <View style={[styles.optionRadio, { borderColor: colors.border }, selected && [styles.optionRadioSelected, { borderColor: colors.primary }]]}>
                        {selected && <View style={[styles.optionRadioDot, { backgroundColor: colors.primary }]} />}
                      </View>
                      <Text style={[styles.optionText, { color: colors.text }, selected && [styles.optionTextSelected, { color: colors.primary }]]}>
                        {opt.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          })()}

          <TouchableOpacity
            style={[
              styles.nextBtn,
              { backgroundColor: colors.primary },
              !cal.answers.find((a) => a.question_id === cal.passage!.questions[cal.currentQuestionIndex].id) && styles.btnDisabled,
            ]}
            onPress={() => {
              if (cal.currentQuestionIndex < cal.passage!.questions.length - 1) {
                cal.nextQuestion();
              } else {
                cal.submitQuiz();
              }
            }}
            disabled={!cal.answers.find((a) => a.question_id === cal.passage!.questions[cal.currentQuestionIndex].id)}
          >
            <Text style={styles.nextBtnText}>
              {cal.currentQuestionIndex < cal.passage!.questions.length - 1 ? 'Sonraki Soru' : 'Sonuçları Gör'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {cal.step === 'result' && cal.result && cal.speedCategory && (
        <CalibrationResultView
          result={cal.result}
          speedCategory={cal.speedCategory}
          tips={cal.tips}
          comprehensionPercent={cal.comprehensionPercent}
          saving={cal.saving}
          onApply={handleApply}
          onRetry={cal.reset}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '600' },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 12,
  },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepDotActive: { width: 24 },
  introContent: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
  },
  introTitle: { fontSize: 24, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  introDesc: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', alignSelf: 'flex-start', marginBottom: 12 },
  diffCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  diffInfo: { flex: 1 },
  diffLabel: { fontSize: 15, fontWeight: '600' },
  diffDesc: { fontSize: 13, marginTop: 2 },
  startBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
  },
  btnDisabled: { opacity: 0.4 },
  startBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  quizContent: { flex: 1, padding: 24 },
  quizProgress: { fontSize: 14, fontWeight: '500', marginBottom: 16 },
  quizCard: { marginBottom: 24 },
  questionText: { fontSize: 17, fontWeight: '600', lineHeight: 24, marginBottom: 20 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  optionSelected: {},
  optionRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionRadioSelected: {},
  optionRadioDot: { width: 12, height: 12, borderRadius: 6 },
  optionText: { flex: 1, fontSize: 15, lineHeight: 20 },
  optionTextSelected: { fontWeight: '500' },
  nextBtn: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
