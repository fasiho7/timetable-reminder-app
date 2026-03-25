export const colors = {
  background: '#07111F',
  backgroundMuted: '#102136',
  surface: '#132943',
  surfaceAlt: '#1B3657',
  border: '#335276',
  text: '#F8FAFC',
  textMuted: '#B7C8DD',
  primary: '#4FD1C5',
  primaryDark: '#139A8F',
  accent: '#3B82F6',
  danger: '#FB7185',
  warning: '#FBBF24',
  success: '#34D399',
};

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export const theme = {
  colors,
  radius: radii,
  spacing: (multiplier = 1) => 8 * multiplier,
};
