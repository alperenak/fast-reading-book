import { ReactNode } from 'react';
import {
  ReadingMode,
  IReadingModeEngine,
  IReadingModeRegistry,
  ModeConfig,
  EngineState,
  EngineCallbacks,
  TokenRenderContext,
  ConfigFieldType,
} from './types';
import { RSVPEngine } from '../rsvp/engine';
import { RSVPToken } from '@fastread/shared';

/**
 * Reading Mode Engine
 *
 * Orchestrates the active reading mode, manages configuration,
 * and integrates with the existing RSVP engine.
 */
export class ReadingModeEngine implements IReadingModeEngine {
  private registry: IReadingModeRegistry | null = null;
  private activeMode: ReadingMode | null = null;
  private activeModeId: string | null = null;
  private currentConfig: ModeConfig = {};
  private callbacks: EngineCallbacks = {};
  private isInitialized = false;

  // Integration with RSVP engine
  private rsvpEngine: RSVPEngine | null = null;

  constructor() {
    // Engine starts uninitialized
  }

  /**
   * Initialize the engine with a registry
   */
  public initialize(registry: IReadingModeRegistry): void {
    if (this.isInitialized) {
      console.warn('[ReadingModeEngine] Already initialized');
      return;
    }

    this.registry = registry;
    this.isInitialized = true;
    console.log('[ReadingModeEngine] Initialized');
  }

  /**
   * Set the active reading mode
   */
  public async setActiveMode(modeId: string, config?: ModeConfig): Promise<void> {
    this.ensureInitialized();

    const mode = this.registry!.getMode(modeId);
    if (!mode) {
      throw new Error(`[ReadingModeEngine] Mode "${modeId}" not found in registry`);
    }

    const oldMode = this.activeMode;

    // Stop current mode if active
    if (this.activeMode) {
      try {
        await this.activeMode.hooks.onStop?.({
          isPlaying: false,
          isPaused: false,
          currentIndex: 0,
          totalTokens: 0,
          speed: 0,
          progress: 0,
          elapsedTime: 0,
        });
      } catch (error) {
        this.handleError(error as Error, 'onStop hook');
      }
    }

    // Set new mode
    this.activeMode = mode;
    this.activeModeId = modeId;

    // Set configuration
    if (config) {
      this.currentConfig = this.validateAndMergeConfig(mode, config);
    } else {
      this.currentConfig = this.getDefaultConfig(modeId);
    }

    // Notify callbacks
    this.callbacks.onModeChange?.(mode, oldMode);
    this.callbacks.onConfigChange?.(this.currentConfig, {});

    console.log(`[ReadingModeEngine] Active mode set to: ${modeId}`);
  }

  /**
   * Get the currently active mode
   */
  public getActiveMode(): ReadingMode | null {
    return this.activeMode;
  }

  /**
   * Get current mode configuration
   */
  public getCurrentConfig(): ModeConfig {
    return { ...this.currentConfig };
  }

  /**
   * Update configuration for active mode
   */
  public async updateConfig(config: Partial<ModeConfig>): Promise<void> {
    if (!this.activeMode) {
      throw new Error('[ReadingModeEngine] No active mode to update config for');
    }

    const oldConfig = { ...this.currentConfig };
    const newConfig = { ...this.currentConfig, ...config };

    // Validate merged config
    const validatedConfig = this.validateAndMergeConfig(this.activeMode, newConfig);

    // Update config
    this.currentConfig = validatedConfig;

    // Notify mode
    try {
      await this.activeMode.hooks.onConfigChange?.(validatedConfig, oldConfig);
    } catch (error) {
      this.handleError(error as Error, 'onConfigChange hook');
    }

    // Notify callbacks
    this.callbacks.onConfigChange?.(validatedConfig, oldConfig);

    console.log('[ReadingModeEngine] Configuration updated', validatedConfig);
  }

  /**
   * Reset configuration to defaults
   */
  public resetConfig(): void {
    if (!this.activeMode) {
      console.warn('[ReadingModeEngine] No active mode to reset config for');
      return;
    }

    const defaultConfig = this.getDefaultConfig(this.activeMode.metadata.id);
    const oldConfig = { ...this.currentConfig };

    this.currentConfig = defaultConfig;

    // Notify callbacks
    this.callbacks.onConfigChange?.(defaultConfig, oldConfig);

    console.log('[ReadingModeEngine] Configuration reset to defaults');
  }

  /**
   * Get default configuration for a mode
   */
  public getDefaultConfig(modeId: string): ModeConfig {
    this.ensureInitialized();

    const mode = this.registry!.getMode(modeId);
    if (!mode) {
      throw new Error(`[ReadingModeEngine] Mode "${modeId}" not found`);
    }

    const defaultConfig: ModeConfig = {};
    mode.configSchema.fields.forEach((field) => {
      defaultConfig[field.key] = field.defaultValue;
    });

    return defaultConfig;
  }

  /**
   * Render current token with active mode
   */
  public render(context: TokenRenderContext): ReactNode {
    if (!this.activeMode) {
      console.warn('[ReadingModeEngine] No active mode to render');
      return null;
    }

    try {
      return this.activeMode.render(context);
    } catch (error) {
      this.handleError(error as Error, 'render');
      return null;
    }
  }

  /**
   * Register engine callbacks
   */
  public on(callbacks: EngineCallbacks): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  /**
   * Get engine state
   */
  public getState(): EngineState {
    return {
      activeModeId: this.activeModeId,
      activeMode: this.activeMode,
      currentConfig: { ...this.currentConfig },
      isInitialized: this.isInitialized,
    };
  }

  /**
   * Cleanup and destroy engine
   */
  public destroy(): void {
    if (this.activeMode) {
      try {
        this.activeMode.hooks.onStop?.({
          isPlaying: false,
          isPaused: false,
          currentIndex: 0,
          totalTokens: 0,
          speed: 0,
          progress: 0,
          elapsedTime: 0,
        });
      } catch (error) {
        this.handleError(error as Error, 'onStop hook during destroy');
      }
    }

    this.activeMode = null;
    this.activeModeId = null;
    this.currentConfig = {};
    this.callbacks = {};
    this.rsvpEngine = null;
    this.isInitialized = false;

    console.log('[ReadingModeEngine] Destroyed');
  }

  // ============================================================================
  // RSVP ENGINE INTEGRATION
  // ============================================================================

  /**
   * Integrate with RSVP engine for playback control
   */
  public integrateRSVPEngine(rsvpEngine: RSVPEngine): void {
    this.rsvpEngine = rsvpEngine;

    // Hook into RSVP engine events
    rsvpEngine.on({
      onTokenChange: async (token, index) => {
        if (this.activeMode?.hooks.onTokenChange) {
          try {
            await this.activeMode.hooks.onTokenChange({
              token,
              index,
              tokens: rsvpEngine.getTokens(),
              config: this.currentConfig,
              playbackState: this.mapRSVPStateToPlaybackState(rsvpEngine),
              windowWidth: 0, // Will be provided by component
              windowHeight: 0, // Will be provided by component
            });
          } catch (error) {
            this.handleError(error as Error, 'onTokenChange hook');
          }
        }
      },
      onStateChange: async (state) => {
        // Handle state changes if needed
      },
      onSpeedChange: async (wpm) => {
        if (this.activeMode?.hooks.onSpeedChange) {
          try {
            await this.activeMode.hooks.onSpeedChange(wpm, this.currentConfig);
          } catch (error) {
            this.handleError(error as Error, 'onSpeedChange hook');
          }
        }
      },
    });
  }

  /**
   * Trigger mode lifecycle hooks for RSVP playback
   */
  public async triggerPlaybackStart(tokens: RSVPToken[]): Promise<void> {
    if (this.activeMode?.hooks.onStart) {
      try {
        await this.activeMode.hooks.onStart(tokens, this.currentConfig);
      } catch (error) {
        this.handleError(error as Error, 'onStart hook');
      }
    }
  }

  public async triggerPlaybackPause(): Promise<void> {
    if (this.activeMode?.hooks.onPause && this.rsvpEngine) {
      try {
        await this.activeMode.hooks.onPause(
          this.mapRSVPStateToPlaybackState(this.rsvpEngine)
        );
      } catch (error) {
        this.handleError(error as Error, 'onPause hook');
      }
    }
  }

  public async triggerPlaybackResume(): Promise<void> {
    if (this.activeMode?.hooks.onResume && this.rsvpEngine) {
      try {
        await this.activeMode.hooks.onResume(
          this.mapRSVPStateToPlaybackState(this.rsvpEngine)
        );
      } catch (error) {
        this.handleError(error as Error, 'onResume hook');
      }
    }
  }

  public async triggerPlaybackStop(): Promise<void> {
    if (this.activeMode?.hooks.onStop && this.rsvpEngine) {
      try {
        await this.activeMode.hooks.onStop(
          this.mapRSVPStateToPlaybackState(this.rsvpEngine)
        );
      } catch (error) {
        this.handleError(error as Error, 'onStop hook');
      }
    }
  }

  public async triggerSeek(index: number, tokens: RSVPToken[]): Promise<void> {
    if (this.activeMode?.hooks.onSeek) {
      try {
        await this.activeMode.hooks.onSeek(index, tokens);
      } catch (error) {
        this.handleError(error as Error, 'onSeek hook');
      }
    }
  }

  // ============================================================================
  // PRIVATE HELPERS
  // ============================================================================

  private ensureInitialized(): void {
    if (!this.isInitialized || !this.registry) {
      throw new Error('[ReadingModeEngine] Engine not initialized. Call initialize() first.');
    }
  }

  private validateAndMergeConfig(mode: ReadingMode, config: ModeConfig): ModeConfig {
    const validatedConfig: ModeConfig = {};

    // Start with defaults
    mode.configSchema.fields.forEach((field) => {
      validatedConfig[field.key] = field.defaultValue;
    });

    // Merge and validate provided config
    mode.configSchema.fields.forEach((field) => {
      if (config[field.key] !== undefined) {
        const value = config[field.key];

        // Type-specific validation
        switch (field.type) {
          case ConfigFieldType.NUMBER:
          case ConfigFieldType.SLIDER:
            if (typeof value === 'number') {
              const min = field.min ?? -Infinity;
              const max = field.max ?? Infinity;
              validatedConfig[field.key] = Math.max(min, Math.min(max, value));
            }
            break;

          case ConfigFieldType.BOOLEAN:
            if (typeof value === 'boolean') {
              validatedConfig[field.key] = value;
            }
            break;

          case ConfigFieldType.SELECT:
            if (field.options?.some((opt) => opt.value === value)) {
              validatedConfig[field.key] = value;
            }
            break;

          case ConfigFieldType.COLOR:
            if (typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value)) {
              validatedConfig[field.key] = value;
            }
            break;

          default:
            validatedConfig[field.key] = value;
        }
      }
    });

    // Custom validation if provided
    if (mode.validateConfig) {
      const result = mode.validateConfig(validatedConfig);
      if (!result.valid) {
        console.warn(
          `[ReadingModeEngine] Config validation failed: ${result.errors?.join(', ')}`
        );
      }
    }

    return validatedConfig;
  }

  private mapRSVPStateToPlaybackState(rsvpEngine: RSVPEngine) {
    const state = rsvpEngine.getState();
    return {
      isPlaying: state.is_playing,
      isPaused: state.is_paused,
      currentIndex: state.current_index,
      totalTokens: state.total_tokens,
      speed: state.speed,
      progress: state.progress,
      elapsedTime: state.elapsed_time,
    };
  }

  private handleError(error: Error, context: string): void {
    console.error(`[ReadingModeEngine] Error in ${context}:`, error);
    this.callbacks.onError?.(error, context);
  }
}

// Export singleton instance
export const readingModeEngine = new ReadingModeEngine();
