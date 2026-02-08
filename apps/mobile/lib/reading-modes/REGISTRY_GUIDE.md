# Reading Mode Registry and Engine System - Complete Guide

A comprehensive, extensible system for managing multiple reading modes in the FastRead speed reading app.

## Architecture Overview

The system consists of five core components:

1. **Type System** (`types.ts`) - Base interfaces and types
2. **Registry** (`registry.ts`) - Singleton registry for mode management
3. **Engine** (`engine.ts`) - Orchestrator for active mode and integration
4. **Store** (`stores/reading-mode-store.ts`) - Zustand state management
5. **UI** (`components/ModePicker.tsx`) - Mode selection interface

## Core Components

### 1. ReadingMode Interface

All reading modes must implement this interface:

```typescript
interface ReadingMode {
  metadata: ModeMetadata;           // ID, name, description, category, icon
  configSchema: ConfigSchema;       // Dynamic settings UI schema
  capabilities: ModeCapabilities;   // Feature flags
  hooks: ModeLifecycleHooks;       // Event handlers
  render: (context) => ReactNode;   // Render method
  validateConfig?: (config) => ValidationResult;
  preprocessTokens?: (tokens) => RSVPToken[];
  calculateTokenDuration?: (token, wpm) => number;
}
```

### 2. Registry Pattern

**Singleton registry** for centralized mode management:

```typescript
// Register a mode
readingModeRegistry.register(SingleWordRSVPMode);

// Get a mode
const mode = readingModeRegistry.getMode('single_word_rsvp');

// Get by category
const rsvpModes = readingModeRegistry.getModesByCategory(
  ReadingModeCategory.RSVP_VARIANTS
);

// Search
const results = readingModeRegistry.searchModes('bionic');

// Filter
const premiumModes = readingModeRegistry.filterModes({
  isPremium: true
});
```

### 3. Engine Orchestration

**Manages active mode and integrates with RSVP engine**:

```typescript
// Initialize
readingModeEngine.initialize(readingModeRegistry);

// Set active mode
await readingModeEngine.setActiveMode('single_word_rsvp', config);

// Update config
await readingModeEngine.updateConfig({ fontSize: 36 });

// Render
const component = readingModeEngine.render(context);

// Integrate with RSVP engine
readingModeEngine.integrateRSVPEngine(rsvpEngine);
```

### 4. Zustand Store

**Persisted state management**:

```typescript
const {
  activeModeId,
  setActiveMode,
  updateModeConfig,
  toggleFavorite,
  markAsUsed,
  recordUsage,
} = useReadingModeStore();

// Set mode
setActiveMode('bionic_reading');

// Update config
updateModeConfig('bionic_reading', { fontSize: 24 });

// Mark as favorite
toggleFavorite('single_word_rsvp');

// Record usage stats
recordUsage('multi_word_rsvp', {
  duration: 120000,
  wpm: 450,
  completed: true,
});
```

### 5. ModePicker UI

**Modal component for mode selection**:

```typescript
<ModePicker
  visible={showPicker}
  onClose={() => setShowPicker(false)}
  onSelect={(modeId) => handleModeSelect(modeId)}
  currentModeId={activeModeId}
  showPreview={true}
/>
```

Features:
- Grid, list, and category view modes
- Search functionality
- Favorites and recently used sections
- Premium and experimental badges
- Per-mode favorite toggling

## Creating a New Reading Mode

### Step 1: Define the Mode

Create a new file in `lib/reading-modes/modes/`:

```typescript
// my-custom-mode.tsx
import React from 'react';
import { View, Text } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

export const MyCustomMode: ReadingMode = {
  metadata: {
    id: 'my_custom_mode',
    name: 'My Custom Mode',
    description: 'A unique reading experience',
    category: ReadingModeCategory.ADVANCED,
    icon: 'star',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['custom', 'experimental'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 24,
        min: 16,
        max: 48,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'animationSpeed',
        label: 'Animation Speed',
        type: ConfigFieldType.SELECT,
        defaultValue: 'normal',
        options: [
          { label: 'Slow', value: 'slow' },
          { label: 'Normal', value: 'normal' },
          { label: 'Fast', value: 'fast' },
        ],
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: false,
    supportsMultipleTokens: false,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: true,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('Mode started');
    },
    onTokenChange: async (context) => {
      // Trigger haptic feedback
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;

    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: config.fontSize }}>
          {token.cleaned_text}
        </Text>
      </View>
    );
  },
};
```

### Step 2: Register the Mode

Add to `lib/reading-modes/modes/index.ts`:

```typescript
export { MyCustomMode } from './my-custom-mode';

export function registerAllModes(): void {
  readingModeRegistry.register(MyCustomMode);
  // ... other modes
}
```

### Step 3: Use in App

```typescript
// In app initialization
import { registerAllModes } from './lib/reading-modes/modes';

registerAllModes();
```

## Reading Mode Categories

- **RSVP_VARIANTS** - Single word, multi-word, chunked, Spritz-style, etc.
- **SCROLL_BASED** - Classic scroll, page turn, line focus, karaoke
- **TYPOGRAPHY** - Bionic reading, BeeLine reader, focus spot
- **EYE_TRAINING** - Peripheral vision, saccade training, meta guide
- **GAMIFIED** - Timed challenge, sprint reading, comprehension race
- **ACCESSIBILITY** - Dyslexia-friendly, low vision, ADHD focus
- **ADVANCED** - Smart auto-switch, custom builder, dual-column, zen

## Configuration Field Types

- `NUMBER` - Numeric input
- `BOOLEAN` - Toggle switch
- `SELECT` - Dropdown selection
- `COLOR` - Color picker
- `SLIDER` - Range slider with min/max/step
- `RANGE` - Dual-handle range selector

## Lifecycle Hooks

All hooks are **optional** and asynchronous:

- `onStart` - Called when mode is activated
- `onPause` - Called when playback pauses
- `onResume` - Called when playback resumes
- `onStop` - Called when mode is deactivated
- `onTokenChange` - Called on every token change
- `onSpeedChange` - Called when WPM changes
- `onSeek` - Called when seeking to different position
- `onConfigChange` - Called when config is updated

## Integration with RSVP Engine

The engine seamlessly integrates with the existing RSVP engine:

```typescript
const { engine } = useRSVP({ text, wpm });

// Integrate mode engine
useEffect(() => {
  if (engine.current) {
    readingModeEngine.integrateRSVPEngine(engine.current);
  }
}, [engine]);

// Trigger lifecycle events
useEffect(() => {
  if (isPlaying) {
    readingModeEngine.triggerPlaybackStart(tokens);
  }
}, [isPlaying]);
```

## Usage Stats and Analytics

The store automatically tracks:

- **Total time used** per mode
- **Times used** count
- **Last used** timestamp
- **Average WPM** per mode
- **Completion rate** per mode

```typescript
// Record usage
recordUsage('bionic_reading', {
  duration: 180000,  // 3 minutes
  wpm: 520,
  completed: true,
});

// Get stats
const stats = getUsageStats('bionic_reading');
// {
//   totalTimeUsed: 180000,
//   timesUsed: 5,
//   lastUsed: 1234567890,
//   averageWPM: 510,
//   completionRate: 0.8
// }

// Get most used modes
const topModes = getMostUsedModes(5);
// ['single_word_rsvp', 'bionic_reading', ...]
```

## File Structure

```
lib/reading-modes/
├── types.ts                    # Core interfaces
├── registry.ts                 # Mode registry singleton
├── engine.ts                   # Mode orchestrator
├── utils.ts                    # Helper functions
├── index.ts                    # Main exports
├── REGISTRY_GUIDE.md           # This file
└── modes/
    ├── index.ts                # Mode registration
    ├── single-word-rsvp.tsx    # Single word RSVP
    ├── multi-word-rsvp.tsx     # Multi-word RSVP
    ├── bionic-reading.tsx      # Bionic reading
    ├── chunked-rsvp.tsx        # Chunked RSVP
    ├── classic-scroll.tsx      # Classic scroll
    ├── dyslexia-friendly.tsx   # Dyslexia-friendly
    └── ...                     # More modes

stores/
└── reading-mode-store.ts       # Zustand store

components/
└── ModePicker.tsx              # Mode selection UI
```

## Best Practices

### 1. Mode Implementation

- Keep render methods pure and performant
- Use lifecycle hooks for side effects
- Validate configuration thoroughly
- Provide sensible defaults
- Document all config options

### 2. Configuration

- Use semantic field names
- Provide helpful descriptions
- Set appropriate min/max/step values
- Group related settings
- Use validation for critical values

### 3. Performance

- Memoize expensive calculations
- Avoid unnecessary re-renders
- Use native animations when possible
- Debounce config changes
- Lazy load heavy modes

### 4. Accessibility

- Support screen readers
- Provide sufficient contrast
- Allow font customization
- Support gesture alternatives
- Test with accessibility tools

## Complete Example: Implementing a Scroll-Based Mode

```typescript
import React, { useRef, useEffect } from 'react';
import { ScrollView, Text, StyleSheet, Animated } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';
import { RSVPToken } from '@fastread/shared';

export const KaraokeScrollMode: ReadingMode = {
  metadata: {
    id: 'karaoke_scroll',
    name: 'Karaoke Scroll',
    description: 'Auto-scrolling text with highlighted current line',
    category: ReadingModeCategory.SCROLL_BASED,
    icon: 'musical-notes',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['scroll', 'highlight', 'auto-scroll'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 18,
        min: 14,
        max: 28,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'lineHeight',
        label: 'Line Height',
        type: ConfigFieldType.SLIDER,
        defaultValue: 1.8,
        min: 1.2,
        max: 2.5,
        step: 0.1,
      },
      {
        key: 'highlightColor',
        label: 'Highlight Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFE066',
      },
      {
        key: 'smoothScroll',
        label: 'Smooth Scroll',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: true,
    requiresScrollView: true,
    supportsMultipleTokens: true,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: false,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[KaraokeScroll] Starting with', tokens.length, 'tokens');
    },

    onTokenChange: async (context) => {
      // Auto-scroll logic would go here
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;

    // Group tokens into lines (simplified - would need better logic)
    const wordsPerLine = 10;
    const lines: RSVPToken[][] = [];
    for (let i = 0; i < tokens.length; i += wordsPerLine) {
      lines.push(tokens.slice(i, i + wordsPerLine));
    }

    const currentLine = Math.floor(index / wordsPerLine);

    return (
      <ScrollView style={styles.container}>
        {lines.map((line, lineIndex) => {
          const isCurrentLine = lineIndex === currentLine;

          return (
            <Text
              key={lineIndex}
              style={[
                styles.line,
                {
                  fontSize: config.fontSize || 18,
                  lineHeight: (config.fontSize || 18) * (config.lineHeight || 1.8),
                  backgroundColor: isCurrentLine
                    ? config.highlightColor || '#FFE066'
                    : 'transparent',
                },
              ]}
            >
              {line.map((token) => token.cleaned_text).join(' ')}
            </Text>
          );
        })}
      </ScrollView>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  line: {
    marginVertical: 4,
    paddingVertical: 2,
  },
});
```

## Troubleshooting

### Mode not appearing in picker

1. Check that mode is registered in `modes/index.ts`
2. Verify `registerAllModes()` is called at app start
3. Check mode metadata is valid

### Config not persisting

1. Verify Zustand store is properly initialized
2. Check AsyncStorage permissions
3. Ensure `updateModeConfig()` is called

### Performance issues

1. Memoize expensive render logic
2. Use `React.memo` for mode components
3. Implement `shouldComponentUpdate` logic
4. Profile with React DevTools

## License

Part of the FastRead application.
