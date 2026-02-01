export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  orpHighlight: string;
}

export const LIGHT_THEME: ThemeColors = {
  primary: '#FF6B35',
  primaryLight: '#FF8F66',
  primaryDark: '#E5551F',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  border: '#E0E0E0',
  error: '#DC3545',
  success: '#28A745',
  warning: '#FFC107',
  orpHighlight: '#FF6B35',
};

export const DARK_THEME: ThemeColors = {
  primary: '#FF8F66',
  primaryLight: '#FFB399',
  primaryDark: '#FF6B35',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#F5F5F5',
  textSecondary: '#AAAAAA',
  textMuted: '#777777',
  border: '#333333',
  error: '#FF6B6B',
  success: '#51CF66',
  warning: '#FFD43B',
  orpHighlight: '#FF8F66',
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const;
