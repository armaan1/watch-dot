import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Battery,
  Check,
  Cloud,
  Download,
  Footprints,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { CustomizerPanel } from './components/CustomizerPanel';
import { PowerBreakdownSection } from './components/PowerBreakdownSection';
import { WatchFaceDial } from './components/WatchFaceDial';
import { WatchHardwareFrame } from './components/WatchHardwareFrame';
import {
  BUILT_IN_PRESETS,
  DEFAULT_CONFIG,
  INITIAL_METRICS,
  WEATHER_LABELS,
  calculatePowerEstimate,
  formatTemp,
} from './data/presets';
import type {
  ComplicationSlotKey,
  ComplicationType,
  CustomizerTab,
  DisplayMode,
  SimulatedMetrics,
  WatchFaceConfig,
  WatchPreset,
} from './types/watch';

const STORAGE_CONFIG_KEY = 'monodot_watch7_config_v1';
const STORAGE_PRESETS_KEY = 'monodot_watch7_custom_presets_v1';
const STORAGE_THEME_KEY = 'monodot_studio_theme_v1';

const PIXEL_SHIFT_POSITIONS = [
  { x: 0, y: 0 },
  { x: 2, y: 1 },
  { x: 2, y: -2 },
  { x: -1, y: -2 },
  { x: -2, y: 1 },
  { x: 1, y: 2 },
];

export default function App() {
  const [studioDark, setStudioDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  const [config, setConfig] = useState<WatchFaceConfig>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WatchFaceConfig>;
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          complications: {
            ...DEFAULT_CONFIG.complications,
            ...(parsed.complications ?? {}),
          },
        };
      }
    } catch {
      // Fallback to default config if local storage is unavailable
    }
    return DEFAULT_CONFIG;
  });

  const [customPresets, setCustomPresets] = useState<WatchPreset[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PRESETS_KEY);
      if (raw) return JSON.parse(raw) as WatchPreset[];
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [activePresetId, setActivePresetId] = useState<string | null>('monolith');
  const [metrics, setMetrics] = useState<SimulatedMetrics>(INITIAL_METRICS);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('active');
  const [activeTab, setActiveTab] = useState<CustomizerTab>('style');
  const [selectedSlot, setSelectedSlot] = useState<ComplicationSlotKey>('top');
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [refreshFlashKey, setRefreshFlashKey] = useState<number>(0);
  const [pixelShiftIdx, setPixelShiftIdx] = useState<number>(0);
  const [hrMeasuring, setHrMeasuring] = useState<boolean>(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState<boolean>(false);
  const [presetNameInput, setPresetNameInput] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [watchSize, setWatchSize] = useState<number>(348);

  const toastTimerRef = useRef<number | null>(null);

  const allPresets = useMemo(
    () => [...BUILT_IN_PRESETS, ...customPresets],
    [customPresets]
  );

  const power = useMemo(() => calculatePowerEstimate(config), [config]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  // Responsive watch dial size so it never overflows 375px mobile viewports
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      if (vw < 420) setWatchSize(272);
      else if (vw < 640) setWatchSize(316);
      else if (vw < 1280) setWatchSize(336);
      else setWatchSize(364);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioDark);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, studioDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [studioDark]);

  // Persist watch configuration
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  // Persist custom saved presets
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // ignore
    }
  }, [customPresets]);

  // 1-second live clock ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Gentle periodic pixel-shift demo while in Always-On Display mode
  useEffect(() => {
    if (displayMode !== 'aod' || !config.aodPixelShift) {
      setPixelShiftIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      setPixelShiftIdx((prev) => (prev + 1) % PIXEL_SHIFT_POSITIONS.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [displayMode, config.aodPixelShift]);

  const triggerFlash = useCallback(() => {
    setRefreshFlashKey((k) => k + 1);
  }, []);

  const handleUpdateConfig = useCallback(
    (patch: Partial<WatchFaceConfig>, shouldFlash = false) => {
      setActivePresetId(null);
      setConfig((prev) => ({ ...prev, ...patch }));
      if (shouldFlash) triggerFlash();
    },
    [triggerFlash]
  );

  const handleUpdateComplication = useCallback(
    (slot: ComplicationSlotKey, type: ComplicationType) => {
      setActivePresetId(null);
      setConfig((prev) => ({
        ...prev,
        complications: { ...prev.complications, [slot]: type },
      }));
    },
    []
  );

  const handleUpdateMetrics = useCallback((patch: Partial<SimulatedMetrics>) => {
    setMetrics((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectSlotOnWatch = useCallback((slot: ComplicationSlotKey) => {
    setSelectedSlot(slot);
    setActiveTab('complications');
  }, []);

  const handleMeasureHeartRate = useCallback(() => {
    if (hrMeasuring) return;
    setHrMeasuring(true);
    window.setTimeout(() => {
      setMetrics((prev) => {
        const delta = Math.round((Math.random() - 0.5) * 8);
        const nextHr = Math.min(148, Math.max(52, prev.heartRate + delta));
        return {
          ...prev,
          heartRate: nextHr,
          hrHistory: [...prev.hrHistory.slice(-11), nextHr],
        };
      });
      setHrMeasuring(false);
    }, 950);
  }, [hrMeasuring]);

  const handleApplyPreset = useCallback(
    (preset: WatchPreset) => {
      setConfig(preset.config);
      setActivePresetId(preset.id);
      triggerFlash();
      showToast(`Applied ${preset.name}`);
    },
    [showToast, triggerFlash]
  );

  const handleCyclePreset = useCallback(
    (dir: 1 | -1) => {
      const idx = allPresets.findIndex((p) => p.id === activePresetId);
      const nextIdx =
        idx === -1
          ? 0
          : (idx + dir + allPresets.length) % allPresets.length;
      const nextPreset = allPresets[nextIdx];
      handleApplyPreset(nextPreset);
    },
    [activePresetId, allPresets, handleApplyPreset]
  );

  const handleSavePresetConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetNameInput.trim();
    if (!trimmed) return;
    const newPreset: WatchPreset = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      tagline: `${config.dialStyle.replace('-', ' ')} · ${power.activeOprPercent}% OPR`,
      config: JSON.parse(JSON.stringify(config)) as WatchFaceConfig,
    };
    setCustomPresets((prev) => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
    setPresetNameInput('');
    setSaveDialogOpen(false);
    showToast(`Saved "${trimmed}"`);
  };

  const handleDeletePreset = useCallback(
    (id: string) => {
      setCustomPresets((prev) => prev.filter((p) => p.id !== id));
      if (activePresetId === id) setActivePresetId(null);
      showToast('Removed preset');
    },
    [activePresetId, showToast]
  );

  const handleReset = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    setMetrics(INITIAL_METRICS);
    setActivePresetId('monolith');
    setDisplayMode('active');
    triggerFlash();
    showToast('Reset to Monolith default');
  }, [showToast, triggerFlash]);

  const handleExportConfig = useCallback(() => {
    const payload = {
      format: 'monodot-watch7-face',
      exportedAt: new Date().toISOString(),
      powerEstimate: power,
      config,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `monodot-${config.dialStyle}-${config.paletteId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Exported watch face JSON');
  }, [config, power, showToast]);

  const toggleAod = useCallback(() => {
    setDisplayMode((prev) => (prev === 'aod' ? 'active' : 'aod'));
  }, []);

  const toggleCustomize = useCallback(() => {
    setDisplayMode((prev) => (prev === 'customize' ? 'active' : 'customize'));
  }, []);

  const stepPercent = Math.min(
    100,
    Math.round((metrics.steps / Math.max(1000, config.stepGoal)) * 100)
  );

  return (
    <div className="min-h-screen bg-[var(--studio-bg)] text-[var(--studio-ink)]">
      {/* Top Bar — strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[var(--studio-border)] bg-[var(--studio-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#studio"
            className="font-dot text-xl font-bold tracking-tight text-[var(--studio-ink)] whitespace-nowrap shrink-0"
          >
            Monodot
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[var(--studio-ink-muted)] md:flex"
          >
            <a
              href="#studio"
              className="transition-colors hover:text-[var(--studio-ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#metrics"
              className="transition-colors hover:text-[var(--studio-ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Metrics
            </a>
            <a
              href="#presets"
              className="transition-colors hover:text-[var(--studio-ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Presets
            </a>
            <a
              href="#power"
              className="transition-colors hover:text-[var(--studio-ink)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Power
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportConfig}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-[var(--studio-ink)] px-4 py-2 text-xs font-semibold text-[var(--studio-bg)] transition-opacity hover:opacity-88 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export Face
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Studio Hero Split */}
        <section id="studio" className="scroll-mt-24">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1
                className="text-3xl font-semibold tracking-tight text-[var(--studio-ink)] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Galaxy Watch 7 Dot Paper
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--studio-ink-muted)]">
                <span>44mm AMOLED</span>
                <span aria-hidden="true">·</span>
                <span>Monochrome E-Ink</span>
                <span aria-hidden="true">·</span>
                <span>One UI 9 Complications</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {displayMode === 'aod'
                    ? `${power.aodOprPercent}% AOD OPR`
                    : `${power.activeOprPercent}% Active OPR`}
                </span>
              </div>
            </div>

            {/* Workspace Toolbar (Mode Switch & Studio Theme) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex items-center gap-1 rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] p-1"
                role="group"
                aria-label="Watch display mode"
              >
                {(
                  [
                    { id: 'active', label: 'Active' },
                    { id: 'aod', label: 'Always-On' },
                    { id: 'customize', label: 'On-Watch' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setDisplayMode(mode.id)}
                    className={`min-h-[34px] cursor-pointer rounded-full px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      displayMode === mode.id
                        ? 'bg-[var(--studio-ink)] text-[var(--studio-bg)]'
                        : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStudioDark((d) => !d)}
                aria-label={studioDark ? 'Switch studio to light paper theme' : 'Switch studio to OLED dark theme'}
                className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface-elevated)]"
              >
                {studioDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* 2-Column Balanced Workspace */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Watch Stage (Dominant Anchor) */}
            <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-[28px] border border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-8 sm:px-8 sm:py-10 lg:col-span-7">
              {/* Quiet subtle dot matrix table texture behind the watch */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.28]"
                style={{
                  backgroundImage:
                    'radial-gradient(var(--studio-ink-muted) 0.7px, transparent 0.7px)',
                  backgroundSize: '20px 20px',
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 flex flex-1 items-center justify-center py-2">
                <WatchHardwareFrame
                  displayMode={displayMode}
                  onToggleAod={toggleAod}
                  onToggleCustomize={toggleCustomize}
                  onWheelCycle={handleCyclePreset}
                  size={watchSize}
                >
                  <WatchFaceDial
                    config={config}
                    metrics={metrics}
                    currentTime={currentTime}
                    displayMode={displayMode}
                    selectedSlot={selectedSlot}
                    onSelectSlot={handleSelectSlotOnWatch}
                    onMeasureHeartRate={handleMeasureHeartRate}
                    onExitCustomize={() => setDisplayMode('active')}
                    onCyclePreset={handleCyclePreset}
                    refreshFlashKey={refreshFlashKey}
                    size={watchSize}
                    pixelShiftOffset={PIXEL_SHIFT_POSITIONS[pixelShiftIdx]}
                    hrMeasuring={hrMeasuring}
                  />
                </WatchHardwareFrame>
              </div>

              {/* Clean unboxed interaction hints & live readout below the watch */}
              <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-center text-xs text-[var(--studio-ink-muted)]">
                <span>Top button: Wake / AOD</span>
                <span aria-hidden="true">·</span>
                <span>Bottom button: Customize</span>
                <span aria-hidden="true">·</span>
                <span>Tap any widget to edit</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[var(--studio-ink)]">
                  ~{power.estimatedDaysMixed} days est.
                </span>
              </div>
            </div>

            {/* One UI 9 Companion Customization Panel */}
            <div className="lg:col-span-5">
              <CustomizerPanel
                config={config}
                metrics={metrics}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
                onUpdateConfig={handleUpdateConfig}
                onUpdateComplication={handleUpdateComplication}
                onUpdateMetrics={handleUpdateMetrics}
                onMeasureHeartRate={handleMeasureHeartRate}
                onReset={handleReset}
                hrMeasuring={hrMeasuring}
              />
            </div>
          </div>
        </section>

        {/* Full-Width Essential Metrics Strip directly below hero split */}
        <section id="metrics" className="mt-8 scroll-mt-24">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <button
              type="button"
              onClick={handleMeasureHeartRate}
              className="flex cursor-pointer flex-col justify-between rounded-[24px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 text-left transition-colors hover:border-[var(--studio-ink-muted)]"
            >
              <div className="flex items-center justify-between text-xs text-[var(--studio-ink-muted)]">
                <span>Heart rate</span>
                <Activity className="h-4 w-4" />
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {hrMeasuring ? '--' : metrics.heartRate}
                </span>
                <span className="text-xs text-[var(--studio-ink-muted)]">BPM</span>
              </div>
              <span className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                {hrMeasuring ? 'Sampling pulse…' : 'Tap to sample live'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('simulate')}
              className="flex cursor-pointer flex-col justify-between rounded-[24px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 text-left transition-colors hover:border-[var(--studio-ink-muted)]"
            >
              <div className="flex items-center justify-between text-xs text-[var(--studio-ink-muted)]">
                <span>Step count</span>
                <Footprints className="h-4 w-4" />
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {metrics.steps.toLocaleString()}
                </span>
              </div>
              <span className="font-mono-tabular mt-1 text-xs text-[var(--studio-ink-muted)]">
                {stepPercent}% of {config.stepGoal.toLocaleString()} goal
              </span>
            </button>

            <button
              type="button"
              onClick={toggleAod}
              className="flex cursor-pointer flex-col justify-between rounded-[24px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 text-left transition-colors hover:border-[var(--studio-ink-muted)]"
            >
              <div className="flex items-center justify-between text-xs text-[var(--studio-ink-muted)]">
                <span>Battery level</span>
                <Battery className="h-4 w-4" />
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {metrics.battery}%
                </span>
              </div>
              <span className="font-mono-tabular mt-1 text-xs text-[var(--studio-ink-muted)]">
                {displayMode === 'aod'
                  ? `AOD ${power.aodOprPercent}% OPR`
                  : `Active ${power.activeOprPercent}% OPR`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('simulate')}
              className="flex cursor-pointer flex-col justify-between rounded-[24px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 text-left transition-colors hover:border-[var(--studio-ink-muted)]"
            >
              <div className="flex items-center justify-between text-xs text-[var(--studio-ink-muted)]">
                <span>Weather</span>
                <Cloud className="h-4 w-4" />
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {formatTemp(metrics.tempC, config.tempUnit)}
                  {config.tempUnit}
                </span>
              </div>
              <span className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                {WEATHER_LABELS[metrics.condition]} · H {formatTemp(metrics.highC, config.tempUnit)} L {formatTemp(metrics.lowC, config.tempUnit)}
              </span>
            </button>
          </div>
        </section>

        {/* Presets Gallery & AMOLED Power Profile */}
        <div className="mt-16">
          <PowerBreakdownSection
            presets={allPresets}
            activeConfig={config}
            activePresetId={activePresetId}
            metrics={metrics}
            currentTime={currentTime}
            onApplyPreset={handleApplyPreset}
            onDeletePreset={handleDeletePreset}
            onSavePreset={() => setSaveDialogOpen(true)}
          />
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[var(--studio-border)]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-[var(--studio-ink-muted)] sm:flex-row sm:px-6 lg:px-8">
          <span>Monodot Watch Studio · Monochrome E-Ink & Dot-Matrix Dial Design</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSaveDialogOpen(true)}
              className="cursor-pointer transition-colors hover:text-[var(--studio-ink)]"
            >
              Save Preset
            </button>
            <button
              type="button"
              onClick={handleExportConfig}
              className="cursor-pointer transition-colors hover:text-[var(--studio-ink)]"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer transition-colors hover:text-[var(--studio-ink)]"
            >
              Reset Defaults
            </button>
          </div>
        </div>
      </footer>

      {/* Save Custom Preset Modal */}
      {saveDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-preset-title"
          onClick={() => setSaveDialogOpen(false)}
        >
          <form
            onSubmit={handleSavePresetConfirm}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="save-preset-title"
                className="text-base font-semibold text-[var(--studio-ink)]"
              >
                Save custom preset
              </h3>
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                aria-label="Close dialog"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-elevated)] hover:text-[var(--studio-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label
              htmlFor="preset-name"
              className="mb-2 block text-xs text-[var(--studio-ink-muted)]"
            >
              Preset name
            </label>
            <input
              id="preset-name"
              type="text"
              value={presetNameInput}
              onChange={(e) => setPresetNameInput(e.target.value)}
              placeholder="e.g. Night Runner"
              autoFocus
              maxLength={28}
              className="mb-5 h-11 w-full rounded-xl border border-[var(--studio-border)] bg-[var(--studio-bg)] px-3.5 text-sm text-[var(--studio-ink)] placeholder:text-[var(--studio-ink-muted)] focus:border-[var(--studio-ink)] focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                className="min-h-[40px] cursor-pointer rounded-full px-4 text-xs font-medium text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!presetNameInput.trim()}
                className="min-h-[40px] cursor-pointer rounded-full bg-[var(--studio-ink)] px-5 text-xs font-semibold text-[var(--studio-bg)] transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                Save preset
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--studio-border)] bg-[var(--studio-ink)] px-4 py-2.5 text-xs font-medium text-[var(--studio-bg)] shadow-xl"
        >
          <Check className="h-3.5 w-3.5" />
          <span className="whitespace-nowrap">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
