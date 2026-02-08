import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface DailyStats {
  date: string; // YYYY-MM-DD
  dayLabel: string; // Pzt, Sal, etc.
  wordsRead: number;
  durationSeconds: number;
  sessionsCount: number;
}

export interface WeeklySummary {
  totalWords: number;
  totalDuration: number; // seconds
  averageWpm: number;
  sessionsCount: number;
  changePercent: number | null; // vs previous week
}

interface StatsState {
  weeklyData: DailyStats[];
  weeklySummary: WeeklySummary;
  previousWeekWords: number;
  isLoading: boolean;
  error: string | null;
  fetchWeeklyStats: (userId: string) => Promise<void>;
}

const TURKISH_DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return TURKISH_DAYS[d.getDay()];
}

function getLast7Days(): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function getPrevious7Days(): { start: string; end: string } {
  const now = new Date();
  const end = new Date(now);
  end.setDate(end.getDate() - 7);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

export const useStatsStore = create<StatsState>((set) => ({
  weeklyData: [],
  weeklySummary: {
    totalWords: 0,
    totalDuration: 0,
    averageWpm: 0,
    sessionsCount: 0,
    changePercent: null,
  },
  previousWeekWords: 0,
  isLoading: false,
  error: null,

  fetchWeeklyStats: async (userId: string) => {
    set({ isLoading: true, error: null });

    try {
      const days = getLast7Days();
      const startDate = days[0];
      const endDate = days[days.length - 1];

      // Fetch current week sessions
      const { data: sessions, error: sessErr } = await supabase
        .from('reading_sessions')
        .select('words_read, duration_seconds, wpm_average, created_at')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .gte('created_at', `${startDate}T00:00:00`)
        .lte('created_at', `${endDate}T23:59:59`);

      if (sessErr) throw new Error(sessErr.message);

      // Group by day
      const dayMap = new Map<string, { words: number; duration: number; count: number; wpmSum: number }>();
      for (const day of days) {
        dayMap.set(day, { words: 0, duration: 0, count: 0, wpmSum: 0 });
      }

      for (const s of sessions || []) {
        const day = s.created_at.split('T')[0];
        const entry = dayMap.get(day);
        if (entry) {
          entry.words += s.words_read || 0;
          entry.duration += s.duration_seconds || 0;
          entry.count += 1;
          entry.wpmSum += s.wpm_average || 0;
        }
      }

      const weeklyData: DailyStats[] = days.map((day) => {
        const entry = dayMap.get(day)!;
        return {
          date: day,
          dayLabel: getDayLabel(day),
          wordsRead: entry.words,
          durationSeconds: entry.duration,
          sessionsCount: entry.count,
        };
      });

      // Calculate current week summary
      const totalWords = weeklyData.reduce((sum, d) => sum + d.wordsRead, 0);
      const totalDuration = weeklyData.reduce((sum, d) => sum + d.durationSeconds, 0);
      const totalSessions = weeklyData.reduce((sum, d) => sum + d.sessionsCount, 0);
      const totalWpmSum = (sessions || []).reduce((sum, s) => sum + (s.wpm_average || 0), 0);
      const averageWpm = totalSessions > 0 ? Math.round(totalWpmSum / totalSessions) : 0;

      // Fetch previous week for comparison
      const prev = getPrevious7Days();
      const { data: prevSessions } = await supabase
        .from('reading_sessions')
        .select('words_read')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .gte('created_at', `${prev.start}T00:00:00`)
        .lte('created_at', `${prev.end}T23:59:59`);

      const previousWeekWords = (prevSessions || []).reduce((sum, s) => sum + (s.words_read || 0), 0);
      const changePercent = previousWeekWords > 0
        ? Math.round(((totalWords - previousWeekWords) / previousWeekWords) * 100)
        : null;

      set({
        weeklyData,
        weeklySummary: {
          totalWords,
          totalDuration,
          averageWpm,
          sessionsCount: totalSessions,
          changePercent,
        },
        previousWeekWords,
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'İstatistikler yüklenemedi.',
        isLoading: false,
      });
    }
  },
}));
