import { useRef, useEffect, useCallback } from 'react';
import { RSVPEngine } from '../lib/rsvp/engine';
import { useReaderStore } from '../stores/reader-store';
import { PacerConfig } from '../lib/rsvp/pacer';

interface UseRSVPOptions {
  text: string;
  wpm?: number;
  pacerConfig?: PacerConfig;
}

export function useRSVP({ text, wpm, pacerConfig }: UseRSVPOptions) {
  const engineRef = useRef<RSVPEngine | null>(null);

  // Create / recreate engine when text changes
  useEffect(() => {
    if (!text) return;

    engineRef.current?.destroy();
    useReaderStore.getState().reset();

    const engine = new RSVPEngine(text, wpm, pacerConfig);

    engine.on({
      onTokenChange: (token, index) => {
        useReaderStore.getState().setToken(token, index);
      },
      onStateChange: (state) => {
        useReaderStore.getState().syncState(state);
      },
      onComplete: () => {
        useReaderStore.getState().setComplete(true);
      },
    });

    engineRef.current = engine;
    useReaderStore.getState().syncState(engine.getState());

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [text]);

  // Sync speed when wpm prop changes
  useEffect(() => {
    if (wpm && engineRef.current) {
      engineRef.current.setSpeed(wpm);
    }
  }, [wpm]);

  // --- Selectors (each subscribes independently) ---
  const currentToken = useReaderStore((s) => s.currentToken);
  const currentIndex = useReaderStore((s) => s.currentIndex);
  const totalTokens = useReaderStore((s) => s.totalTokens);
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const isPaused = useReaderStore((s) => s.isPaused);
  const speed = useReaderStore((s) => s.speed);
  const progress = useReaderStore((s) => s.progress);
  const elapsedTime = useReaderStore((s) => s.elapsedTime);
  const isComplete = useReaderStore((s) => s.isComplete);

  // --- Controls ---
  const play = useCallback(() => engineRef.current?.play(), []);
  const pause = useCallback(() => engineRef.current?.pause(), []);
  const resume = useCallback(() => engineRef.current?.resume(), []);
  const forward = useCallback((count?: number) => engineRef.current?.forward(count), []);
  const backward = useCallback((count?: number) => engineRef.current?.backward(count), []);
  const skipToNextSentence = useCallback(() => engineRef.current?.skipToNextSentence(), []);
  const rewindSentence = useCallback(() => engineRef.current?.rewindSentence(), []);
  const rewindWords = useCallback((count?: number) => engineRef.current?.rewindWords(count), []);
  const setSpeed = useCallback((v: number) => engineRef.current?.setSpeed(v), []);
  const seekToPosition = useCallback((i: number) => engineRef.current?.seekToPosition(i), []);
  const seekToPercentage = useCallback((p: number) => engineRef.current?.seekToPercentage(p), []);

  const togglePlayPause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const s = engine.getState();
    if (s.is_playing) engine.pause();
    else if (s.is_paused) engine.resume();
    else engine.play();
  }, []);

  return {
    currentToken,
    currentIndex,
    totalTokens,
    isPlaying,
    isPaused,
    speed,
    progress,
    elapsedTime,
    isComplete,

    play,
    pause,
    resume,
    togglePlayPause,
    forward,
    backward,
    skipToNextSentence,
    rewindSentence,
    rewindWords,
    setSpeed,
    seekToPosition,
    seekToPercentage,

    engine: engineRef,
  };
}
