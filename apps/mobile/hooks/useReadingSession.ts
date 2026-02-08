import { useRef, useCallback } from 'react';
import { SessionRecorder, SessionData, SessionStats } from '../lib/session-recorder';
import { useReaderStore } from '../stores/reader-store';

/**
 * Hook wrapping SessionRecorder for use in reading screens.
 * Manages session lifecycle: start, progress updates, regression/pause tracking, and ending.
 */
export function useReadingSession() {
  const recorderRef = useRef<SessionRecorder | null>(null);
  const setActiveSessionId = useReaderStore((s) => s.setActiveSessionId);

  const startSession = useCallback(async (data: SessionData) => {
    // End any existing session first
    if (recorderRef.current && !recorderRef.current.isEnded) {
      await recorderRef.current.end();
    }

    const recorder = new SessionRecorder(data);
    recorderRef.current = recorder;

    const sessionId = await recorder.start();
    setActiveSessionId(sessionId);

    return sessionId;
  }, [setActiveSessionId]);

  const updateProgress = useCallback((currentPosition: number, currentWPM: number) => {
    recorderRef.current?.updateProgress(currentPosition, currentWPM);
  }, []);

  const recordRegression = useCallback(() => {
    recorderRef.current?.recordRegression();
  }, []);

  const recordPause = useCallback(() => {
    recorderRef.current?.recordPause();
  }, []);

  const endSession = useCallback(async (totalWords?: number): Promise<SessionStats | null> => {
    if (!recorderRef.current || recorderRef.current.isEnded) return null;

    const stats = await recorderRef.current.end(totalWords);
    setActiveSessionId(null);
    recorderRef.current = null;

    return stats;
  }, [setActiveSessionId]);

  const getStats = useCallback((): SessionStats | null => {
    if (!recorderRef.current) return null;
    return recorderRef.current.getStats();
  }, []);

  return {
    startSession,
    updateProgress,
    recordRegression,
    recordPause,
    endSession,
    getStats,
  };
}
