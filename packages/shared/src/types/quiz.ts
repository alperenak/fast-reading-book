export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  TRUE_FALSE = 'true_false',
}

export enum QuizType {
  COMPREHENSION = 'comprehension',
  CALIBRATION = 'calibration',
}

export interface QuizOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface QuizQuestion {
  id: string;
  question_text: string;
  question_type: QuestionType;
  options: QuizOption[];
  correct_option_id: string;
  explanation?: string;
}

export interface Quiz {
  id: string;
  book_id: string;
  chapter_id?: string;
  title: string;
  questions: QuizQuestion[];
  quiz_type: QuizType;
}

export interface QuizResult {
  id: string;
  user_id: string;
  book_id: string;
  session_id?: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  quiz_type: QuizType;
  created_at: string;
}
