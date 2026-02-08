import { useState, useCallback } from 'react';
import {
  QuizQuestion,
  QuizAnswer,
  QuizResult,
  loadQuestions,
  selectQuestions,
  checkAnswer,
  calculateScore,
  saveResult,
} from '../lib/quiz/quiz-engine';

type QuizState = 'idle' | 'loading' | 'active' | 'finished' | 'error';

const DEFAULT_QUESTION_COUNT = 5;

export function useQuiz() {
  const [state, setState] = useState<QuizState>('idle');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startQuiz = useCallback(async (bookId: string, questionCount = DEFAULT_QUESTION_COUNT) => {
    setState('loading');
    setError(null);
    setAnswers([]);
    setCurrentIndex(0);
    setResult(null);

    const allQuestions = await loadQuestions(bookId);

    if (allQuestions.length === 0) {
      setError('Bu kitap için quiz sorusu bulunamadı.');
      setState('error');
      return;
    }

    const selected = selectQuestions(allQuestions, questionCount);
    setQuestions(selected);
    setState('active');
  }, []);

  const answerQuestion = useCallback((selectedOptionId: string) => {
    if (currentIndex >= questions.length) return;

    const question = questions[currentIndex];
    const isCorrect = checkAnswer(question, selectedOptionId);

    const answer: QuizAnswer = {
      questionId: question.id,
      selectedOptionId,
      isCorrect,
    };

    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentIndex + 1 >= questions.length) {
      // Quiz finished
      const quizResult = calculateScore(newAnswers);
      setResult(quizResult);
      setState('finished');
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex, questions, answers]);

  const saveQuizResult = useCallback(async (
    userId: string,
    bookId: string,
    sessionId: string | null,
  ): Promise<string | null> => {
    if (!result) return null;
    return saveResult(userId, bookId, sessionId, result);
  }, [result]);

  const resetQuiz = useCallback(() => {
    setState('idle');
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers([]);
    setResult(null);
    setError(null);
  }, []);

  const currentQuestion = questions[currentIndex] ?? null;
  const progress = questions.length > 0 ? (currentIndex + 1) / questions.length : 0;

  return {
    state,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    progress,
    answers,
    result,
    error,
    startQuiz,
    answerQuestion,
    saveQuizResult,
    resetQuiz,
  };
}
