// Design tokens (Broadsheet design system + gaims game palette).
// oklch values from the prototype are converted to sRGB hex for native.

export const color = {
  bg: '#f3f2f2',
  text: '#201e1d',
  white: '#ffffff',
  cream: '#fbf5df',

  accent: '#0088b0',
  accent100: '#e9f8ff',
  accent200: '#cbeeff',
  accent300: '#99e0ff',
  accent400: '#62c5ee',
  accent500: '#38a6cf',
  accent700: '#006786',
  accent800: '#004961',

  accent2: '#d6006c',
  accent2_100: '#fff1f4',
  accent2_500: '#ff458e',
  accent2_700: '#aa0b56',

  yellow: '#edbb00',
  yellowShade: '#aa7e00',

  n100: '#f8f4f4',
  n200: '#eae7e7',
  n300: '#d7d3d3',
  n400: '#bab6b6',
  n500: '#9b9797',
  n600: '#7d7979',
  n700: '#605d5d',
  n800: '#444141',

  green: '#47ab4f',
  greenShade: '#27762f',
  greenText: '#135d1d',

  sleep: '#654db6',
  sleepShade: '#452e86',

  // map
  grass: '#99d973',
  grassDot: '#7bc85f',
  earthSouth: '#ac713e',
  earthEast: '#8a542d',
  lipSouth: '#62ae50',
  lipEast: '#4e943e',
  wall: '#fbf4e6',
  wallShade: '#e5d5bf',
  lot: '#f0dcb1',
  lotDash: '#c29e6b',
  tree: '#107823',

  // morning
  night1: '#5740a1',
  night2: '#e266a7',
  night3: '#ffd16b',
  sunIcon: '#ae5600',
} as const;

export type PaletteKey = 'yellow' | 'cyan' | 'pink' | 'orange' | 'green' | 'purple' | 'red';

/** solid / hard-shadow / light tint / on-color */
export type Swatch = { solid: string; shade: string; tint: string; on: string };

export const palette: Record<PaletteKey, Swatch> = {
  yellow: { solid: color.yellow, shade: color.yellowShade, tint: '#fff2bd', on: color.text },
  cyan: { solid: color.accent, shade: color.accent700, tint: color.accent100, on: '#fff' },
  pink: { solid: color.accent2, shade: color.accent2_700, tint: color.accent2_100, on: '#fff' },
  orange: { solid: '#f67f2f', shade: '#b64e10', tint: '#ffe7ce', on: '#fff' },
  green: { solid: color.green, shade: color.greenShade, tint: '#dbf8da', on: '#fff' },
  purple: { solid: '#8460d2', shade: '#5b3a9b', tint: '#f0eaff', on: '#fff' },
  red: { solid: '#ea3c3f', shade: '#ac1922', tint: '#ffe5e1', on: '#fff' },
};

export const roofs = [color.accent2_500, '#f67f2f', color.accent500, '#8f6ce0'];

export const shadow = {
  sm: '0px 1px 2px rgba(45,43,43,0.14)',
  md: '0px 3px 10px rgba(45,43,43,0.16)',
  lg: '0px 12px 32px rgba(45,43,43,0.22)',
} as const;

export const hard = (depth: number, shade: string) => `0px ${depth}px 0px ${shade}`;

export const font = {
  400: 'NotoNaskhArabic_400Regular',
  600: 'NotoNaskhArabic_600SemiBold',
  700: 'NotoNaskhArabic_700Bold',
  latin: 'SourceSerif4_700Bold',
} as const;
