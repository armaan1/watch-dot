import React from 'react';
import {
  Activity,
  Cloud,
  CloudFog,
  CloudRain,
  Info,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Wind,
} from 'lucide-react';
import {
  COMPLICATION_META,
  WATCH_PALETTES,
  WEATHER_LABELS,
  formatTemp,
} from '../data/presets';
import type {
  ComplicationSlotKey,
  ComplicationType,
  CustomizerTab,
  DialStyle,
  DotShape,
  PaletteId,
  SimulatedMetrics,
  WatchFaceConfig,
  WeatherCondition,
} from '../types/watch';

interface CustomizerPanelProps {
  config: WatchFaceConfig;
  metrics: SimulatedMetrics;
  activeTab: CustomizerTab;
  onChangeTab: (tab: CustomizerTab) => void;
  selectedSlot: ComplicationSlotKey;
  onSelectSlot: (slot: ComplicationSlotKey) => void;
  onUpdateConfig: (patch: Partial<WatchFaceConfig>, triggerFlash?: boolean) => void;
  onUpdateComplication: (slot: ComplicationSlotKey, type: ComplicationType) => void;
  onUpdateMetrics: (patch: Partial<SimulatedMetrics>) => void;
  onMeasureHeartRate: () => void;
  onReset: () => void;
  hrMeasuring: boolean;
}

const DIAL_OPTIONS: { id: DialStyle; label: string; desc: string }[] = [
  { id: 'dot-matrix', label: 'Dot Matrix', desc: 'Crisp 5×7 grid' },
  { id: 'stacked-paper', label: 'Stacked', desc: 'E-Ink tall sheet' },
  { id: 'dual-split', label: 'Dual Split', desc: 'Variable dot type' },
  { id: 'analog-dot', label: 'Analog Dot', desc: 'Minimal dot hands' },
];

const DOT_SHAPES: { id: DotShape; label: string }[] = [
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'ring', label: 'Ring' },
];

const SLOT_KEYS: { key: ComplicationSlotKey; label: string }[] = [
  { key: 'top', label: 'Top' },
  { key: 'left', label: 'Left' },
  { key: 'right', label: 'Right' },
  { key: 'bottom', label: 'Bottom' },
];

const COMPLICATION_ORDER: ComplicationType[] = [
  'heart-rate',
  'steps',
  'battery',
  'weather',
  'date',
  'uv',
  'humidity',
  'calories',
  'sleep',
  'none',
];

const WEATHER_OPTIONS: { id: WeatherCondition; icon: React.FC<{ className?: string }> }[] = [
  { id: 'clear', icon: Sun },
  { id: 'cloudy', icon: Cloud },
  { id: 'rain', icon: CloudRain },
  { id: 'wind', icon: Wind },
  { id: 'fog', icon: CloudFog },
  { id: 'night', icon: Moon },
];

const TABS: { id: CustomizerTab; label: string }[] = [
  { id: 'style', label: 'Style' },
  { id: 'complications', label: 'Widgets' },
  { id: 'display', label: 'Display' },
  { id: 'simulate', label: 'Simulate' },
];

export const CustomizerPanel: React.FC<CustomizerPanelProps> = ({
  config,
  metrics,
  activeTab,
  onChangeTab,
  selectedSlot,
  onSelectSlot,
  onUpdateConfig,
  onUpdateComplication,
  onUpdateMetrics,
  onMeasureHeartRate,
  onReset,
  hrMeasuring,
}) => {
  const ToggleRow: React.FC<{
    label: string;
    description: string;
    checked: boolean;
    onChange: (next: boolean) => void;
  }> = ({ label, description, checked, onChange }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 py-2.5 text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--studio-ink)]"
    >
      <div className="min-w-0">
        <div className="text-sm font-medium text-[var(--studio-ink)]">{label}</div>
        <div className="text-xs text-[var(--studio-ink-muted)]">{description}</div>
      </div>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked
            ? 'bg-[var(--studio-ink)]'
            : 'bg-neutral-500/25'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-[var(--studio-bg)] transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );

  const manualHour = Math.floor(metrics.manualMinutes / 60);
  const manualMin = metrics.manualMinutes % 60;
  const formattedManualTime = `${String(manualHour).padStart(2, '0')}:${String(manualMin).padStart(2, '0')}`;

  return (
    <div className="flex h-full flex-col rounded-[28px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 sm:p-6">
      {/* One UI 9 style panel header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="h-4 w-4 text-[var(--studio-ink-muted)]" />
          <h2 className="text-base font-semibold tracking-tight text-[var(--studio-ink)]">
            Customize Face
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--studio-ink-muted)] transition-colors hover:bg-[var(--studio-surface-elevated)] hover:text-[var(--studio-ink)] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Segmented One UI 9 tab rail */}
      <div
        role="tablist"
        aria-label="Customization categories"
        className="mb-6 grid grid-cols-4 gap-1 rounded-2xl bg-[var(--studio-surface-elevated)] p-1"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(tab.id)}
              className={`min-h-[40px] cursor-pointer rounded-xl px-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                  : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 space-y-6 overflow-y-auto pr-0.5">
        {activeTab === 'style' && (
          <>
            {/* Dial Style */}
            <div>
              <h3 className="mb-3 text-xs font-medium text-[var(--studio-ink-muted)]">
                Clock layout
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {DIAL_OPTIONS.map((opt) => {
                  const active = config.dialStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateConfig({ dialStyle: opt.id }, true)}
                      className={`min-h-[60px] cursor-pointer rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-150 ${
                        active
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'border-[var(--studio-border)] bg-transparent text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]'
                      }`}
                    >
                      <div className="text-sm font-medium">{opt.label}</div>
                      <div
                        className={`text-[11px] ${
                          active ? 'opacity-75' : 'text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Monochrome & E-Ink Palettes */}
            <div>
              <h3 className="mb-3 text-xs font-medium text-[var(--studio-ink-muted)]">
                Surface finish
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.keys(WATCH_PALETTES) as PaletteId[]).map((pid) => {
                  const pal = WATCH_PALETTES[pid];
                  const active = config.paletteId === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onUpdateConfig({ paletteId: pid }, true)}
                      className={`flex min-h-[58px] cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all duration-150 ${
                        active
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-surface-elevated)]'
                          : 'border-[var(--studio-border)] hover:bg-[var(--studio-surface-elevated)]/60'
                      }`}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-500/30"
                        style={{ backgroundColor: pal.bg }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: pal.fg }}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--studio-ink)]">
                          {pal.name}
                        </div>
                        <div className="truncate text-[10px] text-[var(--studio-ink-muted)]">
                          {pal.isLight ? 'E-Ink Light' : 'AMOLED Black'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dot Geometry */}
            <div>
              <h3 className="mb-3 text-xs font-medium text-[var(--studio-ink-muted)]">
                Dot matrix geometry
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {DOT_SHAPES.map((s) => {
                  const active = config.dotShape === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onUpdateConfig({ dotShape: s.id })}
                      className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'border-[var(--studio-border)] text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format toggles */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="mb-2 block text-xs font-medium text-[var(--studio-ink-muted)]">
                  Clock format
                </span>
                <div className="grid grid-cols-2 rounded-xl bg-[var(--studio-surface-elevated)] p-1">
                  {(['24h', '12h'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onUpdateConfig({ timeFormat: fmt })}
                      className={`min-h-[36px] cursor-pointer rounded-lg text-xs font-medium transition-colors ${
                        config.timeFormat === fmt
                          ? 'bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-2 block text-xs font-medium text-[var(--studio-ink-muted)]">
                  Temperature
                </span>
                <div className="grid grid-cols-2 rounded-xl bg-[var(--studio-surface-elevated)] p-1">
                  {(['C', 'F'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => onUpdateConfig({ tempUnit: unit })}
                      className={`min-h-[36px] cursor-pointer rounded-lg text-xs font-medium transition-colors ${
                        config.tempUnit === unit
                          ? 'bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      °{unit}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)] pt-2">
              <ToggleRow
                label="Signal red accent"
                description="Highlight live seconds tick and heart dot"
                checked={config.useSignalAccent}
                onChange={(next) => onUpdateConfig({ useSignalAccent: next })}
              />
              <ToggleRow
                label="Seconds dot ring"
                description="60-dot sweep around the perimeter bezel"
                checked={config.showSecondsRing}
                onChange={(next) => onUpdateConfig({ showSecondsRing: next })}
              />
            </div>
          </>
        )}

        {activeTab === 'complications' && (
          <>
            {/* Interactive Slot Selector */}
            <div>
              <h3 className="mb-3 text-xs font-medium text-[var(--studio-ink-muted)]">
                Choose complication slot
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {SLOT_KEYS.map(({ key, label }) => {
                  const active = selectedSlot === key;
                  const assigned = COMPLICATION_META[config.complications[key]].shortLabel;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSelectSlot(key)}
                      className={`flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-2xl border px-2 py-2 transition-all ${
                        active
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'border-[var(--studio-border)] text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]'
                      }`}
                    >
                      <span className="text-xs font-semibold">{label}</span>
                      <span
                        className={`font-mono-tabular text-[10px] ${
                          active ? 'opacity-75' : 'text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {assigned}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Available minimalist widgets */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-medium text-[var(--studio-ink-muted)]">
                  Assign widget to {selectedSlot} slot
                </h3>
                <span className="font-mono-tabular text-[11px] text-[var(--studio-ink-muted)]">
                  {COMPLICATION_META[config.complications[selectedSlot]].label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COMPLICATION_ORDER.map((ctype) => {
                  const isAssignedHere = config.complications[selectedSlot] === ctype;
                  const meta = COMPLICATION_META[ctype];
                  return (
                    <button
                      key={ctype}
                      type="button"
                      onClick={() => onUpdateComplication(selectedSlot, ctype)}
                      className={`flex min-h-[54px] cursor-pointer flex-col justify-center rounded-2xl border px-3.5 py-2 text-left transition-colors ${
                        isAssignedHere
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-surface-elevated)] text-[var(--studio-ink)]'
                          : 'border-[var(--studio-border)] text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{meta.label}</span>
                        {isAssignedHere && (
                          <span className="text-[10px] font-medium text-[var(--studio-ink-muted)]">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="truncate text-[10px] text-[var(--studio-ink-muted)]">
                        {meta.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step goal slider */}
            <div className="border-t border-[var(--studio-border)] pt-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--studio-ink)]">Daily step goal</span>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                  {config.stepGoal.toLocaleString()} steps
                </span>
              </div>
              <input
                type="range"
                min={3000}
                max={15000}
                step={500}
                value={config.stepGoal}
                onChange={(e) => onUpdateConfig({ stepGoal: Number(e.target.value) })}
                className="mono-slider"
                aria-label="Daily step goal"
              />
            </div>
          </>
        )}

        {activeTab === 'display' && (
          <>
            {/* Dot Weight */}
            <div>
              <h3 className="mb-3 text-xs font-medium text-[var(--studio-ink-muted)]">
                Dot matrix weight
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(['fine', 'balanced', 'bold'] as const).map((d) => {
                  const active = config.dotDensity === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onUpdateConfig({ dotDensity: d })}
                      className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-medium capitalize transition-colors ${
                        active
                          ? 'border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                          : 'border-[var(--studio-border)] text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--studio-ink)]">
                    E-Ink paper grain
                  </span>
                  <span className="font-mono-tabular text-xs text-[var(--studio-ink-muted)]">
                    {config.paperGrain}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={config.paperGrain}
                  onChange={(e) => onUpdateConfig({ paperGrain: Number(e.target.value) })}
                  className="mono-slider"
                  aria-label="E-Ink paper grain intensity"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--studio-ink)]">
                    Always-On brightness
                  </span>
                  <span className="font-mono-tabular text-xs text-[var(--studio-ink-muted)]">
                    {config.aodBrightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={80}
                  value={config.aodBrightness}
                  onChange={(e) => onUpdateConfig({ aodBrightness: Number(e.target.value) })}
                  className="mono-slider"
                  aria-label="Always-On Display brightness"
                />
              </div>
            </div>

            {/* AMOLED & E-Ink switches */}
            <div className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)] pt-2">
              <ToggleRow
                label="Hollow AOD outlines"
                description="Halves lit AMOLED subpixels during Always-On mode"
                checked={config.aodHollowOutline}
                onChange={(next) => onUpdateConfig({ aodHollowOutline: next })}
              />
              <ToggleRow
                label="Burn-in pixel shift"
                description="Gently shifts AOD graphics 1–3px periodically"
                checked={config.aodPixelShift}
                onChange={(next) => onUpdateConfig({ aodPixelShift: next })}
              />
              <ToggleRow
                label="E-Ink refresh pulse"
                description="Subtle waveform flash when changing styles"
                checked={config.einkRefreshFlash}
                onChange={(next) => onUpdateConfig({ einkRefreshFlash: next })}
              />
              <ToggleRow
                label="Subtle dot backdrop"
                description="Faint micro-matrix grid across active dial"
                checked={config.showGridBackdrop}
                onChange={(next) => onUpdateConfig({ showGridBackdrop: next })}
              />
              <ToggleRow
                label="Outer minute ticks"
                description="Index dots along the sapphire perimeter"
                checked={config.showOuterTicks}
                onChange={(next) => onUpdateConfig({ showOuterTicks: next })}
              />
            </div>
          </>
        )}

        {activeTab === 'simulate' && (
          <>
            {/* Time preview control */}
            <div className="space-y-2 border-b border-[var(--studio-border)] pb-4">
              <ToggleRow
                label="Use live clock"
                description="Syncs continuously to your device time"
                checked={metrics.useLiveTime}
                onChange={(next) => onUpdateMetrics({ useLiveTime: next })}
              />
              {!metrics.useLiveTime && (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs text-[var(--studio-ink-muted)]">Preview time</span>
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                      {formattedManualTime}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1439}
                    value={metrics.manualMinutes}
                    onChange={(e) => onUpdateMetrics({ manualMinutes: Number(e.target.value) })}
                    className="mono-slider"
                    aria-label="Preview time of day"
                  />
                </div>
              )}
            </div>

            {/* Heart Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--studio-ink)]">Heart rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                    {metrics.heartRate} BPM
                  </span>
                  <button
                    type="button"
                    onClick={onMeasureHeartRate}
                    disabled={hrMeasuring}
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border border-[var(--studio-border)] px-2.5 text-[11px] font-medium text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface-elevated)] disabled:opacity-50"
                  >
                    <Activity className="h-3 w-3" />
                    {hrMeasuring ? 'Reading' : 'Pulse'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={48}
                max={168}
                value={metrics.heartRate}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateMetrics({
                    heartRate: val,
                    hrHistory: [...metrics.hrHistory.slice(-11), val],
                  });
                }}
                className="mono-slider"
                aria-label="Simulated heart rate BPM"
              />
            </div>

            {/* Steps */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--studio-ink)]">Step count</span>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                  {metrics.steps.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={16000}
                step={50}
                value={metrics.steps}
                onChange={(e) => onUpdateMetrics({ steps: Number(e.target.value) })}
                className="mono-slider"
                aria-label="Simulated step count"
              />
            </div>

            {/* Battery */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--studio-ink)]">Battery level</span>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                  {metrics.battery}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={metrics.battery}
                onChange={(e) => onUpdateMetrics({ battery: Number(e.target.value) })}
                className="mono-slider"
                aria-label="Simulated battery percentage"
              />
            </div>

            {/* Temperature + Weather condition */}
            <div className="space-y-3 border-t border-[var(--studio-border)] pt-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--studio-ink)]">Temperature</span>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--studio-ink)]">
                    {formatTemp(metrics.tempC, config.tempUnit)}
                    {config.tempUnit}
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={42}
                  value={metrics.tempC}
                  onChange={(e) => onUpdateMetrics({ tempC: Number(e.target.value) })}
                  className="mono-slider"
                  aria-label="Simulated temperature"
                />
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-[var(--studio-ink-muted)]">
                  Weather condition
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {WEATHER_OPTIONS.map(({ id, icon: Icon }) => {
                    const active = metrics.condition === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateMetrics({ condition: id })}
                        className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                            : 'border-[var(--studio-border)] text-[var(--studio-ink)] hover:bg-[var(--studio-surface-elevated)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{WEATHER_LABELS[id]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-1 text-xs text-[var(--studio-ink-muted)] flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>Tip: Press the watch Home button to toggle Always-On Display.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
