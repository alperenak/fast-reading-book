# Quick Start Guide

Get the Reading Mode System up and running in 5 minutes.

## Step 1: Initialize the System (1 minute)

In your root layout file (e.g., `app/_layout.tsx`):

```typescript
import { initializeReadingModeSystem } from '../lib/reading-modes';

export default function RootLayout() {
  useEffect(() => {
    // Initialize reading mode system
    initializeReadingModeSystem();
  }, []);

  return (
    // Your layout components
  );
}
```

## Step 2: Add Mode Picker to Reader Screen (2 minutes)

In your reader screen (e.g., `app/reader/[id].tsx`):

```typescript
import React, { useState } from 'react';
import { View, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ModePicker } from '../../components/ModePicker';
import { useReadingModeStore } from '../../stores/reading-mode-store';
import { readingModeEngine } from '../../lib/reading-modes';

export default function ReaderScreen() {
  const [showModePicker, setShowModePicker] = useState(false);
  const activeModeId = useReadingModeStore((s) => s.activeModeId);

  const handleModeSelect = async (modeId: string) => {
    await readingModeEngine.setActiveMode(modeId);
    useReadingModeStore.getState().setActiveMode(modeId);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Your reader content */}

      {/* Mode Picker Button */}
      <Pressable
        onPress={() => setShowModePicker(true)}
        style={{
          position: 'absolute',
          top: 60,
          right: 20,
          backgroundColor: '#000',
          padding: 12,
          borderRadius: 24,
        }}
      >
        <Ionicons name="options" size={24} color="#fff" />
      </Pressable>

      {/* Mode Picker Modal */}
      <ModePicker
        visible={showModePicker}
        onClose={() => setShowModePicker(false)}
        onSelect={handleModeSelect}
        currentModeId={activeModeId || undefined}
      />
    </View>
  );
}
```

## Step 3: Integrate with RSVP Engine (2 minutes)

Update your RSVP hook usage:

```typescript
import { useRSVP } from '../../hooks/useRSVP';
import { readingModeEngine } from '../../lib/reading-modes';
import { useReadingModeStore } from '../../stores/reading-mode-store';

export default function ReaderScreen() {
  const { text } = route.params;
  const activeModeId = useReadingModeStore((s) => s.activeModeId);
  const activeConfig = useReadingModeStore((s) =>
    s.modeConfigs[s.activeModeId || '']
  );

  // Initialize RSVP
  const {
    currentToken,
    currentIndex,
    totalTokens,
    isPlaying,
    play,
    pause,
    engine,
  } = useRSVP({
    text,
    wpm: 300,
  });

  // Integrate mode engine with RSVP engine
  useEffect(() => {
    if (engine.current) {
      readingModeEngine.integrateRSVPEngine(engine.current);
    }
  }, [engine]);

  // Set default mode if none selected
  useEffect(() => {
    if (!activeModeId) {
      readingModeEngine.setActiveMode('single_word_rsvp');
      useReadingModeStore.getState().setActiveMode('single_word_rsvp');
    }
  }, [activeModeId]);

  // Trigger lifecycle hooks
  useEffect(() => {
    if (isPlaying && currentToken) {
      readingModeEngine.triggerPlaybackStart(engine.current?.getTokens() || []);
    }
  }, [isPlaying, currentToken]);

  // Render with active mode
  const renderToken = () => {
    if (!currentToken) return null;

    const { width, height } = Dimensions.get('window');

    return readingModeEngine.render({
      token: currentToken,
      index: currentIndex,
      tokens: engine.current?.getTokens() || [],
      config: activeConfig || {},
      playbackState: {
        isPlaying,
        isPaused: false,
        currentIndex,
        totalTokens,
        speed: 300,
        progress: currentIndex / totalTokens,
        elapsedTime: 0,
      },
      windowWidth: width,
      windowHeight: height,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Render current token with active mode */}
      <View style={{ flex: 1 }}>
        {renderToken()}
      </View>

      {/* Controls */}
      <View style={{ padding: 20 }}>
        <Pressable onPress={isPlaying ? pause : play}>
          <Text>{isPlaying ? 'Pause' : 'Play'}</Text>
        </Pressable>
      </View>
    </View>
  );
}
```

## Done!

You now have:

1. A fully functional mode registry with all modes registered
2. A mode picker UI for selecting reading modes
3. Integration with the existing RSVP engine
4. Automatic mode switching and rendering

## Next Steps

### Add Mode Configuration UI

Create a settings screen for the active mode:

```typescript
import { readingModeEngine } from '../lib/reading-modes';
import { useReadingModeStore } from '../stores/reading-mode-store';

function ModeSettings() {
  const activeMode = readingModeEngine.getActiveMode();
  const config = readingModeEngine.getCurrentConfig();

  if (!activeMode) return null;

  return (
    <ScrollView>
      <Text>{activeMode.metadata.name} Settings</Text>

      {activeMode.configSchema.fields.map((field) => {
        switch (field.type) {
          case ConfigFieldType.SLIDER:
            return (
              <View key={field.key}>
                <Text>{field.label}</Text>
                <Slider
                  value={config[field.key] || field.defaultValue}
                  minimumValue={field.min}
                  maximumValue={field.max}
                  step={field.step}
                  onValueChange={(value) =>
                    readingModeEngine.updateConfig({ [field.key]: value })
                  }
                />
              </View>
            );

          case ConfigFieldType.BOOLEAN:
            return (
              <View key={field.key}>
                <Text>{field.label}</Text>
                <Switch
                  value={config[field.key] || field.defaultValue}
                  onValueChange={(value) =>
                    readingModeEngine.updateConfig({ [field.key]: value })
                  }
                />
              </View>
            );

          // Add more field types as needed
        }
      })}
    </ScrollView>
  );
}
```

### Track Usage Analytics

```typescript
import { useReadingModeStore } from '../stores/reading-mode-store';

function ReaderScreen() {
  const recordUsage = useReadingModeStore((s) => s.recordUsage);
  const activeModeId = useReadingModeStore((s) => s.activeModeId);

  useEffect(() => {
    const startTime = Date.now();

    return () => {
      if (activeModeId) {
        const duration = Date.now() - startTime;
        recordUsage(activeModeId, {
          duration,
          wpm: 450,
          completed: true,
        });
      }
    };
  }, [activeModeId]);
}
```

### Create Custom Modes

See `REGISTRY_GUIDE.md` for detailed instructions on creating custom reading modes.

## Troubleshooting

### Mode picker not showing modes

**Problem**: Mode picker opens but shows no modes.

**Solution**: Make sure `initializeReadingModeSystem()` is called before the picker opens.

```typescript
// Check if initialized
import { getReadingModeSystemStatus } from '../lib/reading-modes';

console.log(getReadingModeSystemStatus());
// Should show isInitialized: true and modeCount > 0
```

### Token not rendering

**Problem**: Screen is blank when reading starts.

**Solution**: Ensure mode engine is integrated with RSVP engine:

```typescript
useEffect(() => {
  if (engine.current) {
    readingModeEngine.integrateRSVPEngine(engine.current);
  }
}, [engine]);
```

### Config not saving

**Problem**: Mode configuration resets after closing app.

**Solution**: Zustand store uses AsyncStorage. Check permissions:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Test storage
AsyncStorage.setItem('test', 'value').then(() =>
  console.log('Storage working')
);
```

## Support

For more detailed documentation:

- `REGISTRY_GUIDE.md` - Complete system architecture guide
- `README.md` - Advanced mode implementations
- Type definitions in `types.ts` - Full TypeScript API

## Example Repository Structure

```
app/
├── _layout.tsx                 # Initialize system here
├── reader/
│   └── [id].tsx                # Integrate RSVP + Mode engine
├── settings/
│   └── reading-modes.tsx       # Mode configuration screen

lib/
└── reading-modes/
    ├── index.ts                # Main exports
    ├── init.ts                 # Initialization
    ├── types.ts                # TypeScript types
    ├── registry.ts             # Mode registry
    ├── engine.ts               # Mode orchestrator
    ├── utils.ts                # Helper functions
    └── modes/
        ├── index.ts            # Mode registration
        ├── single-word-rsvp.tsx
        ├── multi-word-rsvp.tsx
        └── ...

stores/
└── reading-mode-store.ts       # Zustand store

components/
└── ModePicker.tsx              # Mode selection UI
```

Happy reading!
