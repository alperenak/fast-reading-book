/**
 * Custom Mode Builder
 * Allows users to mix-and-match features from all reading modes
 */

export enum FeatureType {
  // RSVP Features
  RSVP_ORP_HIGHLIGHT = 'rsvp_orp_highlight',
  RSVP_MULTI_WORD = 'rsvp_multi_word',
  RSVP_CHUNKED = 'rsvp_chunked',
  RSVP_GRADIENT = 'rsvp_gradient',

  // Typography Features
  BIONIC_BOLD = 'bionic_bold',
  BEELINE_GRADIENT = 'beeline_gradient',
  FOCUS_SPOT = 'focus_spot',

  // Eye Training Features
  PERIPHERAL_GUIDES = 'peripheral_guides',
  SACCADE_MARKERS = 'saccade_markers',
  META_GUIDE = 'meta_guide',

  // ADHD/Focus Features
  ADHD_TIMER = 'adhd_timer',
  ADHD_BREAKS = 'adhd_breaks',
  DISTRACTION_BLOCKER = 'distraction_blocker',

  // Accessibility Features
  DYSLEXIA_FONT = 'dyslexia_font',
  HIGH_CONTRAST = 'high_contrast',
  LINE_SPACING = 'line_spacing',
  WORD_SPACING = 'word_spacing',

  // Display Features
  SPEED_INDICATOR = 'speed_indicator',
  PROGRESS_BAR = 'progress_bar',
  SENTENCE_PREVIEW = 'sentence_preview',
  WORD_CONTEXT = 'word_context',

  // Animation Features
  SMOOTH_TRANSITIONS = 'smooth_transitions',
  BOUNCE_EFFECT = 'bounce_effect',
  FADE_IN_OUT = 'fade_in_out',
}

export interface FeatureConfig {
  type: FeatureType;
  enabled: boolean;
  settings: Record<string, any>;
}

export interface CustomModePreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  features: FeatureConfig[];
  baseWPM: number;
  createdAt: number;
  isBuiltIn: boolean;
  usageCount: number;
}

export interface FeatureDefinition {
  type: FeatureType;
  name: string;
  description: string;
  category: 'rsvp' | 'typography' | 'eye-training' | 'focus' | 'accessibility' | 'display' | 'animation';
  icon: string;
  incompatibleWith: FeatureType[];
  defaultSettings: Record<string, any>;
  settingsSchema: FeatureSettingSchema[];
}

export interface FeatureSettingSchema {
  key: string;
  label: string;
  type: 'number' | 'boolean' | 'color' | 'select' | 'slider';
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: any }[];
  defaultValue: any;
}

// Feature definitions with settings schemas
export const FEATURE_DEFINITIONS: Record<FeatureType, FeatureDefinition> = {
  [FeatureType.RSVP_ORP_HIGHLIGHT]: {
    type: FeatureType.RSVP_ORP_HIGHLIGHT,
    name: 'ORP Highlight',
    description: 'Highlight the optimal recognition point in each word',
    category: 'rsvp',
    icon: 'eye-outline',
    incompatibleWith: [],
    defaultSettings: { color: '#FF6B35', weight: 'bold' },
    settingsSchema: [
      { key: 'color', label: 'Highlight Color', type: 'color', defaultValue: '#FF6B35' },
      { key: 'weight', label: 'Font Weight', type: 'select', options: [
        { label: 'Normal', value: 'normal' },
        { label: 'Bold', value: 'bold' },
        { label: 'Extra Bold', value: '800' },
      ], defaultValue: 'bold' },
    ],
  },
  [FeatureType.RSVP_MULTI_WORD]: {
    type: FeatureType.RSVP_MULTI_WORD,
    name: 'Multi-Word Display',
    description: 'Show multiple words at once in RSVP',
    category: 'rsvp',
    icon: 'text-outline',
    incompatibleWith: [FeatureType.RSVP_CHUNKED],
    defaultSettings: { wordCount: 3 },
    settingsSchema: [
      { key: 'wordCount', label: 'Words per Display', type: 'slider', min: 2, max: 5, step: 1, defaultValue: 3 },
    ],
  },
  [FeatureType.RSVP_CHUNKED]: {
    type: FeatureType.RSVP_CHUNKED,
    name: 'Chunked Reading',
    description: 'Display text in meaningful chunks',
    category: 'rsvp',
    icon: 'grid-outline',
    incompatibleWith: [FeatureType.RSVP_MULTI_WORD],
    defaultSettings: { maxChunkSize: 4 },
    settingsSchema: [
      { key: 'maxChunkSize', label: 'Max Chunk Size', type: 'slider', min: 2, max: 6, step: 1, defaultValue: 4 },
    ],
  },
  [FeatureType.RSVP_GRADIENT]: {
    type: FeatureType.RSVP_GRADIENT,
    name: 'Gradient Fade',
    description: 'Add gradient effect to words',
    category: 'rsvp',
    icon: 'color-fill-outline',
    incompatibleWith: [],
    defaultSettings: { startOpacity: 0.5, endOpacity: 1.0 },
    settingsSchema: [
      { key: 'startOpacity', label: 'Start Opacity', type: 'slider', min: 0, max: 1, step: 0.1, defaultValue: 0.5 },
      { key: 'endOpacity', label: 'End Opacity', type: 'slider', min: 0, max: 1, step: 0.1, defaultValue: 1.0 },
    ],
  },
  [FeatureType.BIONIC_BOLD]: {
    type: FeatureType.BIONIC_BOLD,
    name: 'Bionic Reading',
    description: 'Bold first part of each word',
    category: 'typography',
    icon: 'text-box-outline',
    incompatibleWith: [],
    defaultSettings: { percentage: 0.5 },
    settingsSchema: [
      { key: 'percentage', label: 'Bold Percentage', type: 'slider', min: 0.3, max: 0.7, step: 0.1, defaultValue: 0.5 },
    ],
  },
  [FeatureType.BEELINE_GRADIENT]: {
    type: FeatureType.BEELINE_GRADIENT,
    name: 'BeeLine Gradient',
    description: 'Color gradient across lines',
    category: 'typography',
    icon: 'color-palette-outline',
    incompatibleWith: [],
    defaultSettings: { startColor: '#FF6B35', endColor: '#4ECDC4' },
    settingsSchema: [
      { key: 'startColor', label: 'Start Color', type: 'color', defaultValue: '#FF6B35' },
      { key: 'endColor', label: 'End Color', type: 'color', defaultValue: '#4ECDC4' },
    ],
  },
  [FeatureType.FOCUS_SPOT]: {
    type: FeatureType.FOCUS_SPOT,
    name: 'Focus Spot',
    description: 'Spotlight effect on current word',
    category: 'typography',
    icon: 'flashlight-outline',
    incompatibleWith: [],
    defaultSettings: { radius: 100, opacity: 0.8 },
    settingsSchema: [
      { key: 'radius', label: 'Spot Radius', type: 'slider', min: 50, max: 200, step: 10, defaultValue: 100 },
      { key: 'opacity', label: 'Overlay Opacity', type: 'slider', min: 0.5, max: 1, step: 0.1, defaultValue: 0.8 },
    ],
  },
  [FeatureType.PERIPHERAL_GUIDES]: {
    type: FeatureType.PERIPHERAL_GUIDES,
    name: 'Peripheral Guides',
    description: 'Visual guides for peripheral vision',
    category: 'eye-training',
    icon: 'scan-outline',
    incompatibleWith: [],
    defaultSettings: { showGuides: true },
    settingsSchema: [
      { key: 'showGuides', label: 'Show Guides', type: 'boolean', defaultValue: true },
    ],
  },
  [FeatureType.SACCADE_MARKERS]: {
    type: FeatureType.SACCADE_MARKERS,
    name: 'Saccade Markers',
    description: 'Visual markers for eye jumps',
    category: 'eye-training',
    icon: 'ellipsis-horizontal-outline',
    incompatibleWith: [],
    defaultSettings: { markerCount: 3 },
    settingsSchema: [
      { key: 'markerCount', label: 'Markers per Line', type: 'slider', min: 2, max: 5, step: 1, defaultValue: 3 },
    ],
  },
  [FeatureType.META_GUIDE]: {
    type: FeatureType.META_GUIDE,
    name: 'Meta Guide',
    description: 'Visual guide line down center',
    category: 'eye-training',
    icon: 'remove-outline',
    incompatibleWith: [],
    defaultSettings: { color: '#FF6B35', thickness: 2 },
    settingsSchema: [
      { key: 'color', label: 'Guide Color', type: 'color', defaultValue: '#FF6B35' },
      { key: 'thickness', label: 'Line Thickness', type: 'slider', min: 1, max: 5, step: 1, defaultValue: 2 },
    ],
  },
  [FeatureType.ADHD_TIMER]: {
    type: FeatureType.ADHD_TIMER,
    name: 'Focus Timer',
    description: 'Visual timer for focus sessions',
    category: 'focus',
    icon: 'timer-outline',
    incompatibleWith: [],
    defaultSettings: { duration: 25 },
    settingsSchema: [
      { key: 'duration', label: 'Session Duration (min)', type: 'slider', min: 5, max: 60, step: 5, defaultValue: 25 },
    ],
  },
  [FeatureType.ADHD_BREAKS]: {
    type: FeatureType.ADHD_BREAKS,
    name: 'Auto Breaks',
    description: 'Automatic break reminders',
    category: 'focus',
    icon: 'pause-circle-outline',
    incompatibleWith: [],
    defaultSettings: { interval: 20, duration: 5 },
    settingsSchema: [
      { key: 'interval', label: 'Break Interval (min)', type: 'slider', min: 10, max: 60, step: 5, defaultValue: 20 },
      { key: 'duration', label: 'Break Duration (min)', type: 'slider', min: 2, max: 10, step: 1, defaultValue: 5 },
    ],
  },
  [FeatureType.DISTRACTION_BLOCKER]: {
    type: FeatureType.DISTRACTION_BLOCKER,
    name: 'Distraction Blocker',
    description: 'Dim surrounding content',
    category: 'focus',
    icon: 'eye-off-outline',
    incompatibleWith: [],
    defaultSettings: { dimAmount: 0.7 },
    settingsSchema: [
      { key: 'dimAmount', label: 'Dim Amount', type: 'slider', min: 0.3, max: 0.9, step: 0.1, defaultValue: 0.7 },
    ],
  },
  [FeatureType.DYSLEXIA_FONT]: {
    type: FeatureType.DYSLEXIA_FONT,
    name: 'Dyslexia-Friendly Font',
    description: 'Use OpenDyslexic font',
    category: 'accessibility',
    icon: 'text-outline',
    incompatibleWith: [],
    defaultSettings: { fontFamily: 'OpenDyslexic' },
    settingsSchema: [
      { key: 'fontFamily', label: 'Font Family', type: 'select', options: [
        { label: 'OpenDyslexic', value: 'OpenDyslexic' },
        { label: 'Comic Sans MS', value: 'Comic Sans MS' },
        { label: 'Arial', value: 'Arial' },
      ], defaultValue: 'OpenDyslexic' },
    ],
  },
  [FeatureType.HIGH_CONTRAST]: {
    type: FeatureType.HIGH_CONTRAST,
    name: 'High Contrast',
    description: 'Increase text contrast',
    category: 'accessibility',
    icon: 'contrast-outline',
    incompatibleWith: [],
    defaultSettings: { enabled: true },
    settingsSchema: [
      { key: 'enabled', label: 'Enable High Contrast', type: 'boolean', defaultValue: true },
    ],
  },
  [FeatureType.LINE_SPACING]: {
    type: FeatureType.LINE_SPACING,
    name: 'Line Spacing',
    description: 'Adjust spacing between lines',
    category: 'accessibility',
    icon: 'reorder-four-outline',
    incompatibleWith: [],
    defaultSettings: { multiplier: 1.5 },
    settingsSchema: [
      { key: 'multiplier', label: 'Line Height Multiplier', type: 'slider', min: 1.0, max: 3.0, step: 0.1, defaultValue: 1.5 },
    ],
  },
  [FeatureType.WORD_SPACING]: {
    type: FeatureType.WORD_SPACING,
    name: 'Word Spacing',
    description: 'Adjust spacing between words',
    category: 'accessibility',
    icon: 'resize-outline',
    incompatibleWith: [],
    defaultSettings: { multiplier: 1.2 },
    settingsSchema: [
      { key: 'multiplier', label: 'Word Spacing Multiplier', type: 'slider', min: 1.0, max: 2.0, step: 0.1, defaultValue: 1.2 },
    ],
  },
  [FeatureType.SPEED_INDICATOR]: {
    type: FeatureType.SPEED_INDICATOR,
    name: 'Speed Indicator',
    description: 'Show current reading speed',
    category: 'display',
    icon: 'speedometer-outline',
    incompatibleWith: [],
    defaultSettings: { position: 'top-right' },
    settingsSchema: [
      { key: 'position', label: 'Position', type: 'select', options: [
        { label: 'Top Right', value: 'top-right' },
        { label: 'Top Left', value: 'top-left' },
        { label: 'Bottom Right', value: 'bottom-right' },
      ], defaultValue: 'top-right' },
    ],
  },
  [FeatureType.PROGRESS_BAR]: {
    type: FeatureType.PROGRESS_BAR,
    name: 'Progress Bar',
    description: 'Visual progress indicator',
    category: 'display',
    icon: 'bar-chart-outline',
    incompatibleWith: [],
    defaultSettings: { style: 'bar' },
    settingsSchema: [
      { key: 'style', label: 'Style', type: 'select', options: [
        { label: 'Bar', value: 'bar' },
        { label: 'Circle', value: 'circle' },
        { label: 'Percentage', value: 'percentage' },
      ], defaultValue: 'bar' },
    ],
  },
  [FeatureType.SENTENCE_PREVIEW]: {
    type: FeatureType.SENTENCE_PREVIEW,
    name: 'Sentence Preview',
    description: 'Show upcoming sentence',
    category: 'display',
    icon: 'eye-outline',
    incompatibleWith: [],
    defaultSettings: { words: 5 },
    settingsSchema: [
      { key: 'words', label: 'Preview Words', type: 'slider', min: 3, max: 10, step: 1, defaultValue: 5 },
    ],
  },
  [FeatureType.WORD_CONTEXT]: {
    type: FeatureType.WORD_CONTEXT,
    name: 'Word Context',
    description: 'Show previous/next words',
    category: 'display',
    icon: 'albums-outline',
    incompatibleWith: [],
    defaultSettings: { before: 1, after: 1 },
    settingsSchema: [
      { key: 'before', label: 'Words Before', type: 'slider', min: 0, max: 3, step: 1, defaultValue: 1 },
      { key: 'after', label: 'Words After', type: 'slider', min: 0, max: 3, step: 1, defaultValue: 1 },
    ],
  },
  [FeatureType.SMOOTH_TRANSITIONS]: {
    type: FeatureType.SMOOTH_TRANSITIONS,
    name: 'Smooth Transitions',
    description: 'Smooth word transitions',
    category: 'animation',
    icon: 'swap-horizontal-outline',
    incompatibleWith: [FeatureType.BOUNCE_EFFECT],
    defaultSettings: { duration: 100 },
    settingsSchema: [
      { key: 'duration', label: 'Transition Duration (ms)', type: 'slider', min: 50, max: 300, step: 50, defaultValue: 100 },
    ],
  },
  [FeatureType.BOUNCE_EFFECT]: {
    type: FeatureType.BOUNCE_EFFECT,
    name: 'Bounce Effect',
    description: 'Bouncing word animation',
    category: 'animation',
    icon: 'arrow-up-outline',
    incompatibleWith: [FeatureType.SMOOTH_TRANSITIONS],
    defaultSettings: { intensity: 0.5 },
    settingsSchema: [
      { key: 'intensity', label: 'Bounce Intensity', type: 'slider', min: 0.2, max: 1.0, step: 0.1, defaultValue: 0.5 },
    ],
  },
  [FeatureType.FADE_IN_OUT]: {
    type: FeatureType.FADE_IN_OUT,
    name: 'Fade In/Out',
    description: 'Fade words in and out',
    category: 'animation',
    icon: 'contrast-outline',
    incompatibleWith: [],
    defaultSettings: { duration: 150 },
    settingsSchema: [
      { key: 'duration', label: 'Fade Duration (ms)', type: 'slider', min: 50, max: 300, step: 50, defaultValue: 150 },
    ],
  },
};

// Built-in presets
export const BUILT_IN_PRESETS: CustomModePreset[] = [
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Maximum speed with minimal distractions',
    icon: 'flash',
    baseWPM: 400,
    isBuiltIn: true,
    createdAt: Date.now(),
    usageCount: 0,
    features: [
      { type: FeatureType.RSVP_ORP_HIGHLIGHT, enabled: true, settings: FEATURE_DEFINITIONS[FeatureType.RSVP_ORP_HIGHLIGHT].defaultSettings },
      { type: FeatureType.DISTRACTION_BLOCKER, enabled: true, settings: { dimAmount: 0.9 } },
      { type: FeatureType.SMOOTH_TRANSITIONS, enabled: true, settings: { duration: 50 } },
    ],
  },
  {
    id: 'focus-master',
    name: 'Focus Master',
    description: 'ADHD-optimized with timer and breaks',
    icon: 'timer',
    baseWPM: 250,
    isBuiltIn: true,
    createdAt: Date.now(),
    usageCount: 0,
    features: [
      { type: FeatureType.ADHD_TIMER, enabled: true, settings: { duration: 25 } },
      { type: FeatureType.ADHD_BREAKS, enabled: true, settings: { interval: 20, duration: 5 } },
      { type: FeatureType.BIONIC_BOLD, enabled: true, settings: { percentage: 0.5 } },
      { type: FeatureType.LINE_SPACING, enabled: true, settings: { multiplier: 1.8 } },
    ],
  },
  {
    id: 'accessibility-pro',
    name: 'Accessibility Pro',
    description: 'Dyslexia-friendly with high contrast',
    icon: 'accessibility',
    baseWPM: 200,
    isBuiltIn: true,
    createdAt: Date.now(),
    usageCount: 0,
    features: [
      { type: FeatureType.DYSLEXIA_FONT, enabled: true, settings: { fontFamily: 'OpenDyslexic' } },
      { type: FeatureType.HIGH_CONTRAST, enabled: true, settings: { enabled: true } },
      { type: FeatureType.LINE_SPACING, enabled: true, settings: { multiplier: 2.0 } },
      { type: FeatureType.WORD_SPACING, enabled: true, settings: { multiplier: 1.5 } },
      { type: FeatureType.BEELINE_GRADIENT, enabled: true, settings: FEATURE_DEFINITIONS[FeatureType.BEELINE_GRADIENT].defaultSettings },
    ],
  },
  {
    id: 'eye-trainer',
    name: 'Eye Trainer',
    description: 'Peripheral vision and saccade training',
    icon: 'eye',
    baseWPM: 300,
    isBuiltIn: true,
    createdAt: Date.now(),
    usageCount: 0,
    features: [
      { type: FeatureType.PERIPHERAL_GUIDES, enabled: true, settings: { showGuides: true } },
      { type: FeatureType.SACCADE_MARKERS, enabled: true, settings: { markerCount: 3 } },
      { type: FeatureType.META_GUIDE, enabled: true, settings: FEATURE_DEFINITIONS[FeatureType.META_GUIDE].defaultSettings },
      { type: FeatureType.RSVP_MULTI_WORD, enabled: true, settings: { wordCount: 3 } },
    ],
  },
];

export class CustomModeBuilder {
  private presets: Map<string, CustomModePreset> = new Map();

  constructor() {
    // Load built-in presets
    BUILT_IN_PRESETS.forEach(preset => {
      this.presets.set(preset.id, { ...preset });
    });
  }

  // Create new custom preset
  createPreset(
    name: string,
    description: string,
    features: FeatureConfig[],
    baseWPM: number
  ): CustomModePreset {
    // Validate feature compatibility
    const incompatibilities = this.validateFeatureCompatibility(features);
    if (incompatibilities.length > 0) {
      throw new Error(`Incompatible features: ${incompatibilities.join(', ')}`);
    }

    const preset: CustomModePreset = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      icon: 'star',
      features,
      baseWPM,
      createdAt: Date.now(),
      isBuiltIn: false,
      usageCount: 0,
    };

    this.presets.set(preset.id, preset);
    return preset;
  }

  // Validate feature compatibility
  validateFeatureCompatibility(features: FeatureConfig[]): string[] {
    const incompatibilities: string[] = [];
    const enabledFeatures = features.filter(f => f.enabled);

    for (const feature of enabledFeatures) {
      const definition = FEATURE_DEFINITIONS[feature.type];
      const conflicting = enabledFeatures.filter(f =>
        definition.incompatibleWith.includes(f.type)
      );
      if (conflicting.length > 0) {
        incompatibilities.push(`${definition.name} incompatible with ${conflicting.map(c => FEATURE_DEFINITIONS[c.type].name).join(', ')}`);
      }
    }

    return incompatibilities;
  }

  // Get all presets
  getAllPresets(): CustomModePreset[] {
    return Array.from(this.presets.values());
  }

  // Get preset by ID
  getPreset(id: string): CustomModePreset | undefined {
    return this.presets.get(id);
  }

  // Update preset
  updatePreset(id: string, updates: Partial<CustomModePreset>): void {
    const preset = this.presets.get(id);
    if (!preset) throw new Error('Preset not found');
    if (preset.isBuiltIn) throw new Error('Cannot modify built-in presets');

    this.presets.set(id, { ...preset, ...updates });
  }

  // Delete preset
  deletePreset(id: string): void {
    const preset = this.presets.get(id);
    if (!preset) throw new Error('Preset not found');
    if (preset.isBuiltIn) throw new Error('Cannot delete built-in presets');

    this.presets.delete(id);
  }

  // Duplicate preset
  duplicatePreset(id: string, newName: string): CustomModePreset {
    const original = this.presets.get(id);
    if (!original) throw new Error('Preset not found');

    const duplicate: CustomModePreset = {
      ...original,
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newName,
      isBuiltIn: false,
      createdAt: Date.now(),
      usageCount: 0,
    };

    this.presets.set(duplicate.id, duplicate);
    return duplicate;
  }

  // Increment usage count
  incrementUsage(id: string): void {
    const preset = this.presets.get(id);
    if (preset) {
      preset.usageCount++;
      this.presets.set(id, preset);
    }
  }

  // Export preset as JSON
  exportPreset(id: string): string {
    const preset = this.presets.get(id);
    if (!preset) throw new Error('Preset not found');
    return JSON.stringify(preset, null, 2);
  }

  // Import preset from JSON
  importPreset(json: string): CustomModePreset {
    const preset = JSON.parse(json) as CustomModePreset;
    preset.id = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    preset.isBuiltIn = false;
    preset.createdAt = Date.now();
    this.presets.set(preset.id, preset);
    return preset;
  }
}
