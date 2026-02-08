import { useEffect, useRef, useState, useCallback } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

export interface RSVPControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  isComplete: boolean;
  onPlayPause: () => void;
  onForward: () => void;
  onBackward: () => void;
  onForwardSentence: () => void;
  onRewindSentence: () => void;
  onRewindWords: (count?: number) => void;
  onToggleFullScreen?: () => void;
  hapticEnabled?: boolean;
  autoHide?: boolean;
  /** Content rendered inside the gesture-responsive display area */
  displayContent?: React.ReactNode;
  /** Content rendered below controls (progress bar, info, etc.) */
  children?: React.ReactNode;
}

export function RSVPControls({
  isPlaying,
  isPaused,
  isComplete,
  onPlayPause,
  onForward,
  onBackward,
  onForwardSentence,
  onRewindSentence,
  onRewindWords,
  onToggleFullScreen,
  hapticEnabled = true,
  autoHide = true,
  displayContent,
  children,
}: RSVPControlsProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsOpacity = useSharedValue(1);

  const haptic = useCallback(() => {
    if (hapticEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [hapticEnabled]);

  // Auto-hide controls after 3 seconds of playback
  useEffect(() => {
    if (!autoHide) return;

    if (isPlaying) {
      hideTimerRef.current = setTimeout(() => {
        controlsOpacity.value = withTiming(0, { duration: 300 });
        setControlsVisible(false);
      }, 3000);
    } else {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      controlsOpacity.value = withTiming(1, { duration: 200 });
      setControlsVisible(true);
    }

    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isPlaying, autoHide]);

  const showControls = useCallback(() => {
    controlsOpacity.value = withTiming(1, { duration: 200 });
    setControlsVisible(true);

    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (isPlaying && autoHide) {
      hideTimerRef.current = setTimeout(() => {
        controlsOpacity.value = withTiming(0, { duration: 300 });
        setControlsVisible(false);
      }, 3000);
    }
  }, [isPlaying, autoHide]);

  // --- Gesture handlers (only on display area) ---
  const handleTap = useCallback(() => {
    if (!controlsVisible) {
      showControls();
    } else {
      haptic();
      onPlayPause();
    }
  }, [controlsVisible, showControls, haptic, onPlayPause]);

  const handleSwipeLeft = useCallback(() => {
    haptic();
    onRewindSentence();
    showControls();
  }, [haptic, onRewindSentence, showControls]);

  const handleSwipeRight = useCallback(() => {
    haptic();
    onForwardSentence();
    showControls();
  }, [haptic, onForwardSentence, showControls]);

  const handleDoubleTap = useCallback(() => {
    haptic();
    onToggleFullScreen?.();
  }, [haptic, onToggleFullScreen]);

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(handleDoubleTap)();
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    runOnJS(handleTap)();
  });

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .onEnd((event) => {
      if (event.translationX < -50) {
        runOnJS(handleSwipeLeft)();
      } else if (event.translationX > 50) {
        runOnJS(handleSwipeRight)();
      }
    });

  const composed = Gesture.Race(
    doubleTapGesture,
    Gesture.Simultaneous(tapGesture, swipeGesture)
  );

  const animatedControlStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  // --- Button handlers ---
  const handleRewind = useCallback(() => {
    haptic();
    onRewindSentence();
    showControls();
  }, [haptic, onRewindSentence, showControls]);

  const handleForwardPress = useCallback(() => {
    haptic();
    onForwardSentence();
    showControls();
  }, [haptic, onForwardSentence, showControls]);

  const handlePlayPause = useCallback(() => {
    haptic();
    onPlayPause();
    showControls();
  }, [haptic, onPlayPause, showControls]);

  return (
    <View style={styles.wrapper}>
      {/* Gesture-responsive display area (only covers the word display) */}
      <GestureDetector gesture={composed}>
        <View style={styles.displayArea}>{displayContent}</View>
      </GestureDetector>

      {/* Extra content (progress, info) — no gestures */}
      {children}

      {/* Control buttons — separate from gesture area */}
      <Animated.View
        style={[styles.controlsContainer, animatedControlStyle]}
        pointerEvents={controlsVisible ? 'auto' : 'none'}
      >
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.sideBtn}
            onPress={handleRewind}
            onLongPress={() => { haptic(); onRewindWords(5); showControls(); }}
            activeOpacity={0.7}
          >
            <Ionicons name="play-back" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playBtn, { backgroundColor: colors.primary }]}
            onPress={handlePlayPause}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={32}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sideBtn}
            onPress={handleForwardPress}
            onLongPress={() => { haptic(); onForward(); showControls(); }}
            activeOpacity={0.7}
          >
            <Ionicons name="play-forward" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  displayArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  controlsContainer: {
    paddingVertical: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  sideBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
