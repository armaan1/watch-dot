import React, { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { calculatePowerEstimate, WATCH_PALETTES } from '../data/presets';
import type { SimulatedMetrics, WatchFaceConfig, WatchPreset } from '../types/watch';
import { WatchFaceDial } from './WatchFaceDial';

interface PowerBreakdownSectionProps {
  presets: WatchPreset[];
  activeConfig: WatchFaceConfig;
  activePresetId: string | null;
  metrics: SimulatedMetrics;
  currentTime: Date;
  onApplyPreset: (preset: WatchPreset) => void;
  onDeletePreset: (id: string) => void;
  onSavePreset: () => void;
}

export const PowerBreakdownSection: React.FC<PowerBreakdownSectionProps> = ({
  presets,
  activeConfig,
  activePresetId,
  metrics,
  currentTime,
  onApplyPreset,
  onDeletePreset,
  onSavePreset,
}) => {
  const power = useMemo(() => calculatePowerEstimate(activeConfig), [activeConfig]);
  const activePalette = WATCH_PALETTES[activeConfig.paletteId];

  // Generate 72-hour projected battery curve comparing Active+AOD custom face vs typical full-color watch face
  const curvePaths = useMemo(() => {
    const hours = 72;
    const width = 560;
    const height = 160;
    const padX = 28;
    const padY = 18;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;

    const customHourlyDrop = 100 / Math.max(12, power.estimatedDaysMixed * 24);
    const standardHourlyDrop = 100 / 34; // Typical ~1.4 day Wear OS full-color face

    const toPoints = (dropPerHour: number) => {
      const pts: string[] = [];
      for (let h = 0; h <= hours; h += 4) {
        const x = padX + (h / hours) * plotW;
        const pct = Math.max(0, 100 - h * dropPerHour);
        const y = padY + ((100 - pct) / 100) * plotH;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const aodOnlyHourlyDrop = 100 / Math.max(24, power.estimatedHoursAod);

    return {
      width,
      height,
      padX,
      padY,
      plotW,
      plotH,
      customPoints: toPoints(customHourlyDrop),
      aodPoints: toPoints(aodOnlyHourlyDrop),
      standardPoints: toPoints(standardHourlyDrop),
    };
  }, [power.estimatedDaysMixed, power.estimatedHoursAod]);

  return (
    <div className="space-y-16">
      {/* Presets Gallery */}
      <section id="presets" className="scroll-mt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--studio-border)] pb-5">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--studio-ink)]">
              Face presets
            </h2>
            <p className="mt-1 text-sm text-[var(--studio-ink-muted)]">
              One-tap monochrome configurations tuned for daylight E-Ink legibility or minimal AMOLED draw.
            </p>
          </div>
          <button
            type="button"
            onClick={onSavePreset}
            className="min-h-[42px] cursor-pointer rounded-full border border-[var(--studio-border)] px-5 text-xs font-medium text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-surface-elevated)] whitespace-nowrap shrink-0"
          >
            Save current as preset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => {
            const isActive = activePresetId === preset.id;
            const est = calculatePowerEstimate(preset.config);
            return (
              <div
                key={preset.id}
                className={`group flex flex-col rounded-[26px] border p-5 transition-all duration-150 ${
                  isActive
                    ? 'border-[var(--studio-ink)] bg-[var(--studio-surface-elevated)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-[var(--studio-ink-muted)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className="flex cursor-pointer flex-col items-center text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--studio-ink)]"
                >
                  <div className="relative mb-5 flex items-center justify-center rounded-full p-2 transition-transform duration-200 group-hover:scale-[1.03]" style={{ backgroundColor: '#121215', boxShadow: '0 14px 32px -12px rgba(0,0,0,0.5)' }}>
                    <WatchFaceDial
                      config={preset.config}
                      metrics={metrics}
                      currentTime={currentTime}
                      displayMode="active"
                      selectedSlot={null}
                      size={168}
                      interactive={false}
                    />
                  </div>
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--studio-ink)]">
                        {preset.name}
                      </h3>
                      <span className="font-mono-tabular text-[11px] text-[var(--studio-ink-muted)]">
                        {est.activeOprPercent}% OPR
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                      {preset.tagline}
                    </p>
                  </div>
                </button>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--studio-border)] pt-3">
                  <span className="font-mono-tabular text-[11px] text-[var(--studio-ink-muted)]">
                    ~{est.estimatedDaysMixed}d mixed
                  </span>
                  {!preset.builtIn ? (
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      aria-label={`Delete preset ${preset.name}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink-muted)] transition-colors hover:bg-[var(--studio-bg)] hover:text-[var(--studio-ink)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-[var(--studio-ink-muted)]">
                      {isActive ? 'Selected' : 'Apply'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AMOLED Power & Efficiency Analysis */}
      <section id="power" className="scroll-mt-24">
        <div className="mb-8 border-b border-[var(--studio-border)] pb-5">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--studio-ink)]">
            AMOLED power profile
          </h2>
          <p className="mt-1 text-sm text-[var(--studio-ink-muted)]">
            Live On-Pixel Ratio (OPR) estimate modeled for the Galaxy Watch 7 44mm LTPO panel and 425 mAh cell.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Metrics summary */}
          <div className="flex flex-col justify-between gap-6 rounded-[28px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-6 lg:col-span-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-6">
              <div>
                <div className="text-xs text-[var(--studio-ink-muted)]">Active OPR</div>
                <div className="font-mono-tabular mt-1 text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {power.activeOprPercent}%
                </div>
                <div className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                  {activePalette.isLight ? 'Light paper canvas' : 'True black canvas'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--studio-ink-muted)]">Always-On OPR</div>
                <div className="font-mono-tabular mt-1 text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {power.aodOprPercent}%
                </div>
                <div className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                  {activeConfig.aodHollowOutline ? 'Hollow dot outlines' : 'Solid dim dots'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--studio-ink-muted)]">Mixed battery life</div>
                <div className="font-mono-tabular mt-1 text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {power.estimatedDaysMixed}d
                </div>
                <div className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                  ~{power.estimatedHoursAod}h AOD standby
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--studio-ink-muted)]">Panel draw</div>
                <div className="font-mono-tabular mt-1 text-3xl font-semibold tracking-tight text-[var(--studio-ink)]">
                  {power.aodPowerMw}
                  <span className="ml-1 text-sm font-normal text-[var(--studio-ink-muted)]">mW</span>
                </div>
                <div className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                  {power.activePowerMw} mW active
                </div>
              </div>
            </div>

            {/* Clean comparative OPR bars */}
            <div className="space-y-3 border-t border-[var(--studio-border)] pt-5">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-[var(--studio-ink)]">Current Active Face</span>
                  <span className="font-mono-tabular text-[var(--studio-ink-muted)]">
                    {power.activeOprPercent}% pixels lit
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--studio-surface-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--studio-ink)] transition-all duration-300"
                    style={{ width: `${Math.max(2, power.activeOprPercent)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-[var(--studio-ink)]">Always-On Display</span>
                  <span className="font-mono-tabular text-[var(--studio-ink-muted)]">
                    {power.aodOprPercent}% pixels lit
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--studio-surface-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--studio-ink-muted)] transition-all duration-300"
                    style={{ width: `${Math.max(2, power.aodOprPercent)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-[var(--studio-ink-muted)]">Typical full-color face</span>
                  <span className="font-mono-tabular text-[var(--studio-ink-muted)]">
                    38.0% pixels lit
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--studio-surface-elevated)]">
                  <div className="h-full w-[38%] rounded-full bg-neutral-500/35" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Discharge projection SVG curve */}
          <div className="flex flex-col justify-between rounded-[28px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--studio-ink)]">
                  72-hour discharge projection
                </h3>
                <p className="text-xs text-[var(--studio-ink-muted)]">
                  Estimated state of charge from 100% under daily mixed wrist-raise usage
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--studio-ink-muted)]">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-4 bg-[var(--studio-ink)]" />
                  Current face
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-4 border-t border-dashed border-[var(--studio-ink-muted)]" />
                  AOD standby
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-4 bg-neutral-500/35" />
                  Color face
                </span>
              </div>
            </div>

            <div className="my-auto">
              <svg
                viewBox={`0 0 ${curvePaths.width} ${curvePaths.height + 24}`}
                className="w-full"
                role="img"
                aria-label="Projected 72-hour battery curve comparing your current monochrome watch face to a standard full-color watch face"
              >
                {/* Horizontal gridlines */}
                {[0, 25, 50, 75, 100].map((pct) => {
                  const y = curvePaths.padY + ((100 - pct) / 100) * curvePaths.plotH;
                  return (
                    <g key={pct}>
                      <line
                        x1={curvePaths.padX}
                        y1={y}
                        x2={curvePaths.width - curvePaths.padX}
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity="0.08"
                      />
                      <text
                        x={curvePaths.padX - 6}
                        y={y + 3}
                        textAnchor="end"
                        className="font-mono-tabular fill-[var(--studio-ink-muted)] text-[9px]"
                      >
                        {pct}
                      </text>
                    </g>
                  );
                })}

                {/* Hour labels */}
                {[0, 24, 48, 72].map((hr) => {
                  const x = curvePaths.padX + (hr / 72) * curvePaths.plotW;
                  return (
                    <text
                      key={hr}
                      x={x}
                      y={curvePaths.height + 14}
                      textAnchor="middle"
                      className="font-mono-tabular fill-[var(--studio-ink-muted)] text-[9px]"
                    >
                      {hr}h
                    </text>
                  );
                })}

                {/* Curves */}
                <polyline
                  fill="none"
                  stroke="rgba(128,128,122,0.4)"
                  strokeWidth="2"
                  points={curvePaths.standardPoints}
                />
                <polyline
                  fill="none"
                  stroke="var(--studio-ink-muted)"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                  points={curvePaths.aodPoints}
                />
                <polyline
                  fill="none"
                  stroke="var(--studio-ink)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={curvePaths.customPoints}
                />
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--studio-border)] pt-4 text-xs text-[var(--studio-ink-muted)]">
              <span>
                Switching to true-black AMOLED canvas saves up to{' '}
                <strong className="font-mono-tabular font-semibold text-[var(--studio-ink)]">
                  ~74%
                </strong>{' '}
                display background power compared to full-white paper mode.
              </span>
              <span className="font-mono-tabular text-[var(--studio-ink)]">
                Profile: {power.efficiencyLabel}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
