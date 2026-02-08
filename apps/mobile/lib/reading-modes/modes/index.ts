/**
 * Reading Mode Implementations
 *
 * This directory contains all 28 concrete reading mode implementations.
 * Each mode implements the ReadingMode interface from ../types.ts
 */

// ─── RSVP Variants ───────────────────────────────────────────────────────────
export { SingleWordRSVPMode } from './single-word-rsvp';
export { MultiWordRSVPMode } from './multi-word-rsvp';
export { ChunkedRSVPMode } from './chunked-rsvp';
export { SpritzStyleMode } from './spritz-style';
export { GradientRSVPMode } from './gradient-rsvp';
export { AdaptiveRSVPMode } from './adaptive-rsvp';

// ─── Scroll-Based ────────────────────────────────────────────────────────────
export { ClassicScrollMode } from './classic-scroll';
export { PageTurnMode } from './page-turn';
export { LineFocusMode } from './line-focus';
export { KaraokeHighlightMode } from './karaoke-highlight';

// ─── Typography ──────────────────────────────────────────────────────────────
export { BionicReadingMode } from './bionic-reading';
export { BeeLineReaderMode } from './beeline-reader';
export { FocusSpotMode } from './focus-spot';

// ─── Eye Training ────────────────────────────────────────────────────────────
export { PeripheralVisionMode } from './peripheral-vision';
export { SaccadeTrainingMode } from './saccade-training';
export { MetaGuideMode } from './meta-guide';

// ─── Gamified ────────────────────────────────────────────────────────────────
export { TimedChallenge as TimedChallengeMode } from './timed-challenge';
export { SprintReading as SprintReadingMode } from './sprint-reading';
export { ComprehensionRace as ComprehensionRaceMode } from './comprehension-race';

// ─── Accessibility ───────────────────────────────────────────────────────────
export { DyslexiaFriendly as DyslexiaFriendlyMode } from './dyslexia-friendly';
export { LowVision as LowVisionMode } from './low-vision';
export { ADHDFocus as ADHDFocusMode } from './adhd-focus';
export { MotorAccessible as MotorAccessibleMode } from './motor-accessible';

// ─── Advanced ────────────────────────────────────────────────────────────────
export { SpeedLadder as SpeedLadderMode } from './speed-ladder';
export { ZenReading as ZenReadingMode } from './zen-reading';
export { DualColumn as DualColumnMode } from './dual-column';
export { SmartAutoSwitch as SmartAutoSwitchMode } from './smart-auto-switch';
export { CustomBuilder as CustomBuilderMode } from './custom-builder';

// ─── Registration ────────────────────────────────────────────────────────────
import { readingModeRegistry } from '../registry';
import { ReadingMode } from '../types';

import { SingleWordRSVPMode } from './single-word-rsvp';
import { MultiWordRSVPMode } from './multi-word-rsvp';
import { ChunkedRSVPMode } from './chunked-rsvp';
import { SpritzStyleMode } from './spritz-style';
import { GradientRSVPMode } from './gradient-rsvp';
import { AdaptiveRSVPMode } from './adaptive-rsvp';
import { ClassicScrollMode } from './classic-scroll';
import { PageTurnMode } from './page-turn';
import { LineFocusMode } from './line-focus';
import { KaraokeHighlightMode } from './karaoke-highlight';
import { BionicReadingMode } from './bionic-reading';
import { BeeLineReaderMode } from './beeline-reader';
import { FocusSpotMode } from './focus-spot';
import { PeripheralVisionMode } from './peripheral-vision';
import { SaccadeTrainingMode } from './saccade-training';
import { MetaGuideMode } from './meta-guide';
import { TimedChallenge } from './timed-challenge';
import { SprintReading } from './sprint-reading';
import { ComprehensionRace } from './comprehension-race';
import { DyslexiaFriendly } from './dyslexia-friendly';
import { LowVision } from './low-vision';
import { ADHDFocus } from './adhd-focus';
import { MotorAccessible } from './motor-accessible';
import { SpeedLadder } from './speed-ladder';
import { ZenReading } from './zen-reading';
import { DualColumn } from './dual-column';
import { SmartAutoSwitch } from './smart-auto-switch';
import { CustomBuilder } from './custom-builder';

const ALL_MODES: ReadingMode[] = [
  // RSVP Variants (6)
  SingleWordRSVPMode,
  MultiWordRSVPMode,
  ChunkedRSVPMode,
  SpritzStyleMode,
  GradientRSVPMode,
  AdaptiveRSVPMode,
  // Scroll-Based (4)
  ClassicScrollMode,
  PageTurnMode,
  LineFocusMode,
  KaraokeHighlightMode,
  // Typography (3)
  BionicReadingMode,
  BeeLineReaderMode,
  FocusSpotMode,
  // Eye Training (3)
  PeripheralVisionMode,
  SaccadeTrainingMode,
  MetaGuideMode,
  // Gamified (3)
  TimedChallenge,
  SprintReading,
  ComprehensionRace,
  // Accessibility (4)
  DyslexiaFriendly,
  LowVision,
  ADHDFocus,
  MotorAccessible,
  // Advanced (5)
  SpeedLadder,
  ZenReading,
  DualColumn,
  SmartAutoSwitch,
  CustomBuilder,
];

/**
 * Register all 28 built-in reading modes
 * Call this once at app initialization
 */
export function registerAllModes(): void {
  for (const mode of ALL_MODES) {
    try {
      readingModeRegistry.register(mode);
    } catch (error) {
      console.warn(
        `[RegisterModes] Failed to register ${mode.metadata.id}:`,
        error
      );
    }
  }

  console.log(
    `[RegisterModes] Registered ${readingModeRegistry.getModeCount()} / ${ALL_MODES.length} reading modes`
  );
}
