export const AgriColors = {
  primaryGreen: '#39B54A',
  accentBlue: '#3A86FF',
  earthyBrown: '#8B5E3C',
  lightGrey: '#F5F7FA',
  agriOrange: '#FF8C00',
  cropCardGreen: '#4CAF50',
  dashboardOrange: '#FF9800',
  textPrimary: '#1C1C1E',
  textSecondary: '#6E7680',
};

export const Typography = {
  displayLarge: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  headingMd:    { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.2 },
  headingSm:    { fontSize: 15, fontWeight: '600' as const, letterSpacing: -0.1 },
  bodyLg:       { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySm:       { fontSize: 13, fontWeight: '400' as const, lineHeight: 20 },
  label:        { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.8, textTransform: 'uppercase' as const },
};

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };

export const Radius = { sm: 8, md: 14, lg: 20, full: 999 };

export const Shadow = {
  card:  { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 4 },
  float: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 10 },
};
