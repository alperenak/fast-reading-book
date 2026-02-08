// Mock supabase to avoid env var requirement
jest.mock('../../supabase', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ data: [], error: null }) }), insert: () => ({ select: () => ({ single: () => ({ data: null, error: null }) }) }) }),
  },
}));

import { selectQuestions, checkAnswer, calculateScore, QuizQuestion, QuizAnswer } from '../quiz-engine';

const mockQuestions: QuizQuestion[] = [
  {
    id: 'q1', book_id: 'b1', question: 'Soru 1?',
    options: [
      { id: 'a', text: 'Yanlış', is_correct: false },
      { id: 'b', text: 'Doğru', is_correct: true },
    ],
    explanation: null,
  },
  {
    id: 'q2', book_id: 'b1', question: 'Soru 2?',
    options: [
      { id: 'a', text: 'Doğru', is_correct: true },
      { id: 'b', text: 'Yanlış', is_correct: false },
    ],
    explanation: null,
  },
  {
    id: 'q3', book_id: 'b1', question: 'Soru 3?',
    options: [
      { id: 'a', text: 'Yanlış', is_correct: false },
      { id: 'b', text: 'Yanlış', is_correct: false },
      { id: 'c', text: 'Doğru', is_correct: true },
    ],
    explanation: 'Açıklama',
  },
  {
    id: 'q4', book_id: 'b1', question: 'Soru 4?',
    options: [
      { id: 'a', text: 'Doğru', is_correct: true },
      { id: 'b', text: 'Yanlış', is_correct: false },
    ],
    explanation: null,
  },
  {
    id: 'q5', book_id: 'b1', question: 'Soru 5?',
    options: [
      { id: 'a', text: 'Yanlış', is_correct: false },
      { id: 'b', text: 'Doğru', is_correct: true },
    ],
    explanation: null,
  },
];

describe('Quiz Engine', () => {
  describe('selectQuestions', () => {
    it('should return all questions if pool is smaller than count', () => {
      const selected = selectQuestions(mockQuestions, 10);
      expect(selected).toHaveLength(5);
    });

    it('should return exact count when pool is larger', () => {
      const selected = selectQuestions(mockQuestions, 3);
      expect(selected).toHaveLength(3);
    });

    it('should return different subsets (randomized)', () => {
      const results = new Set<string>();
      for (let i = 0; i < 20; i++) {
        const selected = selectQuestions(mockQuestions, 3);
        results.add(selected.map(q => q.id).sort().join(','));
      }
      // With 5 questions choosing 3, there are 10 possible combos
      // Running 20 times should produce at least 2 different combos
      expect(results.size).toBeGreaterThanOrEqual(2);
    });

    it('should not mutate original array', () => {
      const original = [...mockQuestions];
      selectQuestions(mockQuestions, 3);
      expect(mockQuestions).toEqual(original);
    });
  });

  describe('checkAnswer', () => {
    it('should return true for correct answer', () => {
      expect(checkAnswer(mockQuestions[0], 'b')).toBe(true);
    });

    it('should return false for incorrect answer', () => {
      expect(checkAnswer(mockQuestions[0], 'a')).toBe(false);
    });

    it('should return false for non-existent option', () => {
      expect(checkAnswer(mockQuestions[0], 'z')).toBe(false);
    });
  });

  describe('calculateScore', () => {
    it('should calculate 100% for all correct', () => {
      const answers: QuizAnswer[] = [
        { questionId: 'q1', selectedOptionId: 'b', isCorrect: true },
        { questionId: 'q2', selectedOptionId: 'a', isCorrect: true },
        { questionId: 'q3', selectedOptionId: 'c', isCorrect: true },
      ];
      const result = calculateScore(answers);
      expect(result.totalQuestions).toBe(3);
      expect(result.correctAnswers).toBe(3);
      expect(result.scorePercentage).toBe(100);
    });

    it('should calculate 0% for all wrong', () => {
      const answers: QuizAnswer[] = [
        { questionId: 'q1', selectedOptionId: 'a', isCorrect: false },
        { questionId: 'q2', selectedOptionId: 'b', isCorrect: false },
      ];
      const result = calculateScore(answers);
      expect(result.correctAnswers).toBe(0);
      expect(result.scorePercentage).toBe(0);
    });

    it('should calculate partial score correctly', () => {
      const answers: QuizAnswer[] = [
        { questionId: 'q1', selectedOptionId: 'b', isCorrect: true },
        { questionId: 'q2', selectedOptionId: 'b', isCorrect: false },
        { questionId: 'q3', selectedOptionId: 'c', isCorrect: true },
        { questionId: 'q4', selectedOptionId: 'b', isCorrect: false },
      ];
      const result = calculateScore(answers);
      expect(result.totalQuestions).toBe(4);
      expect(result.correctAnswers).toBe(2);
      expect(result.scorePercentage).toBe(50);
    });

    it('should return 0% for empty answers', () => {
      const result = calculateScore([]);
      expect(result.scorePercentage).toBe(0);
      expect(result.totalQuestions).toBe(0);
    });

    it('should round score percentage', () => {
      const answers: QuizAnswer[] = [
        { questionId: 'q1', selectedOptionId: 'b', isCorrect: true },
        { questionId: 'q2', selectedOptionId: 'b', isCorrect: false },
        { questionId: 'q3', selectedOptionId: 'c', isCorrect: false },
      ];
      const result = calculateScore(answers);
      // 1/3 = 33.33... -> rounds to 33
      expect(result.scorePercentage).toBe(33);
    });
  });
});
