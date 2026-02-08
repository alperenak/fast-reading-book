/**
 * Speed Ladder Mode
 * Progressively increases WPM over a session with automatic fallback
 * if comprehension drops
 */

export interface SpeedLadderConfig {
  startWPM: number;
  targetWPM: number;
  stepInterval: number; // seconds
  stepIncrement: number; // WPM or percentage
  incrementType: 'absolute' | 'percentage';
  comprehensionThreshold: number; // 0.0-1.0
  fallbackAmount: number; // WPM to reduce on comprehension drop
  maxFallbacks: number;
  enableAutoAdjust: boolean;
  plateauDetection: boolean; // Detect when user plateaus
  plateauDuration: number; // seconds to consider plateau
}

export const DEFAULT_SPEED_LADDER_CONFIG: SpeedLadderConfig = {
  startWPM: 200,
  targetWPM: 500,
  stepInterval: 120, // 2 minutes
  stepIncrement: 10, // 10%
  incrementType: 'percentage',
  comprehensionThreshold: 0.7,
  fallbackAmount: 20,
  maxFallbacks: 3,
  enableAutoAdjust: true,
  plateauDetection: true,
  plateauDuration: 180, // 3 minutes
};

export interface SpeedLadderState {
  currentWPM: number;
  currentStep: number;
  totalSteps: number;
  elapsedTime: number;
  timeToNextStep: number;
  comprehensionScores: number[];
  averageComprehension: number;
  fallbackCount: number;
  isComplete: boolean;
  isPlateau: boolean;
  speedHistory: Array<{ timestamp: number; wpm: number; reason: string }>;
}

export interface ComprehensionCheck {
  timestamp: number;
  score: number;
  wpmAtCheck: number;
  passed: boolean;
}

export class SpeedLadderEngine {
  private config: SpeedLadderConfig;
  private state: SpeedLadderState;
  private startTime: number = 0;
  private lastStepTime: number = 0;
  private comprehensionChecks: ComprehensionCheck[] = [];
  private isRunning: boolean = false;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor(config: Partial<SpeedLadderConfig> = {}) {
    this.config = { ...DEFAULT_SPEED_LADDER_CONFIG, ...config };
    this.state = this.initializeState();
  }

  private initializeState(): SpeedLadderState {
    const totalSteps = this.calculateTotalSteps();
    return {
      currentWPM: this.config.startWPM,
      currentStep: 0,
      totalSteps,
      elapsedTime: 0,
      timeToNextStep: this.config.stepInterval,
      comprehensionScores: [],
      averageComprehension: 1.0,
      fallbackCount: 0,
      isComplete: false,
      isPlateau: false,
      speedHistory: [
        {
          timestamp: 0,
          wpm: this.config.startWPM,
          reason: 'initial',
        },
      ],
    };
  }

  private calculateTotalSteps(): number {
    const wpmDifference = this.config.targetWPM - this.config.startWPM;
    if (this.config.incrementType === 'absolute') {
      return Math.ceil(wpmDifference / this.config.stepIncrement);
    } else {
      let currentWPM = this.config.startWPM;
      let steps = 0;
      while (currentWPM < this.config.targetWPM) {
        currentWPM += currentWPM * (this.config.stepIncrement / 100);
        steps++;
        if (steps > 100) break; // Safety limit
      }
      return steps;
    }
  }

  // Start the ladder
  start(): void {
    if (this.isRunning) return;

    this.startTime = Date.now();
    this.lastStepTime = this.startTime;
    this.isRunning = true;

    // Set up interval to check for step increases
    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000); // Check every second
  }

  // Pause the ladder
  pause(): void {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  // Resume the ladder
  resume(): void {
    if (this.isRunning) return;
    this.start();
  }

  // Stop and reset the ladder
  stop(): void {
    this.pause();
    this.state = this.initializeState();
    this.comprehensionChecks = [];
  }

  private tick(): void {
    if (!this.isRunning) return;

    const now = Date.now();
    this.state.elapsedTime = Math.floor((now - this.startTime) / 1000);
    const timeSinceLastStep = Math.floor((now - this.lastStepTime) / 1000);

    this.state.timeToNextStep = Math.max(0, this.config.stepInterval - timeSinceLastStep);

    // Check if it's time to increase speed
    if (timeSinceLastStep >= this.config.stepInterval) {
      this.increaseSpeed();
      this.lastStepTime = now;
    }

    // Check for plateau
    if (this.config.plateauDetection) {
      this.detectPlateau();
    }
  }

  private increaseSpeed(): void {
    if (this.state.currentWPM >= this.config.targetWPM) {
      this.state.isComplete = true;
      this.pause();
      return;
    }

    if (this.state.fallbackCount >= this.config.maxFallbacks) {
      // Too many fallbacks, stop increasing
      this.state.isComplete = true;
      this.pause();
      return;
    }

    let newWPM: number;
    if (this.config.incrementType === 'absolute') {
      newWPM = this.state.currentWPM + this.config.stepIncrement;
    } else {
      newWPM = Math.round(
        this.state.currentWPM * (1 + this.config.stepIncrement / 100)
      );
    }

    newWPM = Math.min(newWPM, this.config.targetWPM);

    this.state.currentWPM = newWPM;
    this.state.currentStep++;
    this.state.speedHistory.push({
      timestamp: this.state.elapsedTime,
      wpm: newWPM,
      reason: 'step_increase',
    });
  }

  // Submit comprehension check result
  submitComprehensionCheck(score: number): void {
    const check: ComprehensionCheck = {
      timestamp: this.state.elapsedTime,
      score,
      wpmAtCheck: this.state.currentWPM,
      passed: score >= this.config.comprehensionThreshold,
    };

    this.comprehensionChecks.push(check);
    this.state.comprehensionScores.push(score);

    // Keep only last 10 scores
    if (this.state.comprehensionScores.length > 10) {
      this.state.comprehensionScores.shift();
    }

    // Calculate average
    this.state.averageComprehension =
      this.state.comprehensionScores.reduce((a, b) => a + b, 0) /
      this.state.comprehensionScores.length;

    // Check if we need to fall back
    if (!check.passed && this.config.enableAutoAdjust) {
      this.fallbackSpeed();
    }
  }

  private fallbackSpeed(): void {
    if (this.state.fallbackCount >= this.config.maxFallbacks) {
      return;
    }

    const newWPM = Math.max(
      this.config.startWPM,
      this.state.currentWPM - this.config.fallbackAmount
    );

    this.state.currentWPM = newWPM;
    this.state.fallbackCount++;
    this.state.speedHistory.push({
      timestamp: this.state.elapsedTime,
      wpm: newWPM,
      reason: 'comprehension_fallback',
    });

    // Reset step timer to give user time to adjust
    this.lastStepTime = Date.now();
  }

  private detectPlateau(): void {
    if (this.state.speedHistory.length < 3) {
      this.state.isPlateau = false;
      return;
    }

    // Check if speed hasn't changed much in the last plateau duration
    const plateauStartTime = this.state.elapsedTime - this.config.plateauDuration;
    const recentHistory = this.state.speedHistory.filter(
      h => h.timestamp >= plateauStartTime
    );

    if (recentHistory.length < 2) {
      this.state.isPlateau = false;
      return;
    }

    const speeds = recentHistory.map(h => h.wpm);
    const minSpeed = Math.min(...speeds);
    const maxSpeed = Math.max(...speeds);
    const variance = maxSpeed - minSpeed;

    // If variance is less than 5% of current speed, consider it a plateau
    this.state.isPlateau = variance < this.state.currentWPM * 0.05;
  }

  // Manual speed adjustment
  adjustSpeed(wpm: number): void {
    this.state.currentWPM = Math.max(
      this.config.startWPM,
      Math.min(this.config.targetWPM, wpm)
    );
    this.state.speedHistory.push({
      timestamp: this.state.elapsedTime,
      wpm: this.state.currentWPM,
      reason: 'manual_adjustment',
    });
  }

  // Get current state
  getState(): SpeedLadderState {
    return { ...this.state };
  }

  // Get config
  getConfig(): SpeedLadderConfig {
    return { ...this.config };
  }

  // Update config (can only do before starting or while paused)
  updateConfig(config: Partial<SpeedLadderConfig>): void {
    if (this.isRunning) {
      throw new Error('Cannot update config while ladder is running');
    }
    this.config = { ...this.config, ...config };
    this.state = this.initializeState();
  }

  // Get progress percentage
  getProgress(): number {
    if (this.state.totalSteps === 0) return 100;
    return Math.min(100, (this.state.currentStep / this.state.totalSteps) * 100);
  }

  // Get estimated time remaining
  getEstimatedTimeRemaining(): number {
    const remainingSteps = this.state.totalSteps - this.state.currentStep;
    return remainingSteps * this.config.stepInterval;
  }

  // Get comprehension check history
  getComprehensionHistory(): ComprehensionCheck[] {
    return [...this.comprehensionChecks];
  }

  // Get recommended next WPM based on comprehension
  getRecommendedWPM(): number {
    if (this.state.averageComprehension >= 0.8) {
      // Comprehension is good, can increase faster
      return Math.round(this.state.currentWPM * 1.15);
    } else if (this.state.averageComprehension >= 0.7) {
      // Normal increase
      return Math.round(this.state.currentWPM * 1.1);
    } else {
      // Slow increase
      return Math.round(this.state.currentWPM * 1.05);
    }
  }

  // Export session data for analysis
  exportSession(): {
    config: SpeedLadderConfig;
    state: SpeedLadderState;
    comprehensionHistory: ComprehensionCheck[];
  } {
    return {
      config: this.getConfig(),
      state: this.getState(),
      comprehensionHistory: this.getComprehensionHistory(),
    };
  }
}
