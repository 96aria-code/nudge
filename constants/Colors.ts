export const DarkColors = {
  bg: {
    canvas:   '#0D0D0F',
    surface1: '#19181C',
    surface2: '#232227',
    overlay:  '#2E2D33',
  },
  text: {
    primary:   '#FAFAF9',
    secondary: '#A8A6AD',
    tertiary:  '#8E8C96',
    onAccent:  '#1A0F0A',
  },
  brand: {
    coral:      '#FF6B45',
    coralLight: '#FF8A66',
    coralDark:  '#E85530',
    coralTint:  '#3D241B',
  },
  accent: {
    teal:     '#2DD4BF',
    tealTint: '#15302E',
    gold:     '#FFC857',
  },
  semantic: {
    success: '#4ADE80',
    warning: '#FBBF24',
    error:   '#FB7185',
  },
  border: {
    default: '#313136',
  },
} as const;

export const LightColors = {
  bg: {
    canvas:   '#F5F4F0',
    surface1: '#FFFFFF',
    surface2: '#ECEAE7',
    overlay:  '#E2E0DC',
  },
  text: {
    primary:   '#18171C',
    secondary: '#4A4851',
    tertiary:  '#6E6C75',
    onAccent:  '#1A0F0A',
  },
  brand: {
    coral:      '#FF6B45',
    coralLight: '#FF8A66',
    coralDark:  '#E85530',
    coralTint:  '#FFE9E2',
  },
  accent: {
    teal:     '#2DD4BF',
    tealTint: '#D0F5F1',
    gold:     '#E6A000',
  },
  semantic: {
    success: '#16A34A',
    warning: '#D97706',
    error:   '#DC2626',
  },
  border: {
    default: '#D8D6DB',
  },
} as const;

// Backward-compat default (dark). Import DarkColors/LightColors for theming.
export const Colors = DarkColors;

// Structural type usable by both DarkColors and LightColors
export type ColorPalette = {
  bg:       { canvas: string; surface1: string; surface2: string; overlay: string };
  text:     { primary: string; secondary: string; tertiary: string; onAccent: string };
  brand:    { coral: string; coralLight: string; coralDark: string; coralTint: string };
  accent:   { teal: string; tealTint: string; gold: string };
  semantic: { success: string; warning: string; error: string };
  border:   { default: string };
};
