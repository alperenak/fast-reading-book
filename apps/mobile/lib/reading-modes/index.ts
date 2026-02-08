/**
 * Reading Modes System
 *
 * Central export point for reading mode engines, types, and utilities.
 * 28 reading modes across 7 categories.
 */

// Core types
export * from './types';

// Registry singleton
export { ReadingModeRegistry, readingModeRegistry } from './registry';

// Engine singleton
export { ReadingModeEngine, readingModeEngine } from './engine';

// Utilities
export * from './utils';

// Initialization
export {
  initializeReadingModeSystem,
  getReadingModeSystemStatus,
  resetReadingModeSystem,
} from './init';

// All mode implementations + registerAllModes
export * from './modes';
