import {
  ReadingMode,
  ModeConfig,
  ConfigFieldType,
} from './types';

/**
 * Create default configuration from a mode's schema
 */
export function createDefaultConfig(mode: ReadingMode): ModeConfig {
  const config: ModeConfig = {};
  mode.configSchema.fields.forEach((field) => {
    config[field.key] = field.defaultValue;
  });
  return config;
}

/**
 * Validate configuration against schema
 */
export function validateConfig(
  mode: ReadingMode,
  config: ModeConfig
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  mode.configSchema.fields.forEach((field) => {
    const value = config[field.key];

    // Check required fields
    if (field.validations?.required && (value === undefined || value === null)) {
      errors.push(`${field.label} is required`);
      return;
    }

    if (value === undefined || value === null) return;

    // Type-specific validation
    switch (field.type) {
      case ConfigFieldType.NUMBER:
      case ConfigFieldType.SLIDER:
        if (typeof value !== 'number') {
          errors.push(`${field.label} must be a number`);
        } else {
          if (field.validations?.min !== undefined && value < field.validations.min) {
            errors.push(`${field.label} must be at least ${field.validations.min}`);
          }
          if (field.validations?.max !== undefined && value > field.validations.max) {
            errors.push(`${field.label} must be at most ${field.validations.max}`);
          }
        }
        break;

      case ConfigFieldType.BOOLEAN:
        if (typeof value !== 'boolean') {
          errors.push(`${field.label} must be a boolean`);
        }
        break;

      case ConfigFieldType.SELECT:
        if (!field.options?.some((opt) => opt.value === value)) {
          errors.push(`${field.label} must be one of the available options`);
        }
        break;

      case ConfigFieldType.COLOR:
        if (typeof value !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(value)) {
          errors.push(`${field.label} must be a valid hex color`);
        }
        break;
    }

    // Pattern validation
    if (field.validations?.pattern && typeof value === 'string') {
      if (!field.validations.pattern.test(value)) {
        errors.push(`${field.label} has invalid format`);
      }
    }
  });

  // Custom mode validation
  if (mode.validateConfig) {
    const customResult = mode.validateConfig(config);
    if (!customResult.valid && customResult.errors) {
      errors.push(...customResult.errors);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Merge configurations with priority to user config
 */
export function mergeConfigs(defaultConfig: ModeConfig, userConfig: ModeConfig): ModeConfig {
  return {
    ...defaultConfig,
    ...userConfig,
  };
}

/**
 * Generate settings UI schema from config fields
 */
export function generateSettingsUI(mode: ReadingMode) {
  return mode.configSchema.fields.map((field) => ({
    ...field,
    // Add UI-specific properties
    section: getCategoryFromKey(field.key),
    order: getFieldOrder(field.type),
  }));
}

/**
 * Get category from field key (helper for UI organization)
 */
function getCategoryFromKey(key: string): string {
  if (key.includes('color') || key.includes('background') || key.includes('theme')) {
    return 'appearance';
  }
  if (key.includes('speed') || key.includes('wpm') || key.includes('timing')) {
    return 'speed';
  }
  if (key.includes('font') || key.includes('size') || key.includes('typography')) {
    return 'typography';
  }
  return 'general';
}

/**
 * Get field order for UI (helper for sorting)
 */
function getFieldOrder(type: ConfigFieldType): number {
  const order: Record<ConfigFieldType, number> = {
    [ConfigFieldType.BOOLEAN]: 1,
    [ConfigFieldType.SELECT]: 2,
    [ConfigFieldType.SLIDER]: 3,
    [ConfigFieldType.NUMBER]: 4,
    [ConfigFieldType.RANGE]: 5,
    [ConfigFieldType.COLOR]: 6,
  };
  return order[type] || 999;
}

/**
 * Export configuration for sharing
 */
export function exportConfig(mode: ReadingMode, config: ModeConfig) {
  return {
    modeId: mode.metadata.id,
    modeName: mode.metadata.name,
    version: mode.metadata.version,
    config,
    exportedAt: new Date().toISOString(),
  };
}

/**
 * Import configuration with validation
 */
export function importConfig(
  mode: ReadingMode,
  exportedData: ReturnType<typeof exportConfig>
): { success: boolean; config?: ModeConfig; error?: string } {
  // Validate mode match
  if (exportedData.modeId !== mode.metadata.id) {
    return {
      success: false,
      error: 'Configuration is for a different mode',
    };
  }

  // Validate version compatibility
  if (exportedData.version !== mode.metadata.version) {
    console.warn(
      `[ImportConfig] Version mismatch: expected ${mode.metadata.version}, got ${exportedData.version}`
    );
  }

  // Validate configuration
  const validation = validateConfig(mode, exportedData.config);
  if (!validation.valid) {
    return {
      success: false,
      error: `Invalid configuration: ${validation.errors.join(', ')}`,
    };
  }

  return {
    success: true,
    config: exportedData.config,
  };
}

/**
 * Calculate config difference for analytics
 */
export function getConfigDiff(oldConfig: ModeConfig, newConfig: ModeConfig): string[] {
  const changes: string[] = [];
  const allKeys = new Set([...Object.keys(oldConfig), ...Object.keys(newConfig)]);

  allKeys.forEach((key) => {
    if (oldConfig[key] !== newConfig[key]) {
      changes.push(`${key}: ${oldConfig[key]} → ${newConfig[key]}`);
    }
  });

  return changes;
}

/**
 * Clone configuration (deep copy)
 */
export function cloneConfig(config: ModeConfig): ModeConfig {
  return JSON.parse(JSON.stringify(config));
}

/**
 * Check if configuration is default
 */
export function isDefaultConfig(mode: ReadingMode, config: ModeConfig): boolean {
  const defaultConfig = createDefaultConfig(mode);
  return JSON.stringify(defaultConfig) === JSON.stringify(config);
}

/**
 * Reset specific config fields to default
 */
export function resetConfigFields(
  mode: ReadingMode,
  config: ModeConfig,
  fieldKeys: string[]
): ModeConfig {
  const defaultConfig = createDefaultConfig(mode);
  const newConfig = { ...config };

  fieldKeys.forEach((key) => {
    if (defaultConfig[key] !== undefined) {
      newConfig[key] = defaultConfig[key];
    }
  });

  return newConfig;
}
