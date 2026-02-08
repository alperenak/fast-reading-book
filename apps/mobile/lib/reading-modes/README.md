# Advanced Reading Modes for FastRead

Complete implementation of 5 hybrid/combination and advanced reading modes for the FastRead speed reading app.

## Overview

This package provides advanced reading modes that combine multiple reading techniques, adapt to user behavior, and optimize the reading experience through AI-driven features, customization, and mindfulness.

## Modes

### 1. Smart Auto-Switch Mode

AI-driven mode that automatically switches between reading modes based on content analysis and user behavior.

**Features:**
- Content type detection (dialogue, action, description)
- Reading fatigue detection via speed variance analysis
- Automatic mode switching (RSVP Fast, Line Focus, Scroll, Pause for Comprehension)
- Dynamic WPM adjustment based on content type
- Real-time metrics and transition history

**Files:**
- `lib/reading-modes/smart-auto-switch.ts` - Engine with content detection algorithms
- `components/reading-modes/SmartAutoSwitchReader.tsx` - React Native component

**Usage:**
```tsx
import { SmartAutoSwitchReader } from '../components/reading-modes/SmartAutoSwitchReader';

<SmartAutoSwitchReader
  text={bookContent}
  baseWPM={250}
  onComplete={() => console.log('Reading completed')}
/>
```

**Configuration:**
```typescript
const config: SmartAutoSwitchConfig = {
  enableContentDetection: true,
  enableFatigueDetection: true,
  enableComprehensionChecks: true,
  fatigueThreshold: 0.25,
  comprehensionInterval: 500,
  modePreferences: {
    dialogue: ReadingMode.LINE_FOCUS,
    action: ReadingMode.RSVP_FAST,
    description: ReadingMode.SCROLL,
    normal: ReadingMode.RSVP_NORMAL,
  },
};
```

### 2. Custom Mode Builder

Visual drag-and-drop configurator for mixing features from all reading modes.

**Features:**
- 25+ configurable features across 7 categories
- Feature compatibility validation
- Built-in presets (Speed Demon, Focus Master, Accessibility Pro, Eye Trainer)
- Preset import/export as JSON
- Visual settings configurator with sliders, toggles, color pickers

**Files:**
- `lib/reading-modes/custom-mode-builder.ts` - Builder engine with feature definitions
- `components/reading-modes/CustomModeBuilder.tsx` - Visual configurator UI

**Usage:**
```tsx
import { CustomModeBuilderUI } from '../components/reading-modes/CustomModeBuilder';

<CustomModeBuilderUI
  onSave={(preset) => savePreset(preset)}
  onCancel={() => navigation.goBack()}
  editingPreset={existingPreset}
/>
```

**Feature Categories:**
- RSVP Features: ORP Highlight, Multi-Word, Chunked, Gradient
- Typography: Bionic Bold, BeeLine Gradient, Focus Spot
- Eye Training: Peripheral Guides, Saccade Markers, Meta Guide
- Focus/ADHD: Timer, Auto Breaks, Distraction Blocker
- Accessibility: Dyslexia Font, High Contrast, Line/Word Spacing
- Display: Speed Indicator, Progress Bar, Sentence Preview
- Animation: Smooth Transitions, Bounce Effect, Fade In/Out

### 3. Dual-Column Mode

Side-by-side text display with synchronized scrolling for translation and comparison.

**Features:**
- Sentence-level alignment between columns
- Synchronized/independent scrolling modes
- Visual highlighting of aligned text
- Support for translation, parallel reading, or comparison
- Column ratio adjustment
- Difference highlighting

**Files:**
- `lib/reading-modes/dual-column.ts` - Alignment engine with Levenshtein similarity
- `components/reading-modes/DualColumnReader.tsx` - React Native component

**Usage:**
```tsx
import { DualColumnReader } from '../components/reading-modes/DualColumnReader';

<DualColumnReader
  leftText={originalText}
  rightText={translatedText}
  leftTitle="English"
  rightTitle="Turkish"
  type={DualColumnType.TRANSLATION}
/>
```

**Alignment:**
The engine uses sentence boundary detection for intelligent alignment:
```typescript
const alignmentMap = engine.createSentenceAlignmentMap(leftTokens, rightTokens);
const syncedIndex = engine.syncLeftToRight(currentIndex);
```

### 4. Speed Ladder Mode

Progressive WPM increase with automatic fallback on comprehension drops.

**Features:**
- Gradual speed increase (absolute or percentage-based)
- Automatic comprehension monitoring
- Smart fallback when comprehension drops below threshold
- Plateau detection
- Speed history visualization
- Configurable step intervals and increments

**Files:**
- `lib/reading-modes/speed-ladder.ts` - Ladder engine with metrics
- `components/reading-modes/SpeedLadderReader.tsx` - React Native component

**Usage:**
```tsx
import { SpeedLadderReader } from '../components/reading-modes/SpeedLadderReader';

<SpeedLadderReader
  text={content}
  startWPM={200}
  targetWPM={500}
  onComplete={() => console.log('Ladder completed')}
/>
```

**Configuration:**
```typescript
const config: SpeedLadderConfig = {
  startWPM: 200,
  targetWPM: 500,
  stepInterval: 120, // 2 minutes
  stepIncrement: 10, // 10% increase
  incrementType: 'percentage',
  comprehensionThreshold: 0.7,
  fallbackAmount: 20,
  maxFallbacks: 3,
};
```

### 5. Zen Reading Mode

Minimalist mode with breathing exercises, ambient animations, and mindfulness.

**Features:**
- Pre-reading breathing exercises (Box, 4-7-8, Equal, Calm)
- Ambient background animations (waves, particles, gradient)
- Single-sentence display with fade transitions
- Meditation timer
- Gentle reminders
- Optional soundscapes
- Reading statistics

**Files:**
- `lib/reading-modes/zen-reading.ts` - Zen engine with breathing patterns
- `components/reading-modes/ZenReader.tsx` - React Native component

**Usage:**
```tsx
import { ZenReader } from '../components/reading-modes/ZenReader';

<ZenReader
  text={content}
  onComplete={() => console.log('Session completed')}
/>
```

**Breathing Patterns:**
```typescript
const patterns = {
  box: [inhale(4), hold(4), exhale(4), hold(4)],
  '478': [inhale(4), hold(7), exhale(8)],
  equal: [inhale(5), exhale(5)],
  calm: [inhale(4), hold(2), exhale(6), pause(2)],
};
```

## Integration

### Add to existing reader:

```typescript
import { useReadingModes, ReadingModeType } from '../hooks/useReadingModes';

function ReaderScreen() {
  const { currentMode, setMode } = useReadingModes();

  return (
    <View>
      {currentMode === ReadingModeType.SMART_AUTO_SWITCH && (
        <SmartAutoSwitchReader text={text} baseWPM={wpm} />
      )}
      {currentMode === ReadingModeType.DUAL_COLUMN && (
        <DualColumnReader leftText={text} rightText={translation} />
      )}
      {/* ... other modes */}
    </View>
  );
}
```

### Mode selector:

```typescript
<TouchableOpacity onPress={() => setMode(ReadingModeType.SPEED_LADDER)}>
  <Text>Speed Ladder</Text>
</TouchableOpacity>
```

## NPM Dependencies

All modes use existing dependencies from your `package.json`:

- `zustand` - State management
- `@react-native-async-storage/async-storage` - Persistence
- `@react-native-community/slider` - Settings controls
- `react-native-reanimated` (optional) - Advanced animations
- `expo-linear-gradient` - Zen mode backgrounds

**No additional packages required!**

## TypeScript Types

All modes are fully typed with TypeScript:

```typescript
// Smart Auto-Switch
interface SmartAutoSwitchConfig { ... }
enum ReadingMode { ... }
enum ContentType { ... }

// Custom Mode Builder
interface FeatureConfig { ... }
interface CustomModePreset { ... }
enum FeatureType { ... }

// Dual Column
interface DualColumnConfig { ... }
interface AlignmentMap { ... }

// Speed Ladder
interface SpeedLadderConfig { ... }
interface SpeedLadderState { ... }

// Zen Reading
interface ZenReadingConfig { ... }
interface BreathingPattern { ... }
```

## Performance Considerations

### Smart Auto-Switch
- Content detection runs every 20 tokens (lightweight)
- Speed variance calculated with rolling window of 20 samples
- O(1) mode switching

### Custom Mode Builder
- Feature validation runs once on preset creation
- Lazy-loaded feature settings
- Minimal re-renders with Zustand

### Dual Column
- Sentence alignment cached after initial parse
- Efficient token mapping with Map data structure
- Optional Levenshtein for similarity (can be disabled)

### Speed Ladder
- Interval-based state updates (1 second)
- History limited to last 10 data points for visualization
- No heavy computations during reading

### Zen Reading
- Breathing animations use native driver
- Sentence parsing done once on initialization
- Minimal UI updates during transitions

## Testing

Each mode includes comprehensive logic that can be unit tested:

```typescript
// Example test for Speed Ladder
import { SpeedLadderEngine } from './speed-ladder';

describe('SpeedLadderEngine', () => {
  it('should increase speed after step interval', () => {
    const engine = new SpeedLadderEngine({ startWPM: 200, stepIncrement: 10 });
    engine.start();
    // Fast-forward time
    jest.advanceTimersByTime(121000);
    expect(engine.getState().currentWPM).toBe(220);
  });

  it('should fallback on low comprehension', () => {
    const engine = new SpeedLadderEngine({ fallbackAmount: 20 });
    engine.submitComprehensionCheck(0.5); // Below threshold
    expect(engine.getState().fallbackCount).toBe(1);
  });
});
```

## Accessibility

All modes follow accessibility best practices:

- High contrast options
- Screen reader support (via appropriate labels)
- Large touch targets (56x56 minimum)
- Keyboard navigation support (where applicable)
- Respects system font scaling

## Future Enhancements

Potential additions:
- [ ] Voice control for Zen mode
- [ ] AI comprehension question generation for Speed Ladder
- [ ] Cloud sync for Custom Mode presets
- [ ] Social sharing of reading modes
- [ ] Multi-language support for Dual Column alignment
- [ ] Haptic feedback patterns for breathing exercises
- [ ] Eye-tracking integration for Smart Auto-Switch

## License

Part of the FastRead project.

## Credits

- Smart content detection inspired by NLP research
- Breathing patterns from meditation apps
- Dual-column alignment based on parallel corpus research
- Speed ladder concept from athletic training principles
