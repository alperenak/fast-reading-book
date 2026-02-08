/**
 * Smart Auto-Switch Reader Component
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';
import { RSVPToken } from '@fastread/shared';
import {
  SmartAutoSwitchEngine,
  ReadingMode,
  ContentType,
  DEFAULT_SMART_AUTO_CONFIG,
} from '../../lib/reading-modes/smart-auto-switch';
import { RSVPEngine } from '../../lib/rsvp/engine';
import { tokenizeText } from '../../lib/rsvp/tokenizer';

interface Props {
  text: string;
  baseWPM: number;
  onComplete?: () => void;
}

export function SmartAutoSwitchReader({ text, baseWPM, onComplete }: Props) {
  const colors = useSettingsStore(s => s.colors);
  const [smartEngine] = useState(() => new SmartAutoSwitchEngine());
  const [rsvpEngine, setRsvpEngine] = useState<RSVPEngine | null>(null);
  const [tokens, setTokens] = useState<RSVPToken[]>([]);
  const [currentMode, setCurrentMode] = useState<ReadingMode>(ReadingMode.RSVP_NORMAL);
  const [currentToken, setCurrentToken] = useState<RSVPToken | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(baseWPM);
  const [contentType, setContentType] = useState<ContentType>(ContentType.NORMAL);
  const [showModeTransition, setShowModeTransition] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const parsedTokens = tokenizeText(text);
    setTokens(parsedTokens);

    const engine = new RSVPEngine(text, baseWPM);
    engine.on({
      onTokenChange: (token, index) => {
        setCurrentToken(token);
        setCurrentIndex(index);

        // Process with smart engine
        const result = smartEngine.processToken(
          parsedTokens,
          index,
          currentSpeed,
          baseWPM
        );

        setContentType(result.contentType);

        if (result.shouldSwitch && result.newMode) {
          handleModeSwitch(result.newMode, result.reason || 'auto');
        }

        if (result.newSpeed && result.newSpeed !== currentSpeed) {
          setCurrentSpeed(result.newSpeed);
          engine.setSpeed(result.newSpeed);
        }
      },
      onComplete: () => {
        onComplete?.();
      },
    });

    setRsvpEngine(engine);

    return () => {
      engine.destroy();
    };
  }, [text]);

  const handleModeSwitch = useCallback((newMode: ReadingMode, reason: string) => {
    setShowModeTransition(true);
    setCurrentMode(newMode);

    // Fade animation for transition
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => setShowModeTransition(false), 2000);
    });
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!rsvpEngine) return;
    const state = rsvpEngine.getState();
    if (state.is_playing) {
      rsvpEngine.pause();
      smartEngine.onUserAction('pause');
    } else if (state.is_paused) {
      rsvpEngine.resume();
    } else {
      rsvpEngine.play();
    }
  }, [rsvpEngine]);

  const handleRewind = useCallback(() => {
    rsvpEngine?.backward(5);
    smartEngine.onUserAction('rewind');
  }, [rsvpEngine]);

  const handleForward = useCallback(() => {
    rsvpEngine?.forward(5);
    smartEngine.onUserAction('forward');
  }, [rsvpEngine]);

  const renderContent = () => {
    switch (currentMode) {
      case ReadingMode.RSVP_FAST:
      case ReadingMode.RSVP_NORMAL:
        return (
          <Animated.View style={[styles.rsvpContainer, { opacity: fadeAnim }]}>
            <Text style={[styles.rsvpText, { color: colors.text, fontSize: 42 }]}>
              {currentToken?.cleaned_text || ''}
            </Text>
          </Animated.View>
        );

      case ReadingMode.LINE_FOCUS:
        return (
          <View style={styles.lineContainer}>
            <Text style={[styles.lineText, { color: colors.text }]}>
              {tokens.slice(Math.max(0, currentIndex - 3), currentIndex + 4)
                .map(t => t.cleaned_text)
                .join(' ')}
            </Text>
          </View>
        );

      case ReadingMode.SCROLL:
        return (
          <ScrollView style={styles.scrollContainer}>
            <Text style={[styles.scrollText, { color: colors.text }]}>
              {tokens.map((t, idx) => (
                <Text
                  key={idx}
                  style={{
                    backgroundColor: idx === currentIndex ? colors.primary + '40' : 'transparent',
                  }}
                >
                  {t.cleaned_text}{' '}
                </Text>
              ))}
            </Text>
          </ScrollView>
        );

      case ReadingMode.PAUSE_COMPREHENSION:
        return (
          <View style={styles.comprehensionContainer}>
            <Ionicons name="pause-circle" size={64} color={colors.primary} />
            <Text style={[styles.comprehensionText, { color: colors.text }]}>
              Take a moment to reflect
            </Text>
            <Text style={[styles.comprehensionHint, { color: colors.textSecondary }]}>
              Comprehension check coming up
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  const getModeIcon = (mode: ReadingMode): string => {
    switch (mode) {
      case ReadingMode.RSVP_FAST: return 'flash';
      case ReadingMode.RSVP_NORMAL: return 'play';
      case ReadingMode.LINE_FOCUS: return 'remove';
      case ReadingMode.SCROLL: return 'document-text';
      case ReadingMode.PAUSE_COMPREHENSION: return 'pause-circle';
      default: return 'help';
    }
  };

  const getContentTypeColor = (type: ContentType): string => {
    switch (type) {
      case ContentType.DIALOGUE: return '#4ECDC4';
      case ContentType.ACTION: return '#FF6B6B';
      case ContentType.DESCRIPTION: return '#95E1D3';
      default: return colors.textTertiary;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Mode indicator */}
      {showModeTransition && (
        <View style={styles.modeIndicator}>
          <Ionicons name={getModeIcon(currentMode) as any} size={24} color={colors.primary} />
          <Text style={[styles.modeText, { color: colors.text }]}>
            Switched to {currentMode.replace(/_/g, ' ')}
          </Text>
        </View>
      )}

      {/* Content type indicator */}
      <View style={styles.contentTypeIndicator}>
        <View style={[styles.contentTypeDot, { backgroundColor: getContentTypeColor(contentType) }]} />
        <Text style={[styles.contentTypeText, { color: colors.textSecondary }]}>
          {contentType}
        </Text>
      </View>

      {/* Reading content */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* Speed indicator */}
      <View style={styles.speedIndicator}>
        <Ionicons name="speedometer" size={20} color={colors.textSecondary} />
        <Text style={[styles.speedText, { color: colors.text }]}>
          {currentSpeed} WPM
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={handleRewind} style={styles.controlBtn}>
          <Ionicons name="play-back" size={28} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlayPause} style={styles.playBtn}>
          <Ionicons
            name={rsvpEngine?.getState().is_playing ? 'pause' : 'play'}
            size={36}
            color={colors.background}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleForward} style={styles.controlBtn}>
          <Ionicons name="play-forward" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Metrics */}
      <View style={styles.metrics}>
        <Text style={[styles.metricsText, { color: colors.textSecondary }]}>
          Progress: {Math.round((currentIndex / Math.max(1, tokens.length)) * 100)}%
        </Text>
        <Text style={[styles.metricsText, { color: colors.textSecondary }]}>
          Variance: {Math.round(smartEngine.getMetrics().speedVariance * 100)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  modeIndicator: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 10,
  },
  modeText: {
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  contentTypeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  contentTypeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  contentTypeText: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rsvpContainer: {
    alignItems: 'center',
  },
  rsvpText: {
    fontSize: 42,
    fontWeight: '600',
  },
  lineContainer: {
    paddingHorizontal: 20,
  },
  lineText: {
    fontSize: 28,
    lineHeight: 42,
    textAlign: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollText: {
    fontSize: 20,
    lineHeight: 32,
  },
  comprehensionContainer: {
    alignItems: 'center',
    gap: 16,
  },
  comprehensionText: {
    fontSize: 24,
    fontWeight: '600',
  },
  comprehensionHint: {
    fontSize: 16,
  },
  speedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    justifyContent: 'center',
  },
  speedText: {
    fontSize: 18,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
    marginBottom: 20,
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricsText: {
    fontSize: 14,
  },
});
