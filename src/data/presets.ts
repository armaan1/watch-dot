import type {
  ComplicationType,
  PowerEstimate,
  SimulatedMetrics,
  WatchFaceConfig,
  WatchPalette,
  WatchPreset,
  WeatherCondition,
} from '../types/watch';

export const WATCH_PALETTES: Record<WatchPalette['id'], WatchPalette> = {
  'amoled-obsidian': {
    id: 'amoled-obsidian',
    name: 'AMOLED Obsidian',
    subtitle: 'True black pixels, zero background draw',
    bg: '#000000',
    fg: '#F5F5F1',
    muted: '#7E7D78',
    track: '#222220',
    surface: '#111110',
    accent: '#E63928',
    isLight: false,
    bgPowerFactor: 0,
  },
  'eink-paper': {
    id: 'eink-paper',
    name: 'E-Ink Paper',
    subtitle: 'Warm matte daylight reading surface',
    bg: '#E8E4DA',
    fg: '#151513',
    muted: '#66635B',
    track: '#CBC5B8',
    surface: '#DED9CE',
    accent: '#D13525',
    isLight: true,
    bgPowerFactor: 0.78,
  },
  'warm-bone': {
    id: 'warm-bone',
    name: 'Warm Bone',
    subtitle: 'Soft phosphor monochrome on deep charcoal',
    bg: '#0A0A09',
    fg: '#DBD5C7',
    muted: '#736E64',
    track: '#242320',
    surface: '#161513',
    accent: '#E04B3A',
    isLight: false,
    bgPowerFactor: 0.03,
  },
  'slate-paper': {
    id: 'slate-paper',
    name: 'Slate E-Paper',
    subtitle: 'Cool crisp graphite ink on mist paper',
    bg: '#D7DCE0',
    fg: '#101318',
    muted: '#525A64',
    track: '#B7BFC7',
    surface: '#C9CFD5',
    accent: '#C9342B',
    isLight: true,
    bgPowerFactor: 0.72,
  },
};

export const COMPLICATION_META: Record<
  ComplicationType,
  { label: string; shortLabel: string; description: string }
> = {
  'heart-rate': {
    label: 'Heart Rate',
    shortLabel: 'HR',
    description: 'Live BPM readout with mini dot pulse',
  },
  steps: {
    label: 'Step Count',
    shortLabel: 'Steps',
    description: 'Daily footsteps and goal progress',
  },
  battery: {
    label: 'Battery',
    shortLabel: 'Bat',
    description: 'Charge percent with dot cell bar',
  },
  weather: {
    label: 'Weather',
    shortLabel: 'Wx',
    description: 'Dot glyph, temperature, condition',
  },
  date: {
    label: 'Day & Date',
    shortLabel: 'Date',
    description: 'Compact weekday and day number',
  },
  uv: {
    label: 'UV Index',
    shortLabel: 'UV',
    description: 'Current daylight UV exposure',
  },
  humidity: {
    label: 'Humidity',
    shortLabel: 'Hum',
    description: 'Relative air moisture percentage',
  },
  calories: {
    label: 'Active kcal',
    shortLabel: 'kcal',
    description: 'Estimated active energy burned',
  },
  sleep: {
    label: 'Sleep Score',
    shortLabel: 'Sleep',
    description: 'Previous night recovery score',
  },
  none: {
    label: 'Empty',
    shortLabel: 'Off',
    description: 'Maximum negative space & lowest OPR',
  },
};

export const WEATHER_LABELS: Record<WeatherCondition, string> = {
  clear: 'Clear',
  cloudy: 'Cloudy',
  rain: 'Rain',
  wind: 'Windy',
  fog: 'Fog',
  night: 'Clear Night',
};

export const DEFAULT_CONFIG: WatchFaceConfig = {
  dialStyle: 'dot-matrix',
  paletteId: 'amoled-obsidian',
  dotShape: 'circle',
  dotRoundness: 100,
  dotDensity: 'balanced',
  paperGrain: 24,
  useSignalAccent: true,
  showSecondsRing: true,
  showOuterTicks: true,
  showGridBackdrop: false,
  timeFormat: '24h',
  tempUnit: 'C',
  aodBrightness: 42,
  aodHollowOutline: true,
  aodPixelShift: true,
  einkRefreshFlash: true,
  stepGoal: 8000,
  complications: {
    top: 'weather',
    left: 'heart-rate',
    right: 'battery',
    bottom: 'steps',
  },
};

export const BUILT_IN_PRESETS: WatchPreset[] = [
  {
    id: 'monolith',
    name: 'Monolith',
    tagline: 'True black dot matrix with signal accent',
    builtIn: true,
    config: DEFAULT_CONFIG,
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    tagline: 'Stacked matte E-Ink sheet for daylight',
    builtIn: true,
    config: {
      ...DEFAULT_CONFIG,
      dialStyle: 'stacked-paper',
      paletteId: 'eink-paper',
      dotShape: 'square',
      dotRoundness: 0,
      dotDensity: 'bold',
      paperGrain: 55,
      useSignalAccent: false,
      showSecondsRing: false,
      showOuterTicks: true,
      showGridBackdrop: true,
      complications: {
        top: 'date',
        left: 'heart-rate',
        right: 'weather',
        bottom: 'steps',
      },
    },
  },
  {
    id: 'ultra-aod',
    name: 'Ultra Saver',
    tagline: 'Minimal dual split tuned under 4% OPR',
    builtIn: true,
    config: {
      ...DEFAULT_CONFIG,
      dialStyle: 'dual-split',
      paletteId: 'amoled-obsidian',
      dotShape: 'ring',
      dotRoundness: 100,
      dotDensity: 'fine',
      paperGrain: 0,
      useSignalAccent: false,
      showSecondsRing: false,
      showOuterTicks: false,
      showGridBackdrop: false,
      aodBrightness: 28,
      aodHollowOutline: true,
      complications: {
        top: 'battery',
        left: 'heart-rate',
        right: 'weather',
        bottom: 'steps',
      },
    },
  },
  {
    id: 'field-analog',
    name: 'Field Analog',
    tagline: 'Dot-hand dial with slate e-paper clarity',
    builtIn: true,
    config: {
      ...DEFAULT_CONFIG,
      dialStyle: 'analog-dot',
      paletteId: 'warm-bone',
      dotShape: 'diamond',
      dotRoundness: 50,
      dotDensity: 'balanced',
      paperGrain: 30,
      useSignalAccent: true,
      showSecondsRing: true,
      showOuterTicks: true,
      showGridBackdrop: true,
      complications: {
        top: 'weather',
        left: 'heart-rate',
        right: 'battery',
        bottom: 'steps',
      },
    },
  },
];

export const INITIAL_METRICS: SimulatedMetrics = {
  heartRate: 68,
  hrHistory: [64, 66, 71, 69, 65, 67, 74, 72, 68, 66, 69, 68],
  steps: 6428,
  battery: 84,
  tempC: 19,
  highC: 22,
  lowC: 14,
  condition: 'cloudy',
  uvIndex: 2,
  humidity: 48,
  calories: 412,
  sleepScore: 86,
  useLiveTime: true,
  manualMinutes: 10 * 60 + 9, // 10:09 horological classic
};

export function formatTemp(tempC: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${Math.round((tempC * 9) / 5 + 32)}°`;
  }
  return `${Math.round(tempC)}°`;
}

/**
 * Estimates real AMOLED On-Pixel Ratio (OPR) and Galaxy Watch 7 (44mm, 425mAh / 1.65Wh)
 * battery longevity based on the active dial geometry, palette luminance, complications,
 * and Always-On Display settings.
 */
export function calculatePowerEstimate(config: WatchFaceConfig): PowerEstimate {
  const palette = WATCH_PALETTES[config.paletteId];

  const activeComplicationCount = Object.values(config.complications).filter(
    (c) => c !== 'none'
  ).length;

  const dialPixelWeight: Record<WatchFaceConfig['dialStyle'], number> = {
    'dot-matrix': 3.4,
    'stacked-paper': 4.8,
    'dual-split': 2.6,
    'analog-dot': 2.1,
  };

  const densityMultiplier: Record<WatchFaceConfig['dotDensity'], number> = {
    fine: 0.72,
    balanced: 1.0,
    bold: 1.28,
  };

  const shapeMultiplier: Record<WatchFaceConfig['dotShape'], number> = {
    circle: 0.92,
    square: 1.12,
    diamond: 0.78,
    ring: 0.56,
  };

  const foregroundPixels =
    (dialPixelWeight[config.dialStyle] * densityMultiplier[config.dotDensity] +
      activeComplicationCount * 0.75 +
      (config.showSecondsRing ? 1.15 : 0) +
      (config.showOuterTicks ? 0.55 : 0) +
      (config.showGridBackdrop ? 1.4 : 0)) *
    shapeMultiplier[config.dotShape];

  const bgLitContribution = palette.bgPowerFactor * 74;
  const activeOprPercent = Math.min(
    94,
    Math.max(1.8, Number((foregroundPixels + bgLitContribution).toFixed(1)))
  );

  // AOD always enforces true #000000 AMOLED background + hollow dimming option
  const aodRaw =
    (dialPixelWeight[config.dialStyle] * densityMultiplier[config.dotDensity] * 0.65 +
      activeComplicationCount * 0.42) *
    (config.aodHollowOutline ? 0.45 : 0.75) *
    (config.aodBrightness / 65);

  const aodOprPercent = Math.min(12, Math.max(0.8, Number(aodRaw.toFixed(1))));

  // Approximate display subsystem draw in milliwatts for 1.5" LTPO AMOLED panel
  const activePowerMw = Number((12 + activeOprPercent * 1.45).toFixed(1));
  const aodPowerMw = Number((3.8 + aodOprPercent * 0.95).toFixed(1));

  // Galaxy Watch 7 44mm battery ~1650 mWh (base SoC/sensors ~14 mW idle mixed)
  const baseSystemMw = 14.5;
  const mixedHourlyDrawMw =
    baseSystemMw + activePowerMw * 0.14 + aodPowerMw * 0.86;
  const estimatedDaysMixed = Number((1650 / mixedHourlyDrawMw / 24).toFixed(1));

  const aodOnlyDrawMw = baseSystemMw * 0.72 + aodPowerMw;
  const estimatedHoursAod = Math.round(1650 / aodOnlyDrawMw);

  let efficiencyLabel: PowerEstimate['efficiencyLabel'] = 'Balanced';
  if (activeOprPercent <= 8.5) {
    efficiencyLabel = 'Ultra-Low';
  } else if (palette.isLight) {
    efficiencyLabel = 'Daylight';
  }

  return {
    activeOprPercent,
    aodOprPercent,
    activePowerMw,
    aodPowerMw,
    estimatedDaysMixed,
    estimatedHoursAod,
    efficiencyLabel,
  };
}
