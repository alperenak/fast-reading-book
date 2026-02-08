import { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { getORPCharacter, ORPResult } from '../../lib/rsvp/orp';
import { useSettingsStore } from '../../stores/settings-store';

export interface WordDisplayProps {
  word: string | null;
  fontSize?: number;
  orpColor?: string;
  textColor?: string;
  backgroundColor?: string;
}

export function WordDisplay({
  word,
  fontSize = 36,
  orpColor,
  textColor,
  backgroundColor,
}: WordDisplayProps) {
  const colors = useSettingsStore((s) => s.colors);

  const resolvedTextColor = textColor ?? colors.text;
  const resolvedBg = backgroundColor ?? colors.background;
  const resolvedOrpColor = orpColor ?? colors.primary;

  const { width: screenWidth } = useWindowDimensions();
  // Dynamically scale font for long words so they don't truncate
  // Courier is monospace: each char is ~0.6 * fontSize wide
  const adjustedFontSize = useMemo(() => {
    if (!word) return fontSize;
    const containerWidth = screenWidth - 48; // account for padding
    const charWidthRatio = 0.62;
    const estimatedWidth = word.length * charWidthRatio * fontSize;
    if (estimatedWidth > containerWidth) {
      return Math.max(fontSize * (containerWidth / estimatedWidth), 14);
    }
    return fontSize;
  }, [word, fontSize, screenWidth]);

  const opacity = useSharedValue(1);

  useEffect(() => {
    if (word) {
      opacity.value = 0.4;
      opacity.value = withTiming(1, { duration: 80 });
    }
  }, [word]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const orp: ORPResult | null = word ? getORPCharacter(word) : null;

  return (
    <View
      style={[styles.container, { backgroundColor: resolvedBg }]}
      accessibilityLabel={word ?? 'RSVP kelime gösterimi'}
      accessibilityRole="text"
    >
      {/* Center guide line */}
      <View style={[styles.guideLine, { backgroundColor: resolvedOrpColor + "26" }]} />

      {orp ? (
        <Animated.View style={[styles.wordRow, animatedStyle]}>
          {/* Before ORP — right-aligned so it flows into the ORP char */}
          <View style={styles.beforeContainer}>
            <Animated.Text
              style={[styles.text, { fontSize: adjustedFontSize, color: resolvedTextColor }]}
              numberOfLines={1}
            >
              {orp.before}
            </Animated.Text>
          </View>

          {/* ORP character — fixed at horizontal center */}
          <Animated.Text
            style={[
              styles.text,
              styles.orpChar,
              { fontSize: adjustedFontSize, color: resolvedOrpColor },
            ]}
          >
            {orp.char}
          </Animated.Text>

          {/* After ORP — left-aligned, flows away from center */}
          <View style={styles.afterContainer}>
            <Animated.Text
              style={[styles.text, { fontSize: adjustedFontSize, color: resolvedTextColor }]}
              numberOfLines={1}
            >
              {orp.after}
            </Animated.Text>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  guideLine: {
    position: 'absolute',
    top: 10,
    bottom: 10,
    left: '50%',
    width: 1,
    
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  beforeContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  afterContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  text: {
    fontFamily: 'Courier',
    fontWeight: '500',
  },
  orpChar: {
    fontWeight: '800',
  },
});
