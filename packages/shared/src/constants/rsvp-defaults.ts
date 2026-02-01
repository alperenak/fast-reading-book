import { PunctuationType } from '../types/rsvp';

export const MIN_WPM = 100;
export const MAX_WPM = 1200;
export const DEFAULT_WPM = 250;

export const LONG_WORD_THRESHOLD = 10;
export const LONG_WORD_EXTRA_MS_PER_CHAR = 4;

export const MIN_DISPLAY_MS = 50;
export const MAX_DISPLAY_MS = 2000;

export const PUNCTUATION_MULTIPLIERS: Record<PunctuationType, number> = {
  [PunctuationType.NONE]: 1.0,
  [PunctuationType.COMMA]: 1.25,
  [PunctuationType.SEMICOLON]: 1.25,
  [PunctuationType.COLON]: 1.25,
  [PunctuationType.PERIOD]: 1.5,
  [PunctuationType.QUESTION]: 1.5,
  [PunctuationType.EXCLAMATION]: 1.5,
  [PunctuationType.PARAGRAPH_BREAK]: 2.0,
};

export const RSVP_DEFAULTS = {
  MIN_WPM,
  MAX_WPM,
  DEFAULT_WPM,
  LONG_WORD_THRESHOLD,
  LONG_WORD_EXTRA_MS_PER_CHAR,
  MIN_DISPLAY_MS,
  MAX_DISPLAY_MS,
  PUNCTUATION_MULTIPLIERS,
} as const;
