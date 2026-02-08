import { create } from 'zustand';
import { RSVPToken, RSVPState } from '@fastread/shared';
import { DEFAULT_WPM } from '@fastread/shared';

export interface ReaderState {
  currentToken: RSVPToken | null;
  currentIndex: number;
  totalTokens: number;
  isPlaying: boolean;
  isPaused: boolean;
  speed: number;
  progress: number;
  elapsedTime: number;
  isComplete: boolean;
  activeSessionId: string | null;

  setToken: (token: RSVPToken, index: number) => void;
  syncState: (state: RSVPState) => void;
  setComplete: (complete: boolean) => void;
  setActiveSessionId: (id: string | null) => void;
  reset: () => void;
}

const initialState = {
  currentToken: null as RSVPToken | null,
  currentIndex: 0,
  totalTokens: 0,
  isPlaying: false,
  isPaused: false,
  speed: DEFAULT_WPM,
  progress: 0,
  elapsedTime: 0,
  isComplete: false,
  activeSessionId: null as string | null,
};

export const useReaderStore = create<ReaderState>((set) => ({
  ...initialState,

  setToken: (token, index) => set({ currentToken: token, currentIndex: index }),

  syncState: (state) =>
    set({
      currentIndex: state.current_index,
      totalTokens: state.total_tokens,
      isPlaying: state.is_playing,
      isPaused: state.is_paused,
      speed: state.speed,
      progress: state.progress,
      elapsedTime: state.elapsed_time,
      isComplete: false,
    }),

  setComplete: (complete) =>
    set({ isComplete: complete, isPlaying: false, isPaused: false }),

  setActiveSessionId: (id) => set({ activeSessionId: id }),

  reset: () => set(initialState),
}));
