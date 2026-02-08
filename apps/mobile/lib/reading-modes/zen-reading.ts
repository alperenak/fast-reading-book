/**
 * Zen Reading Mode
 * Minimalist mode with breathing exercises, ambient animations,
 * meditation timer, and single-sentence display with fade transitions
 */

export interface ZenReadingConfig {
  enableBreathingExercise: boolean;
  breathingDuration: number; // seconds before reading
  breathingPattern: 'box' | '478' | 'equal' | 'calm';
  ambientAnimation: 'waves' | 'particles' | 'gradient' | 'none';
  animationIntensity: number; // 0.0-1.0
  sentenceTransition: 'fade' | 'slide' | 'scale' | 'none';
  transitionDuration: number; // milliseconds
  backgroundColor: string;
  textColor: string;
  enableMeditationTimer: boolean;
  meditationDuration: number; // minutes
  enableGentleReminders: boolean;
  reminderInterval: number; // minutes
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  showProgress: boolean;
  enableSoundscape: boolean;
  soundscapeType: 'rain' | 'forest' | 'ocean' | 'white-noise' | 'none';
}

export const DEFAULT_ZEN_CONFIG: ZenReadingConfig = {
  enableBreathingExercise: true,
  breathingDuration: 60,
  breathingPattern: 'box',
  ambientAnimation: 'gradient',
  animationIntensity: 0.3,
  sentenceTransition: 'fade',
  transitionDuration: 300,
  backgroundColor: '#F5F5F0',
  textColor: '#2C3E50',
  enableMeditationTimer: true,
  meditationDuration: 20,
  enableGentleReminders: false,
  reminderInterval: 10,
  fontSize: 24,
  fontFamily: 'serif',
  lineHeight: 1.8,
  showProgress: false,
  enableSoundscape: false,
  soundscapeType: 'none',
};

export interface BreathingPattern {
  name: string;
  phases: Array<{
    action: 'inhale' | 'hold' | 'exhale' | 'pause';
    duration: number; // seconds
    instruction: string;
  }>;
}

export const BREATHING_PATTERNS: Record<string, BreathingPattern> = {
  box: {
    name: 'Box Breathing',
    phases: [
      { action: 'inhale', duration: 4, instruction: 'Breathe in slowly...' },
      { action: 'hold', duration: 4, instruction: 'Hold your breath...' },
      { action: 'exhale', duration: 4, instruction: 'Breathe out slowly...' },
      { action: 'hold', duration: 4, instruction: 'Hold...' },
    ],
  },
  '478': {
    name: '4-7-8 Breathing',
    phases: [
      { action: 'inhale', duration: 4, instruction: 'Breathe in through your nose...' },
      { action: 'hold', duration: 7, instruction: 'Hold your breath...' },
      { action: 'exhale', duration: 8, instruction: 'Exhale slowly through your mouth...' },
    ],
  },
  equal: {
    name: 'Equal Breathing',
    phases: [
      { action: 'inhale', duration: 5, instruction: 'Breathe in...' },
      { action: 'exhale', duration: 5, instruction: 'Breathe out...' },
    ],
  },
  calm: {
    name: 'Calming Breath',
    phases: [
      { action: 'inhale', duration: 4, instruction: 'Breathe in deeply...' },
      { action: 'hold', duration: 2, instruction: 'Pause...' },
      { action: 'exhale', duration: 6, instruction: 'Release tension as you exhale...' },
      { action: 'pause', duration: 2, instruction: 'Rest...' },
    ],
  },
};

export interface ZenState {
  phase: 'breathing' | 'reading' | 'completed' | 'paused';
  currentSentenceIndex: number;
  totalSentences: number;
  elapsedTime: number;
  meditationTimeRemaining: number;
  breathingPhaseIndex: number;
  breathingCycleCount: number;
  currentBreathingAction: string;
  wordsRead: number;
  isTransitioning: boolean;
}

export interface Sentence {
  text: string;
  startTokenIndex: number;
  endTokenIndex: number;
  wordCount: number;
}

export class ZenReadingEngine {
  private config: ZenReadingConfig;
  private state: ZenState;
  private sentences: Sentence[] = [];
  private startTime: number = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private breathingIntervalId: ReturnType<typeof setInterval> | null = null;
  private onStateChange?: (state: ZenState) => void;
  private onBreathingPhaseChange?: (phase: string, instruction: string) => void;
  private onComplete?: () => void;

  constructor(config: Partial<ZenReadingConfig> = {}) {
    this.config = { ...DEFAULT_ZEN_CONFIG, ...config };
    this.state = this.initializeState();
  }

  private initializeState(): ZenState {
    return {
      phase: this.config.enableBreathingExercise ? 'breathing' : 'reading',
      currentSentenceIndex: 0,
      totalSentences: 0,
      elapsedTime: 0,
      meditationTimeRemaining: this.config.meditationDuration * 60,
      breathingPhaseIndex: 0,
      breathingCycleCount: 0,
      currentBreathingAction: 'inhale',
      wordsRead: 0,
      isTransitioning: false,
    };
  }

  // Parse text into sentences
  parseSentences(tokens: Array<{ cleaned_text: string; punctuation_after: string }>): void {
    this.sentences = [];
    let currentSentence: string[] = [];
    let startIndex = 0;

    tokens.forEach((token, idx) => {
      currentSentence.push(token.cleaned_text);

      const isEndOfSentence =
        token.punctuation_after === 'period' ||
        token.punctuation_after === 'question' ||
        token.punctuation_after === 'exclamation' ||
        token.punctuation_after === 'paragraph_break';

      if (isEndOfSentence || idx === tokens.length - 1) {
        if (currentSentence.length > 0) {
          this.sentences.push({
            text: currentSentence.join(' '),
            startTokenIndex: startIndex,
            endTokenIndex: idx,
            wordCount: currentSentence.length,
          });
          currentSentence = [];
          startIndex = idx + 1;
        }
      }
    });

    this.state.totalSentences = this.sentences.length;
  }

  // Start the zen session
  start(onStateChange?: (state: ZenState) => void): void {
    this.onStateChange = onStateChange;
    this.startTime = Date.now();

    if (this.config.enableBreathingExercise) {
      this.startBreathingExercise();
    } else {
      this.startReading();
    }
  }

  private startBreathingExercise(): void {
    this.state.phase = 'breathing';
    this.state.breathingPhaseIndex = 0;
    this.state.breathingCycleCount = 0;

    const pattern = BREATHING_PATTERNS[this.config.breathingPattern];
    if (!pattern) {
      this.startReading();
      return;
    }

    let breathingElapsed = 0;

    this.breathingIntervalId = setInterval(() => {
      breathingElapsed++;

      const currentPhase = pattern.phases[this.state.breathingPhaseIndex];
      const phaseElapsed = breathingElapsed % this.getPatternTotalDuration(pattern);

      let cumulativeDuration = 0;
      for (let i = 0; i < pattern.phases.length; i++) {
        cumulativeDuration += pattern.phases[i].duration;
        if (phaseElapsed < cumulativeDuration) {
          if (this.state.breathingPhaseIndex !== i) {
            this.state.breathingPhaseIndex = i;
            this.state.currentBreathingAction = pattern.phases[i].action;
            this.onBreathingPhaseChange?.(
              pattern.phases[i].action,
              pattern.phases[i].instruction
            );
          }
          break;
        }
      }

      // Check if breathing exercise is complete
      if (breathingElapsed >= this.config.breathingDuration) {
        if (this.breathingIntervalId) {
          clearInterval(this.breathingIntervalId);
          this.breathingIntervalId = null;
        }
        this.startReading();
      }

      this.onStateChange?.(this.state);
    }, 1000);
  }

  private getPatternTotalDuration(pattern: BreathingPattern): number {
    return pattern.phases.reduce((sum, phase) => sum + phase.duration, 0);
  }

  private startReading(): void {
    this.state.phase = 'reading';
    this.state.currentSentenceIndex = 0;

    this.intervalId = setInterval(() => {
      this.state.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);

      if (this.config.enableMeditationTimer) {
        this.state.meditationTimeRemaining = Math.max(
          0,
          this.config.meditationDuration * 60 - this.state.elapsedTime
        );

        if (this.state.meditationTimeRemaining === 0) {
          this.pause();
          this.onComplete?.();
        }
      }

      this.onStateChange?.(this.state);
    }, 1000);
  }

  // Move to next sentence
  nextSentence(): void {
    if (this.state.phase !== 'reading') return;
    if (this.state.currentSentenceIndex >= this.sentences.length - 1) {
      this.complete();
      return;
    }

    this.state.isTransitioning = true;
    setTimeout(() => {
      this.state.currentSentenceIndex++;
      const sentence = this.sentences[this.state.currentSentenceIndex];
      this.state.wordsRead += sentence.wordCount;
      this.state.isTransitioning = false;
      this.onStateChange?.(this.state);
    }, this.config.transitionDuration);

    this.onStateChange?.(this.state);
  }

  // Move to previous sentence
  previousSentence(): void {
    if (this.state.phase !== 'reading') return;
    if (this.state.currentSentenceIndex <= 0) return;

    this.state.isTransitioning = true;
    setTimeout(() => {
      const currentSentence = this.sentences[this.state.currentSentenceIndex];
      this.state.wordsRead -= currentSentence.wordCount;
      this.state.currentSentenceIndex--;
      this.state.isTransitioning = false;
      this.onStateChange?.(this.state);
    }, this.config.transitionDuration);

    this.onStateChange?.(this.state);
  }

  // Pause the session
  pause(): void {
    this.state.phase = 'paused';
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.breathingIntervalId) {
      clearInterval(this.breathingIntervalId);
      this.breathingIntervalId = null;
    }
    this.onStateChange?.(this.state);
  }

  // Resume the session
  resume(): void {
    if (this.state.phase === 'breathing') {
      this.startBreathingExercise();
    } else {
      this.state.phase = 'reading';
      this.startReading();
    }
  }

  // Complete the session
  complete(): void {
    this.state.phase = 'completed';
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.onStateChange?.(this.state);
    this.onComplete?.();
  }

  // Get current sentence
  getCurrentSentence(): Sentence | null {
    return this.sentences[this.state.currentSentenceIndex] || null;
  }

  // Get state
  getState(): ZenState {
    return { ...this.state };
  }

  // Get config
  getConfig(): ZenReadingConfig {
    return { ...this.config };
  }

  // Update config
  updateConfig(config: Partial<ZenReadingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Set callbacks
  onBreathingPhase(callback: (phase: string, instruction: string) => void): void {
    this.onBreathingPhaseChange = callback;
  }

  onSessionComplete(callback: () => void): void {
    this.onComplete = callback;
  }

  // Get progress
  getProgress(): number {
    if (this.state.totalSentences === 0) return 0;
    return (this.state.currentSentenceIndex / this.state.totalSentences) * 100;
  }

  // Get reading statistics
  getStatistics(): {
    wordsRead: number;
    sentencesRead: number;
    timeSpent: number;
    averageWPM: number;
  } {
    const timeInMinutes = this.state.elapsedTime / 60;
    return {
      wordsRead: this.state.wordsRead,
      sentencesRead: this.state.currentSentenceIndex,
      timeSpent: this.state.elapsedTime,
      averageWPM: timeInMinutes > 0 ? Math.round(this.state.wordsRead / timeInMinutes) : 0,
    };
  }

  // Cleanup
  destroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.breathingIntervalId) {
      clearInterval(this.breathingIntervalId);
      this.breathingIntervalId = null;
    }
  }
}

// Ambient animation configurations
export interface AmbientAnimation {
  type: 'waves' | 'particles' | 'gradient' | 'none';
  speed: number;
  colors: string[];
  particleCount?: number;
}

export const AMBIENT_ANIMATIONS: Record<string, AmbientAnimation> = {
  waves: {
    type: 'waves',
    speed: 1,
    colors: ['#E8F4F8', '#B8D8E8', '#88C0D8'],
  },
  particles: {
    type: 'particles',
    speed: 0.5,
    colors: ['#FFE6E6', '#FFD6D6', '#FFC6C6'],
    particleCount: 20,
  },
  gradient: {
    type: 'gradient',
    speed: 0.3,
    colors: ['#F5F5F0', '#E8E8DC', '#DCDCC8'],
  },
  none: {
    type: 'none',
    speed: 0,
    colors: [],
  },
};
