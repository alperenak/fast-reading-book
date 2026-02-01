export enum SessionStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

export interface SessionStats {
  words_read: number;
  wpm_average: number;
  wpm_max: number;
  duration_seconds: number;
}

export interface ReadingSession {
  id: string;
  user_id: string;
  book_id: string;
  chapter_id: string;
  start_position: number;
  end_position: number;
  words_read: number;
  wpm_average: number;
  wpm_max: number;
  duration_seconds: number;
  status: SessionStatus;
  created_at: string;
  completed_at?: string;
}
