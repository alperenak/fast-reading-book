import { supabase } from './supabase';

export interface SessionData {
  userId: string;
  bookId: string;
  chapterId: string | null;
  startPosition: number;
}

export interface SessionStats {
  endPosition: number;
  wordsRead: number;
  wpmAverage: number;
  wpmMax: number;
  durationSeconds: number;
  regressionCount: number;
  pauseCount: number;
}

/**
 * Records reading session metrics and persists to Supabase.
 * Create one instance per reading session.
 */
export class SessionRecorder {
  private sessionId: string | null = null;
  private data: SessionData;
  private startedAt: number;
  private wpmSamples: number[] = [];
  private wpmMax = 0;
  private currentPosition: number;
  private regressionCount = 0;
  private pauseCount = 0;
  private wordsRead = 0;
  private ended = false;

  constructor(data: SessionData) {
    this.data = data;
    this.startedAt = Date.now();
    this.currentPosition = data.startPosition;
  }

  /**
   * Start a new session and insert an 'active' record in Supabase.
   */
  async start(): Promise<string | null> {
    const { data, error } = await supabase
      .from('reading_sessions')
      .insert({
        user_id: this.data.userId,
        book_id: this.data.bookId,
        chapter_id: this.data.chapterId,
        start_position: this.data.startPosition,
        end_position: this.data.startPosition,
        words_read: 0,
        wpm_average: 0,
        wpm_max: 0,
        duration_seconds: 0,
        regression_count: 0,
        pause_count: 0,
        status: 'active',
      })
      .select('id')
      .single();

    if (!error && data) {
      this.sessionId = data.id;
    }
    return this.sessionId;
  }

  /**
   * Update current reading progress and record WPM sample.
   */
  updateProgress(currentPosition: number, currentWPM: number): void {
    if (this.ended) return;

    this.currentPosition = currentPosition;
    this.wordsRead = Math.max(0, currentPosition - this.data.startPosition);

    if (currentWPM > 0) {
      this.wpmSamples.push(currentWPM);
      if (currentWPM > this.wpmMax) {
        this.wpmMax = currentWPM;
      }
    }
  }

  /**
   * Record a regression (backward seek).
   */
  recordRegression(): void {
    if (this.ended) return;
    this.regressionCount++;
  }

  /**
   * Record a pause event.
   */
  recordPause(): void {
    if (this.ended) return;
    this.pauseCount++;
  }

  /**
   * Calculate current session statistics.
   */
  getStats(): SessionStats {
    const durationSeconds = Math.round((Date.now() - this.startedAt) / 1000);
    const wpmAverage =
      this.wpmSamples.length > 0
        ? Math.round(this.wpmSamples.reduce((a, b) => a + b, 0) / this.wpmSamples.length)
        : 0;

    return {
      endPosition: this.currentPosition,
      wordsRead: this.wordsRead,
      wpmAverage,
      wpmMax: this.wpmMax,
      durationSeconds,
      regressionCount: this.regressionCount,
      pauseCount: this.pauseCount,
    };
  }

  /**
   * End the session: compute final stats, update Supabase reading_sessions,
   * and update user_books progress.
   *
   * @param totalWords - Total words in the chapter/book for completion check
   */
  async end(totalWords?: number): Promise<SessionStats> {
    if (this.ended) return this.getStats();
    this.ended = true;

    const stats = this.getStats();

    // Update reading_sessions record
    if (this.sessionId) {
      await supabase
        .from('reading_sessions')
        .update({
          end_position: stats.endPosition,
          words_read: stats.wordsRead,
          wpm_average: stats.wpmAverage,
          wpm_max: stats.wpmMax,
          duration_seconds: stats.durationSeconds,
          regression_count: stats.regressionCount,
          pause_count: stats.pauseCount,
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', this.sessionId);
    }

    // Update user_books progress
    const isCompleted = totalWords ? stats.endPosition >= totalWords : false;

    await supabase
      .from('user_books')
      .update({
        current_position: stats.endPosition,
        last_read_at: new Date().toISOString(),
        ...(isCompleted ? { is_completed: true } : {}),
      })
      .eq('user_id', this.data.userId)
      .eq('book_id', this.data.bookId);

    return stats;
  }

  /** Whether this session has been ended. */
  get isEnded(): boolean {
    return this.ended;
  }

  /** The Supabase session ID, if created. */
  get id(): string | null {
    return this.sessionId;
  }
}
