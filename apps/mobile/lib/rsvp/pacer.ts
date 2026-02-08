import { RSVPToken, PunctuationType } from '@fastread/shared';
import {
  PUNCTUATION_MULTIPLIERS,
  LONG_WORD_THRESHOLD,
  LONG_WORD_EXTRA_MS_PER_CHAR,
  MIN_DISPLAY_MS,
  MAX_DISPLAY_MS,
} from '@fastread/shared';

export interface PacerConfig {
  punctuationMultipliers?: Partial<Record<PunctuationType, number>>;
  longWordThreshold?: number;
  longWordExtraMsPerChar?: number;
  minDisplayMs?: number;
  maxDisplayMs?: number;
}

export interface TokenTimeline {
  token: RSVPToken;
  duration: number;
  startTime: number;
  endTime: number;
}

export function calculateBaseInterval(wpm: number): number {
  if (wpm <= 0) return 0;
  return 60000 / wpm;
}

export function calculateTokenDuration(
  token: RSVPToken,
  wpm: number,
  config?: PacerConfig
): number {
  const base = calculateBaseInterval(wpm);
  if (base === 0) return 0;

  const multipliers = {
    ...PUNCTUATION_MULTIPLIERS,
    ...config?.punctuationMultipliers,
  };
  const threshold = config?.longWordThreshold ?? LONG_WORD_THRESHOLD;
  const extraMs = config?.longWordExtraMsPerChar ?? LONG_WORD_EXTRA_MS_PER_CHAR;
  const min = config?.minDisplayMs ?? MIN_DISPLAY_MS;
  const max = config?.maxDisplayMs ?? MAX_DISPLAY_MS;

  let duration = base;

  // Apply punctuation multiplier
  const punctMultiplier = multipliers[token.punctuation_after] ?? 1;
  duration *= punctMultiplier;

  // Apply long word extra time
  const charCount = token.metadata.char_count;
  if (charCount > threshold) {
    duration += (charCount - threshold) * extraMs;
  }

  // Clamp to min/max
  return Math.max(min, Math.min(max, Math.round(duration)));
}

export function calculateTimeline(
  tokens: RSVPToken[],
  wpm: number,
  config?: PacerConfig
): TokenTimeline[] {
  if (!tokens.length) return [];

  const timeline: TokenTimeline[] = [];
  let currentTime = 0;

  for (const token of tokens) {
    const duration = calculateTokenDuration(token, wpm, config);
    timeline.push({
      token,
      duration,
      startTime: currentTime,
      endTime: currentTime + duration,
    });
    currentTime += duration;
  }

  return timeline;
}

export function getTotalDuration(timeline: TokenTimeline[]): number {
  if (!timeline.length) return 0;
  return timeline[timeline.length - 1].endTime;
}

export function getEstimatedReadingTime(
  wordCount: number,
  wpm: number
): { minutes: number; seconds: number } {
  if (wpm <= 0 || wordCount <= 0) return { minutes: 0, seconds: 0 };
  const totalSeconds = Math.round((wordCount / wpm) * 60);
  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  };
}
