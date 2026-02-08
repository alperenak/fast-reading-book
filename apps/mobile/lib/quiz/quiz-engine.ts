import { supabase } from '../supabase';

export interface QuizOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface QuizQuestion {
  id: string;
  book_id: string;
  question: string;
  options: QuizOption[];
  explanation: string | null;
}

export interface QuizAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  answers: QuizAnswer[];
}

/**
 * Load all quiz questions for a given book.
 */
export async function loadQuestions(bookId: string): Promise<QuizQuestion[]> {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, book_id, question, options, explanation')
    .eq('book_id', bookId);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    book_id: row.book_id,
    question: row.question,
    options: row.options as QuizOption[],
    explanation: row.explanation,
  }));
}

/**
 * Randomly select `count` questions from the pool.
 * Returns all questions if pool is smaller than count.
 */
export function selectQuestions(allQuestions: QuizQuestion[], count: number): QuizQuestion[] {
  if (allQuestions.length <= count) return [...allQuestions];

  const shuffled = [...allQuestions];
  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
}

/**
 * Check if the selected option is correct.
 */
export function checkAnswer(question: QuizQuestion, selectedOptionId: string): boolean {
  const option = question.options.find((o) => o.id === selectedOptionId);
  return option?.is_correct ?? false;
}

/**
 * Calculate the final quiz score.
 */
export function calculateScore(answers: QuizAnswer[]): QuizResult {
  const totalQuestions = answers.length;
  const correctAnswers = answers.filter((a) => a.isCorrect).length;
  const scorePercentage = totalQuestions > 0
    ? Math.round((correctAnswers / totalQuestions) * 100)
    : 0;

  return {
    totalQuestions,
    correctAnswers,
    scorePercentage,
    answers,
  };
}

/**
 * Save quiz result to Supabase.
 */
export async function saveResult(
  userId: string,
  bookId: string,
  sessionId: string | null,
  result: QuizResult,
): Promise<string | null> {
  const { data, error } = await supabase
    .from('quiz_results')
    .insert({
      user_id: userId,
      book_id: bookId,
      session_id: sessionId,
      total_questions: result.totalQuestions,
      correct_answers: result.correctAnswers,
      score_percentage: result.scorePercentage,
      quiz_type: 'pre_made',
    })
    .select('id')
    .single();

  if (error || !data) return null;
  return data.id;
}
