/**
 * Smart Auto-Switch Mode
 * AI-driven mode that automatically switches between reading modes based on:
 * - Content type (dialogue, action, description)
 * - Reading fatigue detection (via speed variance)
 * - Comprehension checks
 */

import { RSVPToken, PunctuationType } from '@fastread/shared';

export enum ReadingMode {
  RSVP_FAST = 'rsvp_fast',
  LINE_FOCUS = 'line_focus',
  SCROLL = 'scroll',
  RSVP_NORMAL = 'rsvp_normal',
  PAUSE_COMPREHENSION = 'pause_comprehension',
}

export enum ContentType {
  DIALOGUE = 'dialogue',
  ACTION = 'action',
  DESCRIPTION = 'description',
  NORMAL = 'normal',
}

export interface SmartAutoSwitchConfig {
  enableContentDetection: boolean;
  enableFatigueDetection: boolean;
  enableComprehensionChecks: boolean;
  fatigueThreshold: number; // Speed variance threshold (0.2 = 20%)
  comprehensionInterval: number; // Check every N tokens
  modePreferences: {
    dialogue: ReadingMode;
    action: ReadingMode;
    description: ReadingMode;
    normal: ReadingMode;
  };
  speedBoost: {
    action: number; // WPM multiplier for action (1.2 = 20% faster)
    dialogue: number;
    description: number;
  };
}

export const DEFAULT_SMART_AUTO_CONFIG: SmartAutoSwitchConfig = {
  enableContentDetection: true,
  enableFatigueDetection: true,
  enableComprehensionChecks: true,
  fatigueThreshold: 0.25,
  comprehensionInterval: 500, // Every 500 tokens
  modePreferences: {
    dialogue: ReadingMode.LINE_FOCUS,
    action: ReadingMode.RSVP_FAST,
    description: ReadingMode.SCROLL,
    normal: ReadingMode.RSVP_NORMAL,
  },
  speedBoost: {
    action: 1.3,
    dialogue: 1.0,
    description: 0.85,
  },
};

export interface ReadingMetrics {
  avgSpeed: number;
  speedVariance: number;
  lastNSpeeds: number[];
  pauseCount: number;
  rewindCount: number;
  comprehensionScore: number;
}

export interface ModeTransition {
  fromMode: ReadingMode;
  toMode: ReadingMode;
  reason: 'content' | 'fatigue' | 'comprehension' | 'user';
  timestamp: number;
  confidence: number; // 0-1
}

export class SmartAutoSwitchEngine {
  private config: SmartAutoSwitchConfig;
  private currentMode: ReadingMode = ReadingMode.RSVP_NORMAL;
  private metrics: ReadingMetrics = {
    avgSpeed: 0,
    speedVariance: 0,
    lastNSpeeds: [],
    pauseCount: 0,
    rewindCount: 0,
    comprehensionScore: 1.0,
  };
  private transitions: ModeTransition[] = [];
  private tokensSinceCheck = 0;
  private contentTypeHistory: ContentType[] = [];

  constructor(config: Partial<SmartAutoSwitchConfig> = {}) {
    this.config = { ...DEFAULT_SMART_AUTO_CONFIG, ...config };
  }

  // Detect content type from token sequence
  detectContentType(tokens: RSVPToken[], startIndex: number): ContentType {
    const windowSize = 20;
    const window = tokens.slice(startIndex, startIndex + windowSize);
    if (window.length === 0) return ContentType.NORMAL;

    // Dialogue detection: high quote frequency
    const quoteCount = window.filter(t =>
      t.raw_text.includes('"') || t.raw_text.includes('"') || t.raw_text.includes('"')
    ).length;
    if (quoteCount / window.length > 0.3) {
      return ContentType.DIALOGUE;
    }

    // Action detection: short sentences, many periods, dynamic verbs
    const actionVerbs = ['ran', 'jumped', 'rushed', 'grabbed', 'threw', 'hit', 'fell', 'crashed', 'exploded', 'koştu', 'atladı', 'vurdu'];
    const periodCount = window.filter(t =>
      t.punctuation_after === PunctuationType.PERIOD ||
      t.punctuation_after === PunctuationType.EXCLAMATION
    ).length;
    const actionVerbCount = window.filter(t =>
      actionVerbs.some(v => t.cleaned_text.toLowerCase().includes(v))
    ).length;
    const avgSentenceLength = window.length / Math.max(1, periodCount);

    if (periodCount > 3 && avgSentenceLength < 8 && actionVerbCount > 1) {
      return ContentType.ACTION;
    }

    // Description detection: long sentences, many adjectives/commas
    const commaCount = window.filter(t =>
      t.punctuation_after === PunctuationType.COMMA
    ).length;
    const avgWordLength = window.reduce((sum, t) => sum + t.metadata.char_count, 0) / window.length;

    if (commaCount > 3 && avgWordLength > 6) {
      return ContentType.DESCRIPTION;
    }

    return ContentType.NORMAL;
  }

  // Detect reading fatigue from speed variance
  detectFatigue(currentSpeed: number): boolean {
    if (!this.config.enableFatigueDetection) return false;

    this.metrics.lastNSpeeds.push(currentSpeed);
    if (this.metrics.lastNSpeeds.length > 20) {
      this.metrics.lastNSpeeds.shift();
    }

    if (this.metrics.lastNSpeeds.length < 10) return false;

    // Calculate variance
    const avg = this.metrics.lastNSpeeds.reduce((a, b) => a + b, 0) / this.metrics.lastNSpeeds.length;
    const variance = this.metrics.lastNSpeeds.reduce((sum, s) => sum + Math.pow(s - avg, 2), 0) / this.metrics.lastNSpeeds.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / avg;

    this.metrics.avgSpeed = avg;
    this.metrics.speedVariance = coefficientOfVariation;

    return coefficientOfVariation > this.config.fatigueThreshold;
  }

  // Determine optimal mode based on content and state
  determineOptimalMode(
    contentType: ContentType,
    isFatigued: boolean,
    comprehensionScore: number
  ): ReadingMode {
    // If comprehension is low, pause for check
    if (comprehensionScore < 0.6) {
      return ReadingMode.PAUSE_COMPREHENSION;
    }

    // If fatigued, switch to easier mode
    if (isFatigued) {
      return ReadingMode.SCROLL;
    }

    // Otherwise use content-based preference
    return this.config.modePreferences[contentType];
  }

  // Get speed multiplier for current content type
  getSpeedMultiplier(contentType: ContentType): number {
    switch (contentType) {
      case ContentType.ACTION:
        return this.config.speedBoost.action;
      case ContentType.DIALOGUE:
        return this.config.speedBoost.dialogue;
      case ContentType.DESCRIPTION:
        return this.config.speedBoost.description;
      default:
        return 1.0;
    }
  }

  // Update metrics on user action
  onUserAction(action: 'pause' | 'rewind' | 'forward'): void {
    if (action === 'pause') this.metrics.pauseCount++;
    if (action === 'rewind') this.metrics.rewindCount++;
  }

  // Update comprehension score
  updateComprehensionScore(score: number): void {
    this.metrics.comprehensionScore = score;
  }

  // Process token and determine if mode switch is needed
  processToken(
    tokens: RSVPToken[],
    currentIndex: number,
    currentSpeed: number,
    baseWPM: number
  ): {
    shouldSwitch: boolean;
    newMode?: ReadingMode;
    newSpeed?: number;
    contentType: ContentType;
    reason?: string;
  } {
    this.tokensSinceCheck++;

    // Detect content type
    const contentType = this.detectContentType(tokens, currentIndex);
    this.contentTypeHistory.push(contentType);
    if (this.contentTypeHistory.length > 50) {
      this.contentTypeHistory.shift();
    }

    // Detect fatigue
    const isFatigued = this.detectFatigue(currentSpeed);

    // Check if we need comprehension check
    const needsComprehensionCheck =
      this.config.enableComprehensionChecks &&
      this.tokensSinceCheck >= this.config.comprehensionInterval;

    if (needsComprehensionCheck) {
      this.tokensSinceCheck = 0;
    }

    // Determine optimal mode
    const optimalMode = this.determineOptimalMode(
      contentType,
      isFatigued,
      this.metrics.comprehensionScore
    );

    // Check if mode should change
    if (optimalMode !== this.currentMode) {
      const transition: ModeTransition = {
        fromMode: this.currentMode,
        toMode: optimalMode,
        reason: isFatigued ? 'fatigue' : needsComprehensionCheck ? 'comprehension' : 'content',
        timestamp: Date.now(),
        confidence: 0.8,
      };
      this.transitions.push(transition);
      this.currentMode = optimalMode;

      const speedMultiplier = this.getSpeedMultiplier(contentType);
      const newSpeed = Math.round(baseWPM * speedMultiplier);

      return {
        shouldSwitch: true,
        newMode: optimalMode,
        newSpeed,
        contentType,
        reason: transition.reason,
      };
    }

    // Just adjust speed if content type changed
    const speedMultiplier = this.getSpeedMultiplier(contentType);
    const targetSpeed = Math.round(baseWPM * speedMultiplier);

    if (Math.abs(targetSpeed - currentSpeed) > 20) {
      return {
        shouldSwitch: false,
        newSpeed: targetSpeed,
        contentType,
      };
    }

    return {
      shouldSwitch: false,
      contentType,
    };
  }

  getCurrentMode(): ReadingMode {
    return this.currentMode;
  }

  getMetrics(): ReadingMetrics {
    return { ...this.metrics };
  }

  getTransitions(): ModeTransition[] {
    return [...this.transitions];
  }

  reset(): void {
    this.currentMode = ReadingMode.RSVP_NORMAL;
    this.metrics = {
      avgSpeed: 0,
      speedVariance: 0,
      lastNSpeeds: [],
      pauseCount: 0,
      rewindCount: 0,
      comprehensionScore: 1.0,
    };
    this.transitions = [];
    this.tokensSinceCheck = 0;
    this.contentTypeHistory = [];
  }
}
