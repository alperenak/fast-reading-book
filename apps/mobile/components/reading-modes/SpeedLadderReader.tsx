/**
 * Speed Ladder Reader Component
 * Progressive WPM increase with comprehension monitoring
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';
import { RSVPEngine } from '../../lib/rsvp/engine';
import { SpeedLadderEngine } from '../../lib/reading-modes/speed-ladder';
import { RSVPToken } from '@fastread/shared';

interface Props {
  text: string;
  startWPM?: number;
  targetWPM?: number;
  onComplete?: () => void;
}

export function SpeedLadderReader({
  text,
  startWPM = 200,
  targetWPM = 500,
  onComplete,
}: Props) {
  const colors = useSettingsStore(s => s.colors);

  const [speedLadder] = useState(() => new SpeedLadderEngine({
    startWPM,
    targetWPM,
    stepInterval: 120, // 2 minutes
    stepIncrement: 10, // 10%
    incrementType: 'percentage',
  }));

  const [rsvpEngine, setRsvpEngine] = useState<RSVPEngine | null>(null);
  const [currentToken, setCurrentToken] = useState<RSVPToken | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWPM, setCurrentWPM] = useState(startWPM);
  const [progress, setProgress] = useState(0);
  const [timeToNextStep, setTimeToNextStep] = useState(120);
  const [showComprehensionCheck, setShowComprehensionCheck] = useState(false);
  const [comprehensionQuestion, setComprehensionQuestion] = useState('');

  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const engine = new RSVPEngine(text, startWPM);
    engine.on({
      onTokenChange: (token) => {
        setCurrentToken(token);
      },
      onStateChange: (state) => {
        setIsPlaying(state.is_playing);
        setProgress(state.progress);
      },
      onComplete: () => {
        speedLadder.pause();
        onComplete?.();
      },
    });

    setRsvpEngine(engine);
    speedLadder.start();

    // Update ladder state periodically
    const interval = setInterval(() => {
      const state = speedLadder.getState();
      setCurrentWPM(state.currentWPM);
      setTimeToNextStep(state.timeToNextStep);

      // Update RSVP engine speed
      if (state.currentWPM !== engine.getState().speed) {
        engine.setSpeed(state.currentWPM);
      }

      // Animate progress
      Animated.timing(progressAnim, {
        toValue: speedLadder.getProgress(),
        duration: 300,
        useNativeDriver: false,
      }).start();

      // Check if step is about to change
      if (state.timeToNextStep <= 10 && state.timeToNextStep > 0) {
        // Pulse animation
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        ]).start();
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      engine.destroy();
      speedLadder.stop();
    };
  }, [text]);

  const togglePlayPause = useCallback(() => {
    if (!rsvpEngine) return;
    const state = rsvpEngine.getState();
    if (state.is_playing) {
      rsvpEngine.pause();
      speedLadder.pause();
    } else if (state.is_paused) {
      rsvpEngine.resume();
      speedLadder.resume();
    } else {
      rsvpEngine.play();
      speedLadder.start();
    }
  }, [rsvpEngine]);

  const handleComprehensionSubmit = useCallback((score: number) => {
    speedLadder.submitComprehensionCheck(score);
    setShowComprehensionCheck(false);

    const state = speedLadder.getState();
    if (state.averageComprehension < 0.7) {
      // Show warning about falling back
    }
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const state = speedLadder.getState();
  const comprehensionColor = state.averageComprehension >= 0.8
    ? '#4CAF50'
    : state.averageComprehension >= 0.7
    ? '#FF9800'
    : '#F44336';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Speed Ladder Info */}
      <View style={styles.ladderInfo}>
        <View style={styles.ladderHeader}>
          <Text style={[styles.ladderTitle, { color: colors.text }]}>Speed Ladder</Text>
          <View style={styles.stepBadge}>
            <Text style={[styles.stepText, { color: colors.primary }]}>
              Step {state.currentStep + 1}/{state.totalSteps}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={[styles.progressBarContainer, { backgroundColor: colors.border }]}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                backgroundColor: colors.primary,
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="speedometer" size={24} color={colors.primary} />
            <Animated.Text
              style={[
                styles.statValue,
                { color: colors.text, transform: [{ scale: pulseAnim }] },
              ]}
            >
              {currentWPM}
            </Animated.Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Current WPM
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="timer" size={24} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatTime(timeToNextStep)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Next Step
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="analytics" size={24} color={comprehensionColor} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {Math.round(state.averageComprehension * 100)}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Comprehension
            </Text>
          </View>
        </View>

        {/* Fallback Warning */}
        {state.fallbackCount > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color="#FF9800" />
            <Text style={[styles.warningText, { color: '#FF9800' }]}>
              Speed reduced {state.fallbackCount} time(s) due to comprehension
            </Text>
          </View>
        )}

        {/* Plateau Indicator */}
        {state.isPlateau && (
          <View style={[styles.plateauBanner, { backgroundColor: colors.primary + '20' }]}>
            <Ionicons name="trending-up" size={20} color={colors.primary} />
            <Text style={[styles.plateauText, { color: colors.primary }]}>
              You've reached a plateau. Keep practicing!
            </Text>
          </View>
        )}
      </View>

      {/* RSVP Display */}
      <View style={styles.rsvpContainer}>
        <Text style={[styles.rsvpText, { color: colors.text }]}>
          {currentToken?.cleaned_text || ''}
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.playBtn, { backgroundColor: colors.primary }]}
          onPress={togglePlayPause}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={36}
            color="#FFF"
          />
        </TouchableOpacity>
      </View>

      {/* Speed History Chart (Simple visualization) */}
      <View style={styles.historyContainer}>
        <Text style={[styles.historyTitle, { color: colors.text }]}>Speed History</Text>
        <View style={styles.historyChart}>
          {state.speedHistory.slice(-10).map((item, index) => {
            const heightPercent = ((item.wpm - startWPM) / (targetWPM - startWPM)) * 100;
            const barColor = item.reason === 'comprehension_fallback'
              ? '#F44336'
              : item.reason === 'manual_adjustment'
              ? '#FF9800'
              : colors.primary;

            return (
              <View key={index} style={styles.historyBar}>
                <View
                  style={[
                    styles.historyBarFill,
                    {
                      backgroundColor: barColor,
                      height: `${Math.max(10, heightPercent)}%`,
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* Comprehension Check Modal */}
      <Modal
        visible={showComprehensionCheck}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Quick Check
            </Text>
            <Text style={[styles.modalQuestion, { color: colors.text }]}>
              {comprehensionQuestion || 'How well did you understand the last section?'}
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#F44336' }]}
                onPress={() => handleComprehensionSubmit(0.4)}
              >
                <Text style={styles.modalBtnText}>Poor</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#FF9800' }]}
                onPress={() => handleComprehensionSubmit(0.7)}
              >
                <Text style={styles.modalBtnText}>Fair</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#4CAF50' }]}
                onPress={() => handleComprehensionSubmit(0.9)}
              >
                <Text style={styles.modalBtnText}>Good</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  ladderInfo: {
    marginBottom: 20,
  },
  ladderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  ladderTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  stepBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FF6B3520',
  },
  stepText: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FFF3E0',
    marginBottom: 12,
  },
  warningText: {
    fontSize: 14,
    flex: 1,
  },
  plateauBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },
  plateauText: {
    fontSize: 14,
    flex: 1,
    fontWeight: '600',
  },
  rsvpContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rsvpText: {
    fontSize: 48,
    fontWeight: '600',
  },
  controls: {
    alignItems: 'center',
    marginVertical: 20,
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyContainer: {
    marginTop: 20,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  historyChart: {
    flexDirection: 'row',
    height: 80,
    gap: 4,
    alignItems: 'flex-end',
  },
  historyBar: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  historyBarFill: {
    borderRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    padding: 24,
    borderRadius: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalQuestion: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
