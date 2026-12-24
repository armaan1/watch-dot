export type DialStyle = 'dot-matrix' | 'stacked-paper' | 'dual-split' | 'analog-dot';

export type PaletteId = 'amoled-obsidian' | 'eink-paper' | 'warm-bone' | 'slate-paper';

export type DotShape = 'circle' | 'square' | 'diamond' | 'ring';

export type ComplicationSlotKey = 'top' | 'left' | 'right' | 'bottom';

export type ComplicationType =
  | 'heart-rate'
  | 'steps'
  | 'battery'
  | 'weather'
  | 'date'
  | 'uv'
  | 'humidity'
  | 'calories'
  | 'sleep'
  | 'none';

export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'rain'
  | 'wind'
  | 'fog'
  | 'night';

export type TimeFormat = '12h' | '24h';
export type TempUnit = 'C' | 'F';

export type DisplayMode = 'active' | 'aod' | 'customize';

export type CustomizerTab = 'style' | 'complications' | 'display' | 'simulate';

export interface WatchPalette {
  id: PaletteId;
  name: string;
  subtitle: string;
  bg: string;
  fg: string;
  muted: string;
  track: string;
  surface: string;
  accent: string;
  isLight: boolean;
  /** Baseline screen luminance factor for OPR calculation (0 = true black AMOLED) */
  bgPowerFactor: number;
}

export interface WatchFaceConfig {
  dialStyle: DialStyle;
  paletteId: PaletteId;
  dotShape: DotShape;
  dotRoundness: number; // 0 to 100 (for Doto ROND axis / SVG feel)
  dotDensity: 'fine' | 'balanced' | 'bold';
  paperGrain: number; // 0 to 100
  useSignalAccent: boolean;
  showSecondsRing: boolean;
  showOuterTicks: boolean;
  showGridBackdrop: boolean;
  timeFormat: TimeFormat;
  tempUnit: TempUnit;
  aodBrightness: number; // 20 to 80
  aodHollowOutline: boolean;
  aodPixelShift: boolean;
  einkRefreshFlash: boolean;
  stepGoal: number;
  complications: Record<ComplicationSlotKey, ComplicationType>;
}

export interface SimulatedMetrics {
  heartRate: number;
  hrHistory: number[];
  steps: number;
  battery: number;
  tempC: number;
  highC: number;
  lowC: number;
  condition: WeatherCondition;
  uvIndex: number;
  humidity: number;
  calories: number;
  sleepScore: number;
  useLiveTime: boolean;
  manualMinutes: number; // 0..1439
}

export interface WatchPreset {
  id: string;
  name: string;
  tagline: string;
  builtIn?: boolean;
  config: WatchFaceConfig;
}

export interface PowerEstimate {
  activeOprPercent: number;
  aodOprPercent: number;
  activePowerMw: number;
  aodPowerMw: number;
  estimatedDaysMixed: number;
  estimatedHoursAod: number;
  efficiencyLabel: 'Ultra-Low' | 'Balanced' | 'Daylight';
}
