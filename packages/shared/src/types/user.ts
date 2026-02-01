export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserProfile {
  id: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  base_wpm: number;
  daily_goal_minutes: number;
  preferred_font_size: number;
  theme_preference: ThemePreference;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  font_size: number;
  font_family: string;
  orp_highlight_color: string;
  show_progress_bar: boolean;
  haptic_feedback: boolean;
  dark_mode: ThemePreference;
  notification_reminders: boolean;
  reminder_time: string;
  updated_at: string;
}

export interface UserStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date?: string;
  total_reading_days: number;
  updated_at: string;
}

export interface DailyGoal {
  target_minutes: number;
  completed_minutes: number;
  is_completed: boolean;
  date: string;
}
