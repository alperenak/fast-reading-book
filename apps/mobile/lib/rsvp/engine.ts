import { RSVPToken, RSVPState, PunctuationType } from '@fastread/shared';
import { DEFAULT_WPM } from '@fastread/shared';
import { tokenizeText } from './tokenizer';
import { calculateTimeline, TokenTimeline, PacerConfig } from './pacer';

export interface RSVPEngineCallbacks {
  onTokenChange?: (token: RSVPToken, index: number) => void;
  onStateChange?: (state: RSVPState) => void;
  onComplete?: () => void;
  onSpeedChange?: (wpm: number) => void;
}

const SENTENCE_ENDINGS = new Set<PunctuationType>([
  PunctuationType.PERIOD,
  PunctuationType.QUESTION,
  PunctuationType.EXCLAMATION,
  PunctuationType.PARAGRAPH_BREAK,
]);

export class RSVPEngine {
  private tokens: RSVPToken[];
  private timeline: TokenTimeline[];
  private wpm: number;
  private pacerConfig?: PacerConfig;

  private currentIndex = 0;
  private isPlaying = false;
  private isPaused = false;
  private elapsedTime = 0;

  private animFrameId: number | null = null;
  private lastTimestamp = 0;
  private accumulatedTime = 0;

  private callbacks: RSVPEngineCallbacks = {};
  private destroyed = false;

  constructor(text: string, wpm?: number, pacerConfig?: PacerConfig) {
    this.wpm = wpm ?? DEFAULT_WPM;
    this.pacerConfig = pacerConfig;
    this.tokens = tokenizeText(text);
    this.timeline = calculateTimeline(this.tokens, this.wpm, pacerConfig);
  }

  // --- Callback registration ---

  on(callbacks: RSVPEngineCallbacks): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  // --- State ---

  getState(): RSVPState {
    const total = this.tokens.length;
    return {
      current_index: this.currentIndex,
      total_tokens: total,
      is_playing: this.isPlaying,
      is_paused: this.isPaused,
      speed: this.wpm,
      elapsed_time: this.elapsedTime,
      progress: total > 1 ? this.currentIndex / (total - 1) : 0,
    };
  }

  getCurrentToken(): RSVPToken | null {
    return this.tokens[this.currentIndex] ?? null;
  }

  getTokens(): RSVPToken[] {
    return this.tokens;
  }

  getTimeline(): TokenTimeline[] {
    return this.timeline;
  }

  // --- Playback ---

  play(): void {
    if (this.destroyed || this.tokens.length === 0 || this.isPlaying) return;

    // If completed, restart from beginning
    if (this.currentIndex >= this.tokens.length - 1 && !this.isPaused) {
      this.currentIndex = 0;
      this.elapsedTime = 0;
    }

    this.isPlaying = true;
    this.isPaused = false;
    this.accumulatedTime = 0;
    this.lastTimestamp = performance.now();

    this.emitTokenChange();
    this.emitStateChange();
    this.scheduleTick();
  }

  pause(): void {
    if (!this.isPlaying || this.destroyed) return;

    this.isPlaying = false;
    this.isPaused = true;
    this.cancelFrame();
    this.emitStateChange();
  }

  resume(): void {
    if (!this.isPaused || this.destroyed || this.tokens.length === 0) return;

    this.isPlaying = true;
    this.isPaused = false;
    this.lastTimestamp = performance.now();

    this.emitStateChange();
    this.scheduleTick();
  }

  // --- Navigation ---

  forward(count = 1): void {
    if (this.destroyed || this.tokens.length === 0) return;

    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.cancelFrame();

    const newIndex = Math.min(this.currentIndex + count, this.tokens.length - 1);
    if (newIndex !== this.currentIndex) {
      this.currentIndex = newIndex;
      this.accumulatedTime = 0;
      this.emitTokenChange();
    }

    if (wasPlaying) {
      this.lastTimestamp = performance.now();
      this.scheduleTick();
    }
    this.emitStateChange();
  }

  backward(count = 1): void {
    if (this.destroyed || this.tokens.length === 0) return;

    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.cancelFrame();

    const newIndex = Math.max(this.currentIndex - count, 0);
    if (newIndex !== this.currentIndex) {
      this.currentIndex = newIndex;
      this.accumulatedTime = 0;
      this.emitTokenChange();
    }

    if (wasPlaying) {
      this.lastTimestamp = performance.now();
      this.scheduleTick();
    }
    this.emitStateChange();
  }

  skipToNextSentence(): void {
    if (this.destroyed || this.tokens.length === 0) return;

    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.cancelFrame();

    let found = false;
    for (let i = this.currentIndex; i < this.tokens.length - 1; i++) {
      if (SENTENCE_ENDINGS.has(this.tokens[i].punctuation_after)) {
        this.currentIndex = i + 1;
        found = true;
        break;
      }
    }

    if (!found) {
      this.currentIndex = this.tokens.length - 1;
    }

    this.accumulatedTime = 0;
    this.emitTokenChange();

    if (wasPlaying) {
      this.lastTimestamp = performance.now();
      this.scheduleTick();
    }
    this.emitStateChange();
  }

  rewindSentence(): void {
    if (this.destroyed || this.tokens.length === 0) return;

    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.cancelFrame();

    // Walk backwards to find the start of the current or previous sentence
    let found = false;
    for (let i = this.currentIndex - 1; i >= 0; i--) {
      if (SENTENCE_ENDINGS.has(this.tokens[i].punctuation_after)) {
        if (i + 1 === this.currentIndex) {
          // Already at sentence start, find the one before
          for (let j = i - 1; j >= 0; j--) {
            if (SENTENCE_ENDINGS.has(this.tokens[j].punctuation_after)) {
              this.currentIndex = j + 1;
              found = true;
              break;
            }
          }
          if (!found) {
            this.currentIndex = 0;
            found = true;
          }
        } else {
          this.currentIndex = i + 1;
          found = true;
        }
        break;
      }
    }

    if (!found) {
      this.currentIndex = 0;
    }

    this.accumulatedTime = 0;
    this.emitTokenChange();

    if (wasPlaying) {
      this.lastTimestamp = performance.now();
      this.scheduleTick();
    }
    this.emitStateChange();
  }

  rewindWords(count = 5): void {
    this.backward(count);
  }

  // --- Speed ---

  setSpeed(wpm: number): void {
    if (this.destroyed) return;

    this.wpm = wpm;
    this.timeline = calculateTimeline(this.tokens, this.wpm, this.pacerConfig);
    this.accumulatedTime = 0;

    if (this.isPlaying) {
      this.lastTimestamp = performance.now();
    }

    this.callbacks.onSpeedChange?.(wpm);
    this.emitStateChange();
  }

  // --- Seek ---

  seekToPosition(index: number): void {
    if (this.destroyed || this.tokens.length === 0) return;

    const wasPlaying = this.isPlaying;
    if (wasPlaying) this.cancelFrame();

    this.currentIndex = Math.max(0, Math.min(index, this.tokens.length - 1));
    this.accumulatedTime = 0;
    this.emitTokenChange();

    if (wasPlaying) {
      this.lastTimestamp = performance.now();
      this.scheduleTick();
    }
    this.emitStateChange();
  }

  seekToPercentage(percent: number): void {
    if (this.tokens.length === 0) return;
    const index = Math.round((percent / 100) * (this.tokens.length - 1));
    this.seekToPosition(index);
  }

  // --- Cleanup ---

  destroy(): void {
    this.destroyed = true;
    this.cancelFrame();
    this.isPlaying = false;
    this.isPaused = false;
    this.callbacks = {};
  }

  // --- Internal timing loop ---

  private scheduleTick(): void {
    if (!this.isPlaying || this.destroyed) return;

    this.animFrameId = requestAnimationFrame(() => {
      if (!this.isPlaying || this.destroyed) return;

      const now = performance.now();
      const delta = now - this.lastTimestamp;
      this.lastTimestamp = now;
      this.elapsedTime += delta;
      this.accumulatedTime += delta;

      const currentDuration = this.timeline[this.currentIndex]?.duration ?? 0;

      if (this.accumulatedTime >= currentDuration) {
        if (this.currentIndex < this.tokens.length - 1) {
          this.currentIndex++;
          this.accumulatedTime = 0;
          this.emitTokenChange();
          this.emitStateChange();
          this.scheduleTick();
        } else {
          // Reached the end
          this.isPlaying = false;
          this.isPaused = false;
          this.emitStateChange();
          this.callbacks.onComplete?.();
        }
      } else {
        this.scheduleTick();
      }
    });
  }

  private cancelFrame(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private emitTokenChange(): void {
    const token = this.getCurrentToken();
    if (token) {
      this.callbacks.onTokenChange?.(token, this.currentIndex);
    }
  }

  private emitStateChange(): void {
    this.callbacks.onStateChange?.(this.getState());
  }
}
