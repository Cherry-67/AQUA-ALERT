// ============================================================
// FILE: src/components/Theme.js
// Centralized design tokens — colors, fonts, spacing
// ============================================================

export const Colors = {
  primary: '#5BB8F5',       // Pastel blue
  primaryDark: '#2196F3',
  primaryLight: '#B3E5FC',
  accent: '#0288D1',
  white: '#FFFFFF',
  offWhite: '#F0F8FF',
  background: '#D0EAF8',
  cardBg: 'rgba(255,255,255,0.88)',
  textDark: '#1A237E',
  textMid: '#37474F',
  textLight: '#78909C',
  success: '#4CAF50',
  danger: '#F44336',
  warning: '#FF9800',
  overlay: 'rgba(91,184,245,0.15)',
  shadow: 'rgba(33,150,243,0.18)',
  noWater: '#FFCDD2',
  hasWater: '#C8E6C9',
  noWaterDot: '#E53935',
  hasWaterDot: '#43A047',
};

export const Fonts = {
  heading: 'System',
  body: 'System',
};

export const Shadow = {
  card: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
  button: {
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
};