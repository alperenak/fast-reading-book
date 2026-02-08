/**
 * Reading Mode System Initialization
 *
 * Call this once at app startup to initialize the reading mode system.
 */

import { readingModeRegistry } from './registry';
import { readingModeEngine } from './engine';
import { registerAllModes } from './modes';

/**
 * Initialize the reading mode system
 *
 * This should be called once during app initialization,
 * typically in your root App component or _layout.tsx
 */
export function initializeReadingModeSystem(): void {
  console.log('[ReadingModeSystem] Initializing...');

  // Step 1: Register all available modes
  registerAllModes();

  // Step 2: Initialize the engine with the registry
  readingModeEngine.initialize(readingModeRegistry);

  // Step 3: Log system state
  const state = readingModeRegistry.exportState();
  console.log('[ReadingModeSystem] Initialization complete');
  console.log(`[ReadingModeSystem] Registered ${state.modeCount} modes across ${Object.keys(state.categories).length} categories`);
  console.log('[ReadingModeSystem] Available modes:', state.modes.map(m => m.name).join(', '));
}

/**
 * Get system health status for debugging
 */
export function getReadingModeSystemStatus() {
  const registryState = readingModeRegistry.exportState();
  const engineState = readingModeEngine.getState();

  return {
    isInitialized: engineState.isInitialized,
    modeCount: registryState.modeCount,
    categories: registryState.categories,
    activeModeId: engineState.activeModeId,
    activeModeName: engineState.activeMode?.metadata.name,
    modes: registryState.modes,
  };
}

/**
 * Reset the system (useful for testing or development)
 */
export function resetReadingModeSystem(): void {
  console.log('[ReadingModeSystem] Resetting...');
  readingModeEngine.destroy();
  readingModeRegistry.clear();
  console.log('[ReadingModeSystem] Reset complete');
}
