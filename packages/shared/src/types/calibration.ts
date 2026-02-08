export type CalibrationDifficulty = 'easy' | 'medium' | 'hard';

export interface CalibrationOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface CalibrationQuestion {
  id: string;
  question_text: string;
  options: CalibrationOption[];
  correct_option_id: string;
  explanation: string;
}

export interface CalibrationPassage {
  id: string;
  title: string;
  content: string;
  difficulty: CalibrationDifficulty;
  word_count: number;
  questions: CalibrationQuestion[];
  estimated_reading_time_seconds: number;
}

export interface CalibrationResult {
  passage_id: string;
  difficulty: CalibrationDifficulty;
  reading_time_seconds: number;
  words_read: number;
  raw_wpm: number;
  comprehension_score: number;
  recommended_wpm: number;
}
