export type ThemeMode = 'forest' | 'nightVision' | 'ultraBattery';

export interface KitSOSPalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  primary: string;
  primaryBright: string;
  accent: string;
  accentBright: string;
  sos: string;
  sosBright: string;
  text: string;
  textMuted: string;
  onPrimary: string;
  onAccent: string;
  onSos: string;
  statusBarStyle: 'light-content';
}

export const PALETTES: Record<ThemeMode, KitSOSPalette> = {
  forest: {
    mode: 'forest',
    background: '#141A15',
    surface: '#1E261F',
    surfaceElevated: '#263128',
    border: '#313F33',
    primary: '#4E6E58',
    primaryBright: '#6B8F71',
    accent: '#C28E5C',
    accentBright: '#D9A05B',
    sos: '#C84B31',
    sosBright: '#D95D39',
    text: '#ECE8DF',
    textMuted: '#9CA89E',
    onPrimary: '#ECE8DF',
    onAccent: '#141A15',
    onSos: '#ECE8DF',
    statusBarStyle: 'light-content',
  },
  nightVision: {
    mode: 'nightVision',
    background: '#0D0303',
    surface: '#1A0707',
    surfaceElevated: '#260B0B',
    border: '#421515',
    primary: '#7D1D1D',
    primaryBright: '#B02A2A',
    accent: '#A83226',
    accentBright: '#CC4437',
    sos: '#C92A2A',
    sosBright: '#E03131',
    text: '#E68A8A',
    textMuted: '#994C4C',
    onPrimary: '#F5C2C2',
    onAccent: '#1A0505',
    onSos: '#F5C2C2',
    statusBarStyle: 'light-content',
  },
  ultraBattery: {
    mode: 'ultraBattery',
    background: '#000000',
    surface: '#0A0A0A',
    surfaceElevated: '#141414',
    border: '#262626',
    primary: '#4E6E58',
    primaryBright: '#6B8F71',
    accent: '#C28E5C',
    accentBright: '#D9A05B',
    sos: '#C84B31',
    sosBright: '#D95D39',
    text: '#E6E6E6',
    textMuted: '#808080',
    onPrimary: '#ECE8DF',
    onAccent: '#000000',
    onSos: '#ECE8DF',
    statusBarStyle: 'light-content',
  },
};
