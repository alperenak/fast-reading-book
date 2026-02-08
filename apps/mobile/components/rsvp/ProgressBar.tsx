import { useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableWithoutFeedback,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { getEstimatedReadingTime } from '../../lib/rsvp/pacer';
import { useSettingsStore } from '../../stores/settings-store';

export interface ProgressBarProps {
  currentIndex: number;
  totalTokens: number;
  speed: number;
  isPlaying: boolean;
  chapterIndex?: number;
  totalChapters?: number;
  onSeek?: (percent: number) => void;
  minimal?: boolean;
}

export function ProgressBar({
  currentIndex,
  totalTokens,
  speed,
  isPlaying,
  chapterIndex,
  totalChapters,
  onSeek,
  minimal = false,
}: ProgressBarProps) {
  const colors = useSettingsStore((s) => s.colors);
  const barWidth = useSharedValue(0);
  const progress = totalTokens > 1 ? currentIndex / (totalTokens - 1) : 0;
  const percent = Math.round(progress * 100);

  const remainingTokens = Math.max(0, totalTokens - currentIndex - 1);
  const est = getEstimatedReadingTime(remainingTokens, speed);

  const animatedFill = useAnimatedStyle(() => ({
    width: withTiming(`${progress * 100}%`, { duration: 120 }),
  }));

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    barWidth.value = e.nativeEvent.layout.width;
  }, []);

  const handlePress = useCallback(
    (e: { nativeEvent: { locationX: number } }) => {
      if (!onSeek || barWidth.value === 0) return;
      const pct = (e.nativeEvent.locationX / barWidth.value) * 100;
      onSeek(Math.max(0, Math.min(100, pct)));
    },
    [onSeek]
  );

  if (minimal && isPlaying) {
    return (
      <View style={styles.minimalContainer}>
        <View style={styles.minimalTrack} onLayout={handleLayout}>
          <Animated.View style={[styles.minimalFill, { backgroundColor: colors.primary }, animatedFill]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Scrubbing bar */}
      <TouchableWithoutFeedback onPress={handlePress}>
        <View style={styles.track} onLayout={handleLayout}>
          <Animated.View style={[styles.fill, { backgroundColor: colors.primary }, animatedFill]} />
        </View>
      </TouchableWithoutFeedback>

      {/* Info row */}
      <View style={styles.infoRow}>
        <Text style={[styles.infoText, { color: colors.textTertiary }]}>
          %{percent}
        </Text>
        <Text style={[styles.infoText, { color: colors.textTertiary }]}>
          Kelime {formatNumber(currentIndex + 1)} / {formatNumber(totalTokens)}
        </Text>
        {chapterIndex != null && totalChapters != null && (
          <Text style={[styles.infoText, { color: colors.textTertiary }]}>
            Bölüm {chapterIndex} / {totalChapters}
          </Text>
        )}
        <Text style={[styles.infoText, { color: colors.textTertiary }]}>
          {est.minutes > 0
            ? `~${est.minutes} dk ${est.seconds} sn kaldı`
            : `~${est.seconds} sn kaldı`}
        </Text>
      </View>
    </View>
  );
}

function formatNumber(n: number): string {
  return n.toLocaleString('tr-TR');
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  track: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    flexWrap: 'wrap',
    gap: 4,
  },
  infoText: {
    fontSize: 11,
    },
  minimalContainer: {
    paddingHorizontal: 20,
  },
  minimalTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  minimalFill: {
    height: '100%',
    borderRadius: 2,
  },
});
