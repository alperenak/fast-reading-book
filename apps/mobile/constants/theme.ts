export type ThemeMode = 'light' | 'dark' | 'amoled';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  primary: string;
  primaryLight: string;
  error: string;
  errorLight: string;
  success: string;
  warning: string;
  tabBar: string;
  tabBarBorder: string;
  tabBarInactive: string;
}

export const lightTheme: ThemeColors = {
  background: '#F9F9F9',
  surface: '#FFFFFF',
  surfaceSecondary: '#F5F5F5',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textTertiary: '#999999',
  border: '#F0F0F0',
  primary: '#FF6B35',
  primaryLight: '#FFF0E6',
  error: '#DC3545',
  errorLight: '#FFF5F5',
  success: '#4CAF50',
  warning: '#FFC107',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E0E0E0',
  tabBarInactive: '#999999',
};

export const darkTheme: ThemeColors = {
  background: '#121212',
  surface: '#1E1E1E',
  surfaceSecondary: '#2A2A2A',
  text: '#E8E8E8',
  textSecondary: '#A0A0A0',
  textTertiary: '#666666',
  border: '#333333',
  primary: '#FF8C5A',
  primaryLight: '#3D2A1E',
  error: '#FF6B6B',
  errorLight: '#3D1E1E',
  success: '#66BB6A',
  warning: '#FFD54F',
  tabBar: '#1E1E1E',
  tabBarBorder: '#333333',
  tabBarInactive: '#666666',
};

export const amoledTheme: ThemeColors = {
  background: '#000000',
  surface: '#0A0A0A',
  surfaceSecondary: '#161616',
  text: '#E8E8E8',
  textSecondary: '#A0A0A0',
  textTertiary: '#666666',
  border: '#222222',
  primary: '#FF8C5A',
  primaryLight: '#2D1A0E',
  error: '#FF6B6B',
  errorLight: '#2D0E0E',
  success: '#66BB6A',
  warning: '#FFD54F',
  tabBar: '#000000',
  tabBarBorder: '#222222',
  tabBarInactive: '#555555',
};

export const themes: Record<ThemeMode, ThemeColors> = {
  light: lightTheme,
  dark: darkTheme,
  amoled: amoledTheme,
};

export function getTheme(mode: ThemeMode): ThemeColors {
  return themes[mode];
}
