/**
 * Zen Reader Component
 * Minimalist reading with breathing exercises and ambient animations
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
// LinearGradient not installed - using plain View fallback
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';
import { tokenizeText } from '../../lib/rsvp/tokenizer';
import {
  ZenReadingEngine,
  BREATHING_PATTERNS,
  ZenState,
} from '../../lib/reading-modes/zen-reading';

interface Props {
  text: string;
  onComplete?: () => void;
}

const { width, height } = Dimensions.get('window');

export function ZenReader({ text, onComplete }: Props) {
  const colors = useSettingsStore(s => s.colors);

  const [engine] = useState(() => new ZenReadingEngine({
    enableBreathingExercise: true,
    breathingDuration: 60,
    breathingPattern: 'box',
    ambientAnimation: 'gradient',
    sentenceTransition: 'fade',
    enableMeditationTimer: true,
    meditationDuration: 20,
  }));

  const [zenState, setZenState] = useState<ZenState>(engine.getState());
  const [currentSentence, setCurrentSentence] = useState<string>('');
  const [breathingInstruction, setBreathingInstruction] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  const gradientAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const tokens = tokenizeText(text);
    engine.parseSentences(tokens);

    engine.onBreathingPhase((phase, instruction) => {
      setBreathingInstruction(instruction);

      // Breathing animation
      const duration = BREATHING_PATTERNS[engine.getConfig().breathingPattern]
        .phases.find(p => p.action === phase)?.duration || 4;

      if (phase === 'inhale') {
        Animated.timing(breathAnim, {
          toValue: 1.3,
          duration: duration * 1000,
          useNativeDriver: true,
        }).start();
      } else if (phase === 'exhale') {
        Animated.timing(breathAnim, {
          toValue: 0.7,
          duration: duration * 1000,
          useNativeDriver: true,
        }).start();
      }
    });

    engine.onSessionComplete(() => {
      onComplete?.();
    });

    engine.start((state) => {
      setZenState(state);
      if (state.phase === 'reading') {
        const sentence = engine.getCurrentSentence();
        setCurrentSentence(sentence?.text || '');
      }
    });

    // Ambient gradient animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(gradientAnim, {
          toValue: 1,
          duration: 5000,
          useNativeDriver: false,
        }),
        Animated.timing(gradientAnim, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    return () => {
      engine.destroy();
    };
  }, [text]);

  const handleNext = useCallback(() => {
    if (zenState.isTransitioning) return;

    // Fade out
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      engine.nextSentence();
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  }, [zenState.isTransitioning]);

  const handlePrevious = useCallback(() => {
    if (zenState.isTransitioning) return;

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      engine.previousSentence();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  }, [zenState.isTransitioning]);

  const handlePause = useCallback(() => {
    if (zenState.phase === 'paused') {
      engine.resume();
    } else {
      engine.pause();
    }
  }, [zenState.phase]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Gradient animation simplified (no expo-linear-gradient)
  const _gradientOpacity = gradientAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  // Breathing Exercise Phase
  if (zenState.phase === 'breathing') {
    const pattern = BREATHING_PATTERNS[engine.getConfig().breathingPattern];

    return (
      <View style={[styles.container, { backgroundColor: '#F5F5F0' }]}>
        <View style={styles.breathingContainer}>
          <Text style={[styles.breathingTitle, { color: '#2C3E50' }]}>
            Prepare to Read
          </Text>
          <Text style={[styles.breathingSubtitle, { color: '#7F8C8D' }]}>
            {pattern.name}
          </Text>

          <Animated.View
            style={[
              styles.breathCircle,
              {
                transform: [{ scale: breathAnim }],
                backgroundColor: '#4ECDC440',
              },
            ]}
          />

          <Text style={[styles.breathingInstruction, { color: '#2C3E50' }]}>
            {breathingInstruction}
          </Text>

          <Text style={[styles.breathingCycle, { color: '#95A5A6' }]}>
            Cycle {zenState.breathingCycleCount + 1}
          </Text>
        </View>
      </View>
    );
  }

  // Reading Phase
  return (
    <Animated.View style={styles.container}>
      {/* Ambient Background */}
      <Animated.View style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#F5F5F0' }]} />
      </Animated.View>

      {/* Meditation Timer */}
      {engine.getConfig().enableMeditationTimer && (
        <View style={styles.timerContainer}>
          <Ionicons name="timer-outline" size={20} color="#95A5A6" />
          <Text style={[styles.timerText, { color: '#7F8C8D' }]}>
            {formatTime(zenState.meditationTimeRemaining)}
          </Text>
        </View>
      )}

      {/* Sentence Display */}
      <Animated.View
        style={[
          styles.sentenceContainer,
          { opacity: fadeAnim },
        ]}
      >
        <Text style={[styles.sentence, { color: '#2C3E50' }]}>
          {currentSentence}
        </Text>
      </Animated.View>

      {/* Progress Dots (Minimal) */}
      <View style={styles.dotsContainer}>
        {Array.from({ length: Math.min(5, zenState.totalSentences) }).map((_, idx) => {
          const isActive = idx === Math.min(4, zenState.currentSentenceIndex);
          return (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor: isActive ? '#4ECDC4' : '#BDC3C7',
                  width: isActive ? 12 : 8,
                  height: isActive ? 12 : 8,
                },
              ]}
            />
          );
        })}
      </View>

      {/* Controls (Minimal) */}
      <View style={styles.controls}>
        <TouchableOpacity
          onPress={handlePrevious}
          style={styles.controlBtn}
          disabled={zenState.currentSentenceIndex === 0}
        >
          <Ionicons
            name="chevron-back"
            size={32}
            color={zenState.currentSentenceIndex === 0 ? '#BDC3C7' : '#7F8C8D'}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePause}
          style={[styles.pauseBtn, { backgroundColor: '#4ECDC420' }]}
        >
          <Ionicons
            name={zenState.phase === 'paused' ? 'play' : 'pause'}
            size={28}
            color="#2C3E50"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNext}
          style={styles.controlBtn}
          disabled={zenState.currentSentenceIndex >= zenState.totalSentences - 1}
        >
          <Ionicons
            name="chevron-forward"
            size={32}
            color={
              zenState.currentSentenceIndex >= zenState.totalSentences - 1
                ? '#BDC3C7'
                : '#7F8C8D'
            }
          />
        </TouchableOpacity>
      </View>

      {/* Stats (Hidden, bottom) */}
      <View style={styles.stats}>
        <Text style={[styles.statsText, { color: '#95A5A6' }]}>
          {zenState.currentSentenceIndex + 1} / {zenState.totalSentences}
        </Text>
        <Text style={[styles.statsText, { color: '#95A5A6' }]}>
          {zenState.wordsRead} words
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  breathingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  breathingTitle: {
    fontSize: 32,
    fontWeight: '300',
    marginBottom: 8,
  },
  breathingSubtitle: {
    fontSize: 18,
    fontWeight: '300',
    marginBottom: 60,
  },
  breathCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginVertical: 40,
  },
  breathingInstruction: {
    fontSize: 24,
    fontWeight: '300',
    textAlign: 'center',
    marginTop: 40,
  },
  breathingCycle: {
    fontSize: 16,
    marginTop: 20,
  },
  timerContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '300',
  },
  sentenceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  sentence: {
    fontSize: 28,
    fontFamily: 'serif',
    lineHeight: 48,
    textAlign: 'center',
    fontWeight: '300',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 40,
  },
  dot: {
    borderRadius: 6,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 60,
    marginBottom: 40,
  },
  controlBtn: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 20,
  },
  statsText: {
    fontSize: 14,
    fontWeight: '300',
  },
});
