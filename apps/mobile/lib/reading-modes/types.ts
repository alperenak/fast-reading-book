import { RSVPToken } from '@fastread/shared';
import { ReactNode } from 'react';

// ============================================================================
// CORE TYPES
// ============================================================================

/**
 * Reading mode categories for organization
 */
export enum ReadingModeCategory {
  RSVP_VARIANTS = 'rsvp_variants',
  SCROLL_BASED = 'scroll_based',
  TYPOGRAPHY = 'typography',
  EYE_TRAINING = 'eye_training',
  GAMIFIED = 'gamified',
  ACCESSIBILITY = 'accessibility',
  ADVANCED = 'advanced',
}

/**
 * Configuration schema field types for dynamic UI generation
 */
export enum ConfigFieldType {
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  COLOR = 'color',
  SLIDER = 'slider',
  RANGE = 'range',
}

/**
 * Configuration field definition for settings UI
 */
export interface ConfigField {
  key: string;
  label: string;
  type: ConfigFieldType;
  defaultValue: any;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ label: string; value: any }>;
  unit?: string;
  validations?: {
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: RegExp;
  };
}

/**
 * Configuration schema for a reading mode
 */
export interface ConfigSchema {
  fields: ConfigField[];
}

/**
 * Runtime configuration instance
 */
export type ModeConfig = Record<string, any>;

/**
 * Playback state shared across all modes
 */
export interface PlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentIndex: number;
  totalTokens: number;
  speed: number;
  progress: number;
  elapsedTime: number;
}

/**
 * Token rendering context passed to render methods
 */
export interface TokenRenderContext {
  token: RSVPToken;
  index: number;
  tokens: RSVPToken[];
  config: ModeConfig;
  playbackState: PlaybackState;
  windowWidth: number;
  windowHeight: number;
}

/**
 * Mode lifecycle event hooks
 */
export interface ModeLifecycleHooks {
  /**
   * Called when mode is activated and reading session starts
   */
  onStart?: (tokens: RSVPToken[], config: ModeConfig) => void | Promise<void>;

  /**
   * Called when playback is paused
   */
  onPause?: (state: PlaybackState) => void | Promise<void>;

  /**
   * Called when playback resumes from pause
   */
  onResume?: (state: PlaybackState) => void | Promise<void>;

  /**
   * Called when reading session ends or mode is deactivated
   */
  onStop?: (state: PlaybackState) => void | Promise<void>;

  /**
   * Called on every token change during playback
   */
  onTokenChange?: (context: TokenRenderContext) => void | Promise<void>;

  /**
   * Called when speed changes
   */
  onSpeedChange?: (wpm: number, config: ModeConfig) => void | Promise<void>;

  /**
   * Called when seeking to a different position
   */
  onSeek?: (index: number, tokens: RSVPToken[]) => void | Promise<void>;

  /**
   * Called when configuration changes
   */
  onConfigChange?: (newConfig: ModeConfig, oldConfig: ModeConfig) => void | Promise<void>;
}

/**
 * Mode capabilities and features
 */
export interface ModeCapabilities {
  supportsVariableSpeed: boolean;
  supportsSeek: boolean;
  supportsTokenNavigation: boolean;
  requiresGestures: boolean;
  requiresScrollView: boolean;
  supportsMultipleTokens: boolean;
  supportsCustomFonts: boolean;
  supportsTheming: boolean;
  supportsHaptics: boolean;
}

/**
 * Metadata about the reading mode
 */
export interface ModeMetadata {
  id: string;
  name: string;
  description: string;
  category: ReadingModeCategory;
  icon: string; // Ionicons name
  isPremium: boolean;
  isExperimental: boolean;
  version: string;
  author?: string;
  tags?: string[];
}

/**
 * Analytics and tracking for reading modes
 */
export interface ModeAnalytics {
  trackModeActivation?: (modeId: string) => void;
  trackConfigChange?: (modeId: string, config: ModeConfig) => void;
  trackPerformance?: (modeId: string, metrics: { wpm: number; accuracy: number }) => void;
}

// ============================================================================
// CORE INTERFACE
// ============================================================================

/**
 * Base interface that all reading modes must implement
 */
export interface ReadingMode {
  /**
   * Mode metadata
   */
  metadata: ModeMetadata;

  /**
   * Configuration schema for this mode
   */
  configSchema: ConfigSchema;

  /**
   * Mode capabilities
   */
  capabilities: ModeCapabilities;

  /**
   * Lifecycle hooks
   */
  hooks: ModeLifecycleHooks;

  /**
   * Render a token with this mode's visual style
   * Returns a React component or null
   */
  render: (context: TokenRenderContext) => ReactNode;

  /**
   * Optional: Custom validation for configuration
   */
  validateConfig?: (config: ModeConfig) => { valid: boolean; errors?: string[] };

  /**
   * Optional: Transform tokens before rendering (e.g., chunking for multi-word)
   */
  preprocessTokens?: (tokens: RSVPToken[], config: ModeConfig) => RSVPToken[];

  /**
   * Optional: Calculate custom timing for token display
   */
  calculateTokenDuration?: (token: RSVPToken, wpm: number, config: ModeConfig) => number;

  /**
   * Optional: Analytics integration
   */
  analytics?: ModeAnalytics;
}

// ============================================================================
// REGISTRY TYPES
// ============================================================================

/**
 * Mode filter options for querying the registry
 */
export interface ModeFilterOptions {
  category?: ReadingModeCategory;
  isPremium?: boolean;
  isExperimental?: boolean;
  tags?: string[];
  capabilities?: Partial<ModeCapabilities>;
}

/**
 * Mode registry interface
 */
export interface IReadingModeRegistry {
  /**
   * Register a new reading mode
   */
  register(mode: ReadingMode): void;

  /**
   * Unregister a mode by ID
   */
  unregister(modeId: string): void;

  /**
   * Get a mode by ID
   */
  getMode(modeId: string): ReadingMode | undefined;

  /**
   * Get all registered modes
   */
  getAllModes(): ReadingMode[];

  /**
   * Get modes by category
   */
  getModesByCategory(category: ReadingModeCategory): ReadingMode[];

  /**
   * Filter modes by criteria
   */
  filterModes(options: ModeFilterOptions): ReadingMode[];

  /**
   * Check if a mode is registered
   */
  hasMode(modeId: string): boolean;

  /**
   * Get all available categories
   */
  getCategories(): ReadingModeCategory[];
}

// ============================================================================
// ENGINE TYPES
// ============================================================================

/**
 * Engine state
 */
export interface EngineState {
  activeModeId: string | null;
  activeMode: ReadingMode | null;
  currentConfig: ModeConfig;
  isInitialized: boolean;
}

/**
 * Engine event callbacks
 */
export interface EngineCallbacks {
  onModeChange?: (newMode: ReadingMode, oldMode: ReadingMode | null) => void;
  onConfigChange?: (newConfig: ModeConfig, oldConfig: ModeConfig) => void;
  onError?: (error: Error, context: string) => void;
}

/**
 * Reading mode engine interface
 */
export interface IReadingModeEngine {
  /**
   * Initialize the engine with a registry
   */
  initialize(registry: IReadingModeRegistry): void;

  /**
   * Set the active reading mode
   */
  setActiveMode(modeId: string, config?: ModeConfig): Promise<void>;

  /**
   * Get the currently active mode
   */
  getActiveMode(): ReadingMode | null;

  /**
   * Get current mode configuration
   */
  getCurrentConfig(): ModeConfig;

  /**
   * Update configuration for active mode
   */
  updateConfig(config: Partial<ModeConfig>): Promise<void>;

  /**
   * Reset configuration to defaults
   */
  resetConfig(): void;

  /**
   * Get default configuration for a mode
   */
  getDefaultConfig(modeId: string): ModeConfig;

  /**
   * Render current token with active mode
   */
  render(context: TokenRenderContext): ReactNode;

  /**
   * Register engine callbacks
   */
  on(callbacks: EngineCallbacks): void;

  /**
   * Get engine state
   */
  getState(): EngineState;

  /**
   * Cleanup and destroy engine
   */
  destroy(): void;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Mode preview configuration for UI
 */
export interface ModePreviewConfig {
  modeId: string;
  sampleText: string;
  config?: ModeConfig;
  animationDuration?: number;
}

/**
 * Mode comparison metrics
 */
export interface ModeComparisonMetrics {
  modeId: string;
  averageWPM: number;
  comprehensionScore: number;
  userRating: number;
  totalTimeUsed: number;
  lastUsed: Date;
}

/**
 * Quick switch preset
 */
export interface QuickSwitchPreset {
  id: string;
  name: string;
  modeId: string;
  config: ModeConfig;
  icon: string;
}
