import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { WordDisplay } from '../../components/rsvp/WordDisplay';
import { RSVPControls } from '../../components/rsvp/RSVPControls';
import { SpeedSlider } from '../../components/rsvp/SpeedSlider';
import { ProgressBar } from '../../components/rsvp/ProgressBar';
import { ModePicker } from '../../components/ModePicker';
import { useRSVP } from '../../hooks/useRSVP';
import { supabase } from '../../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';
import { useReadingModeStore } from '../../stores/reading-mode-store';
import { readingModeRegistry } from '../../lib/reading-modes/registry';
import { initializeReadingModeSystem } from '../../lib/reading-modes/init';
import { TokenRenderContext } from '../../lib/reading-modes/types';

// Initialize reading mode system once
let _modeSystemInitialized = false;
function ensureModeSystemInit() {
  if (!_modeSystemInitialized) {
    initializeReadingModeSystem();
    _modeSystemInitialized = true;
  }
}

const PLACEHOLDER_TEXT = `Hızlı okuma, modern dünyada önemli bir beceridir. Bu teknik sayesinde okuma hızınızı artırabilirsiniz.

RSVP yöntemi, kelimeleri tek tek göstererek göz hareketlerini ortadan kaldırır. Böylece beyin doğrudan kelimeyi işlemeye odaklanır.

Düzenli pratik yaparak okuma hızınızı iki katına çıkarabilirsiniz. Her gün en az on beş dakika pratik yapmanız önerilir.`;

export default function ReaderScreen() {
  useKeepAwake();
  ensureModeSystemInit();

  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useSettingsStore((s) => s.colors);
  const themeMode = useSettingsStore((s) => s.themeMode);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const activeModeId = useReadingModeStore((s) => s.activeModeId);
  const setActiveMode = useReadingModeStore((s) => s.setActiveMode);

  const [bookTitle, setBookTitle] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [modePickerVisible, setModePickerVisible] = useState(false);
  const [sessionStartTime] = useState(Date.now());

  // Get active reading mode
  const activeMode = useMemo(
    () => (activeModeId ? readingModeRegistry.getMode(activeModeId) : null),
    [activeModeId]
  );

  useEffect(() => {
    loadContent();
  }, [id]);

  async function loadContent() {
    try {
      const { data: chapter } = await supabase
        .from('book_chapters')
        .select('title, content, book_id, books(title)')
        .eq('id', id)
        .single();

      if (chapter) {
        setChapterTitle(chapter.title);
        setContent(chapter.content);
        const book = chapter.books as unknown as { title: string } | null;
        setBookTitle(book?.title ?? '');
      } else {
        setBookTitle('Demo Kitap');
        setChapterTitle('Hızlı Okuma Giriş');
        setContent(PLACEHOLDER_TEXT);
      }
    } catch {
      setBookTitle('Demo Kitap');
      setChapterTitle('Hızlı Okuma Giriş');
      setContent(PLACEHOLDER_TEXT);
    } finally {
      setLoading(false);
    }
  }

  const rsvp = useRSVP({ text: content, wpm: 250 });

  const toggleFullScreen = useCallback(() => {
    setIsFullScreen((prev) => !prev);
  }, []);

  const handleBack = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && content) {
        const durationMs = Date.now() - sessionStartTime;
        await supabase.from('reading_sessions').insert({
          user_id: user.id,
          chapter_id: id,
          words_read: rsvp.currentIndex + 1,
          wpm: rsvp.speed,
          duration_seconds: Math.round(durationMs / 1000),
          status: rsvp.isComplete ? 'completed' : 'active',
        });
      }
    } catch {
      // Silently fail
    }
    router.back();
  }, [id, content, rsvp.currentIndex, rsvp.speed, rsvp.isComplete, sessionStartTime]);


  if (loading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar hidden={isFullScreen} style={themeMode === 'light' ? 'dark' : 'light'} />

      {/* Header */}
      {!isFullScreen && (
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={1}>
              {bookTitle}
            </Text>
            <Text style={[styles.chapterTitle, { color: colors.textTertiary }]} numberOfLines={1}>
              {chapterTitle}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setModePickerVisible(true)}
            style={styles.modeBtn}
          >
            <Ionicons
              name={(activeMode?.metadata.icon as any) || 'flash'}
              size={22}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* RSVP area with gesture controls */}
      <RSVPControls
        isPlaying={rsvp.isPlaying}
        isPaused={rsvp.isPaused}
        isComplete={rsvp.isComplete}
        onPlayPause={rsvp.togglePlayPause}
        onForward={() => rsvp.forward()}
        onBackward={() => rsvp.backward()}
        onForwardSentence={rsvp.skipToNextSentence}
        onRewindSentence={rsvp.rewindSentence}
        onRewindWords={rsvp.rewindWords}
        onToggleFullScreen={toggleFullScreen}
        displayContent={
          activeMode && rsvp.currentToken ? (
            activeMode.render({
              token: rsvp.currentToken,
              index: rsvp.currentIndex,
              tokens: rsvp.engine.current?.getTokens() ?? [],
              config: useReadingModeStore.getState().getModeConfig(activeModeId!) ?? {},
              playbackState: {
                isPlaying: rsvp.isPlaying,
                isPaused: rsvp.isPaused,
                currentIndex: rsvp.currentIndex,
                totalTokens: rsvp.totalTokens,
                speed: rsvp.speed,
                progress: rsvp.progress,
                elapsedTime: rsvp.elapsedTime,
              },
              windowWidth,
              windowHeight,
            } as TokenRenderContext)
          ) : (
            <WordDisplay
              word={rsvp.currentToken?.cleaned_text ?? null}
              fontSize={isFullScreen ? 48 : 36}
            />
          )
        }
      >
        {/* Progress Bar */}
        <ProgressBar
          currentIndex={rsvp.currentIndex}
          totalTokens={rsvp.totalTokens}
          speed={rsvp.speed}
          isPlaying={rsvp.isPlaying}
          onSeek={rsvp.seekToPercentage}
          minimal={isFullScreen}
        />

        {/* Speed Slider */}
        {!isFullScreen && (
          <SpeedSlider speed={rsvp.speed} onSpeedChange={rsvp.setSpeed} />
        )}
      </RSVPControls>

      {/* Mode Picker Modal */}
      <ModePicker
        visible={modePickerVisible}
        onClose={() => setModePickerVisible(false)}
        onSelect={(modeId) => {
          setActiveMode(modeId);
          setModePickerVisible(false);
        }}
        currentModeId={activeModeId ?? undefined}
      />

      <View style={{ height: insets.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  modeBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  chapterTitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
