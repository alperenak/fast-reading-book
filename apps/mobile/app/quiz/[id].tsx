import { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuizCard } from '../../components/quiz/QuizCard';
import { QuizProgress } from '../../components/quiz/QuizProgress';
import { QuizResult } from '../../components/quiz/QuizResult';
import { useQuiz } from '../../hooks/useQuiz';
import { useAuthStore } from '../../stores/auth-store';
import { useReaderStore } from '../../stores/reader-store';
import { useSettingsStore } from '../../stores/settings-store';

export default function QuizScreen() {
  const { id: bookId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const activeSessionId = useReaderStore((s) => s.activeSessionId);
  const colors = useSettingsStore((s) => s.colors);

  const {
    state,
    currentQuestion,
    currentIndex,
    totalQuestions,
    result,
    error,
    startQuiz,
    answerQuestion,
    saveQuizResult,
    resetQuiz,
  } = useQuiz();

  useEffect(() => {
    if (bookId) {
      startQuiz(bookId);
    }
  }, [bookId, startQuiz]);

  // Auto-save result when quiz finishes
  useEffect(() => {
    if (state === 'finished' && result && user) {
      saveQuizResult(user.id, bookId!, activeSessionId);
    }
  }, [state, result, user, bookId, activeSessionId, saveQuizResult]);

  const handleRetry = () => {
    resetQuiz();
    if (bookId) startQuiz(bookId);
  };

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/library');
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Anlama Testi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
      >
        {/* Loading */}
        {state === 'loading' && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Sorular yükleniyor...</Text>
          </View>
        )}

        {/* Error */}
        {state === 'error' && (
          <View style={styles.centered}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={handleClose}>
              <Text style={styles.retryBtnText}>Geri Dön</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Active Quiz */}
        {state === 'active' && currentQuestion && (
          <>
            <QuizProgress current={currentIndex} total={totalQuestions} />
            <View style={styles.cardContainer}>
              <QuizCard
                key={currentQuestion.id}
                question={currentQuestion}
                onAnswer={answerQuestion}
              />
            </View>
          </>
        )}

        {/* Result */}
        {state === 'finished' && result && (
          <QuizResult
            result={result}
            onRetry={handleRetry}
            onClose={handleClose}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: 20,
    paddingBottom: 40,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  cardContainer: {
    marginTop: 20,
  },
});
