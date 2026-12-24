// Design tokens from parhai-ai-design-tokens.json (v2.0.0)
export const C = {
  p700: '#046C4E', p600: '#057A55', p: '#0E9F6E', p300: '#7DD8B5', p100: '#D5F5E8', p50: '#EEFBF5',
  teal: '#0EA5A4', teal50: '#E3F7F6', gold: '#FFB703', gold50: '#FFF6DB',
  mint: '#16A34A', mint50: '#E8F7EE', amber: '#FF9F1C', amberDark: '#E08600', amber50: '#FFF4E0',
  coral: '#F04F5E', coral50: '#FDECEE', sky: '#2D9CDB', sky50: '#E8F4FB',
  ink: '#0F2A22', ink7: '#2F4A41', slate: '#62766F', slate3: '#B3C2BC', line: '#E1EAE6', bg: '#F4F8F6', white: '#FFFFFF',
  flameFill: '#FFD9A0', crown: '#FFC94D',
};
export const GRAD = ['#0B8A57', '#0EA5A4'] as const;
export const SUBJECT_COLORS: Record<string, { fg: string; bg: string }> = {
  biology: { fg: C.p, bg: C.p50 },
  chemistry: { fg: C.teal, bg: C.teal50 },
  physics: { fg: C.sky, bg: C.sky50 },
  maths: { fg: C.p, bg: C.p50 },
  english: { fg: C.coral, bg: C.coral50 },
  reasoning: { fg: C.amber, bg: C.amber50 },
};
export const F = {
  400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold', 800: 'Inter_800ExtraBold',
  urdu: 'NotoNastaliqUrdu_400Regular', urduBold: 'NotoNastaliqUrdu_700Bold', math: 'serif',
} as const;
export const shadow = {
  card: { boxShadow: '0px 2px 10px rgba(15,42,34,0.06)' } as const,
  raised: { boxShadow: '0px 10px 30px rgba(14,159,110,0.28)' } as const,
  sheet: { boxShadow: '0px -8px 30px rgba(15,42,34,0.10)' } as const,
};
