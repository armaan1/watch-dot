import React, { useMemo } from 'react';
import {
  COMPLICATION_META,
  WEATHER_LABELS,
  WATCH_PALETTES,
  formatTemp,
} from '../data/presets';
import type {
  ComplicationSlotKey,
  ComplicationType,
  DisplayMode,
  SimulatedMetrics,
  WatchFaceConfig,
} from '../types/watch';
import { DotMatrixString, DotMetricIcon, DotWeatherIcon } from './DotGlyphs';

interface WatchFaceDialProps {
  config: WatchFaceConfig;
  metrics: SimulatedMetrics;
  currentTime: Date;
  displayMode: DisplayMode;
  selectedSlot: ComplicationSlotKey | null;
  onSelectSlot?: (slot: ComplicationSlotKey) => void;
  onMeasureHeartRate?: () => void;
  onExitCustomize?: () => void;
  onCyclePreset?: (dir: 1 | -1) => void;
  refreshFlashKey?: number;
  size?: number;
  interactive?: boolean;
  pixelShiftOffset?: { x: number; y: number };
  hrMeasuring?: boolean;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const WatchFaceDial: React.FC<WatchFaceDialProps> = ({
  config,
  metrics,
  currentTime,
  displayMode,
  selectedSlot,
  onSelectSlot,
  onMeasureHeartRate,
  onExitCustomize,
  onCyclePreset,
  refreshFlashKey = 0,
  size = 360,
  interactive = true,
  pixelShiftOffset = { x: 0, y: 0 },
  hrMeasuring = false,
}) => {
  const isAod = displayMode === 'aod';
  const isCustomize = displayMode === 'customize';
  const basePalette = WATCH_PALETTES[config.paletteId];

  // Authentic Wear OS / Galaxy Watch 7 AOD behavior: always true AMOLED black background
  const effectivePalette = useMemo(() => {
    if (!isAod) return basePalette;
    return {
      ...basePalette,
      bg: '#000000',
      fg: '#E4E4DF',
      muted: '#6E6E69',
      track: '#1D1D1B',
      surface: '#0C0C0B',
      accent: config.useSignalAccent ? '#C93E31' : '#E4E4DF',
      isLight: false,
    };
  }, [basePalette, isAod, config.useSignalAccent]);

  const effectiveHoursRaw = metrics.useLiveTime
    ? currentTime.getHours()
    : Math.floor(metrics.manualMinutes / 60) % 24;
  const effectiveMinutes = metrics.useLiveTime
    ? currentTime.getMinutes()
    : metrics.manualMinutes % 60;
  const effectiveSeconds = metrics.useLiveTime ? currentTime.getSeconds() : 28;

  const isPm = effectiveHoursRaw >= 12;
  const displayHourNum =
    config.timeFormat === '12h'
      ? effectiveHoursRaw % 12 === 0
        ? 12
        : effectiveHoursRaw % 12
      : effectiveHoursRaw;

  const hh = String(displayHourNum).padStart(2, '0');
  const mm = String(effectiveMinutes).padStart(2, '0');
  const weekday = WEEKDAYS[currentTime.getDay()];
  const dayNum = String(currentTime.getDate()).padStart(2, '0');
  const monthLabel = MONTHS[currentTime.getMonth()];

  const stepProgress = Math.min(1, Math.max(0, metrics.steps / Math.max(1000, config.stepGoal)));
  const aodOpacity = isAod ? Math.max(0.28, config.aodBrightness / 100 + 0.16) : 1;
  const hollowMode = isAod && config.aodHollowOutline;
  const accentColor = config.useSignalAccent ? effectivePalette.accent : effectivePalette.fg;
  const isLowBattery = metrics.battery <= 20;

  const scaleFactor = size / 360;

  // Render a minimalist monochrome complication inside its slot
  const renderComplicationContent = (
    type: ComplicationType,
    slot: ComplicationSlotKey
  ) => {
    if (type === 'none') {
      if (!isCustomize) return null;
      return (
        <span
          className="font-mono-tabular text-[10px] tracking-[0.14em]"
          style={{ color: effectivePalette.muted }}
        >
          + ADD
        </span>
      );
    }

    const fg = effectivePalette.fg;
    const muted = effectivePalette.muted;
    const isHorizontal = slot === 'top' || slot === 'bottom';

    switch (type) {
      case 'heart-rate': {
        const beatDuration = `${Math.round((60 / Math.max(40, metrics.heartRate)) * 1000)}ms`;
        const showHeartPulse = !isAod && (hrMeasuring || true);
        return (
          <div
            className={`flex items-center justify-center ${
              isHorizontal ? 'flex-row gap-2' : 'flex-col gap-0.5'
            }`}
            style={{ ['--hr-duration' as string]: beatDuration }}
          >
            <div className="flex items-center gap-1.5">
              <DotMetricIcon
                type="heart"
                color={
                  !isAod && config.useSignalAccent
                    ? effectivePalette.accent
                    : fg
                }
                shape={config.dotShape}
                hollow={hollowMode}
                size={isHorizontal ? 14 : 13}
                className={showHeartPulse ? 'animate-hr-beat' : ''}
              />
              {isHorizontal && (
                <span
                  className="font-mono-tabular text-[10px] tracking-[0.1em]"
                  style={{ color: muted }}
                >
                  BPM
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span
                className="font-mono-tabular text-[15px] font-semibold leading-none tracking-tight"
                style={{ color: fg }}
              >
                {hrMeasuring ? '--' : metrics.heartRate}
              </span>
              {!isHorizontal && (
                <span
                  className="font-mono-tabular text-[8px] tracking-[0.12em]"
                  style={{ color: muted }}
                >
                  BPM
                </span>
              )}
            </div>
            {!isAod && !isHorizontal && (
              <div className="mt-0.5 flex items-end gap-[2px]" aria-hidden="true">
                {metrics.hrHistory.slice(-7).map((val, idx) => {
                  const h = Math.max(2, Math.round(((val - 50) / 70) * 8));
                  return (
                    <span
                      key={idx}
                      style={{
                        width: 2,
                        height: h,
                        backgroundColor:
                          idx === 6 && config.useSignalAccent
                            ? effectivePalette.accent
                            : muted,
                        opacity: idx === 6 ? 1 : 0.65,
                        borderRadius: 1,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      case 'steps': {
        const filledDots = Math.round(stepProgress * 8);
        return (
          <div
            className={`flex items-center justify-center ${
              isHorizontal ? 'flex-col gap-1' : 'flex-col gap-0.5'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <DotMetricIcon
                type="steps"
                color={fg}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none tracking-tight"
                style={{ color: fg }}
              >
                {metrics.steps.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    width: isHorizontal ? 6 : 4,
                    height: isHorizontal ? 3 : 3,
                    borderRadius: config.dotShape === 'square' ? 1 : 99,
                    backgroundColor:
                      idx < filledDots ? fg : effectivePalette.track,
                    opacity: isAod ? (idx < filledDots ? 0.85 : 0.35) : 1,
                  }}
                />
              ))}
            </div>
            {isHorizontal && (
              <span
                className="font-mono-tabular text-[8px] tracking-[0.14em]"
                style={{ color: muted }}
              >
                {Math.round(stepProgress * 100)}% OF {Math.round(config.stepGoal / 1000)}K
              </span>
            )}
          </div>
        );
      }

      case 'battery': {
        const activeCells = Math.max(1, Math.round((metrics.battery / 100) * 5));
        const batColor =
          isLowBattery && config.useSignalAccent ? effectivePalette.accent : fg;
        return (
          <div
            className={`flex items-center justify-center ${
              isHorizontal ? 'flex-row gap-2' : 'flex-col gap-1'
            }`}
          >
            <div className="flex items-center gap-1">
              <DotMetricIcon
                type="battery"
                color={batColor}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none"
                style={{ color: batColor }}
              >
                {metrics.battery}%
              </span>
            </div>
            <div className="flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    width: 4,
                    height: 6,
                    borderRadius: config.dotShape === 'square' ? 0.5 : 2,
                    backgroundColor:
                      idx < activeCells ? batColor : effectivePalette.track,
                    border:
                      hollowMode && idx < activeCells
                        ? `1px solid ${batColor}`
                        : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        );
      }

      case 'weather': {
        return (
          <div
            className={`flex items-center justify-center ${
              isHorizontal ? 'flex-row gap-2' : 'flex-col gap-0.5'
            }`}
          >
            <DotWeatherIcon
              condition={metrics.condition}
              color={fg}
              shape={config.dotShape}
              hollow={hollowMode}
              size={isHorizontal ? 19 : 16}
            />
            <div className={`flex flex-col ${isHorizontal ? 'items-start' : 'items-center'} leading-none`}>
              <span
                className="font-mono-tabular text-[15px] font-semibold tracking-tight"
                style={{ color: fg }}
              >
                {formatTemp(metrics.tempC, config.tempUnit)}
              </span>
              <span
                className="font-mono-tabular mt-0.5 text-[8px] tracking-[0.12em] uppercase"
                style={{ color: muted }}
              >
                {WEATHER_LABELS[metrics.condition]}
              </span>
            </div>
          </div>
        );
      }

      case 'date': {
        return (
          <div
            className={`flex items-center justify-center ${
              isHorizontal ? 'flex-row gap-1.5' : 'flex-col gap-0.5'
            }`}
          >
            <span
              className="font-mono-tabular text-[10px] font-medium tracking-[0.14em]"
              style={{ color: accentColor }}
            >
              {weekday}
            </span>
            <span
              className="font-mono-tabular text-[14px] font-semibold leading-none tracking-[0.04em]"
              style={{ color: fg }}
            >
              {dayNum}
            </span>
            <span
              className="font-mono-tabular text-[9px] tracking-[0.12em]"
              style={{ color: muted }}
            >
              {monthLabel}
            </span>
          </div>
        );
      }

      case 'uv':
        return (
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1">
              <DotMetricIcon
                type="uv"
                color={fg}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none"
                style={{ color: fg }}
              >
                {metrics.uvIndex}
              </span>
            </div>
            <span
              className="font-mono-tabular text-[8px] tracking-[0.14em]"
              style={{ color: muted }}
            >
              UV {metrics.uvIndex <= 2 ? 'LOW' : metrics.uvIndex <= 5 ? 'MOD' : 'HIGH'}
            </span>
          </div>
        );

      case 'humidity':
        return (
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1">
              <DotMetricIcon
                type="humidity"
                color={fg}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none"
                style={{ color: fg }}
              >
                {metrics.humidity}%
              </span>
            </div>
            <span
              className="font-mono-tabular text-[8px] tracking-[0.14em]"
              style={{ color: muted }}
            >
              HUM
            </span>
          </div>
        );

      case 'calories':
        return (
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1">
              <DotMetricIcon
                type="calories"
                color={fg}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none"
                style={{ color: fg }}
              >
                {metrics.calories}
              </span>
            </div>
            <span
              className="font-mono-tabular text-[8px] tracking-[0.14em]"
              style={{ color: muted }}
            >
              KCAL
            </span>
          </div>
        );

      case 'sleep':
        return (
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1">
              <DotMetricIcon
                type="sleep"
                color={fg}
                shape={config.dotShape}
                hollow={hollowMode}
                size={13}
              />
              <span
                className="font-mono-tabular text-[14px] font-semibold leading-none"
                style={{ color: fg }}
              >
                {metrics.sleepScore}
              </span>
            </div>
            <span
              className="font-mono-tabular text-[8px] tracking-[0.14em]"
              style={{ color: muted }}
            >
              SLEEP
            </span>
          </div>
        );

      default:
        return null;
    }
  };

  // Interactive button wrapper for each complication slot
  const renderSlotButton = (slot: ComplicationSlotKey, positionStyle: React.CSSProperties) => {
    const type = config.complications[slot];
    const isSelected = selectedSlot === slot;
    const content = renderComplicationContent(type, slot);
    if (!content && !isCustomize) return null;

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!interactive) return;
      if (type === 'heart-rate' && !isCustomize && onMeasureHeartRate) {
        onMeasureHeartRate();
      }
      if (onSelectSlot) {
        onSelectSlot(slot);
      }
    };

    const borderStyle = isCustomize
      ? isSelected
        ? `1.5px solid ${accentColor}`
        : `1px dashed ${effectivePalette.muted}`
      : isSelected
        ? `1px solid ${effectivePalette.muted}`
        : '1px solid transparent';

    const slotStyle: React.CSSProperties = {
      ...positionStyle,
      border: borderStyle,
      backgroundColor:
        isCustomize && isSelected
          ? effectivePalette.isLight
            ? 'rgba(0,0,0,0.06)'
            : 'rgba(255,255,255,0.07)'
          : 'transparent',
      padding: slot === 'top' || slot === 'bottom' ? '6px 12px' : '6px 8px',
    };

    if (!interactive) {
      return (
        <div
          className="pointer-events-none absolute flex items-center justify-center rounded-2xl"
          style={slotStyle}
        >
          {content}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${slot} complication: ${COMPLICATION_META[type].label}`}
        className="absolute flex cursor-pointer items-center justify-center rounded-2xl transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none"
        style={slotStyle}
      >
        {content}
      </button>
    );
  };

  // Perimeter seconds dot ring & outer ticks
  const renderPerimeterRing = () => {
    const radius = 166;
    const tickNodes: React.ReactNode[] = [];

    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 - 90) * (Math.PI / 180);
      const isMajor = i % 5 === 0;
      const isCurrentSec = i === effectiveSeconds;
      const isElapsed = i <= effectiveSeconds;

      if (!config.showOuterTicks && !config.showSecondsRing) break;

      const x = 180 + Math.cos(angle) * radius;
      const y = 180 + Math.sin(angle) * radius;

      if (config.showSecondsRing && !isAod) {
        const dotR = isCurrentSec ? 3.2 : isMajor ? 2.1 : 1.15;
        const fill = isCurrentSec
          ? accentColor
          : isElapsed
            ? effectivePalette.fg
            : effectivePalette.track;
        tickNodes.push(
          <circle
            key={`s-${i}`}
            cx={x}
            cy={y}
            r={dotR}
            fill={fill}
            opacity={isCurrentSec ? 1 : isElapsed ? 0.9 : 0.72}
          />
        );
      } else if (config.showOuterTicks) {
        if (!isMajor && isAod) continue;
        tickNodes.push(
          <circle
            key={`t-${i}`}
            cx={x}
            cy={y}
            r={isMajor ? 1.9 : 0.9}
            fill={isMajor ? effectivePalette.fg : effectivePalette.muted}
            opacity={isAod ? 0.45 : isMajor ? 0.78 : 0.35}
          />
        );
      }
    }

    return (
      <svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {tickNodes}
      </svg>
    );
  };

  // Subtle E-Ink grid matrix background inside watch dial
  const renderGridBackdrop = () => {
    if (!config.showGridBackdrop || isAod) return null;
    return (
      <svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`dotgrid-${size}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle
              cx="8"
              cy="8"
              r="0.8"
              fill={effectivePalette.muted}
              opacity={effectivePalette.isLight ? 0.28 : 0.22}
            />
          </pattern>
        </defs>
        <circle cx="180" cy="180" r="154" fill={`url(#dotgrid-${size})`} />
      </svg>
    );
  };

  // Render the centerpiece time readout based on selected dial style
  const renderCenterTime = () => {
    const colonBlink = !isAod && metrics.useLiveTime && effectiveSeconds % 2 === 1;

    if (config.dialStyle === 'stacked-paper') {
      return (
        <div className="flex flex-col items-center justify-center leading-none">
          <DotMatrixString
            value={hh}
            color={effectivePalette.fg}
            ghostColor={effectivePalette.track}
            shape={config.dotShape}
            density={config.dotDensity}
            hollow={hollowMode}
            cellPitch={9.4}
            charGap={11}
            className="h-[66px] w-auto"
          />
          <div className="my-1.5 flex items-center gap-2">
            <span
              className="h-[1px] w-8"
              style={{ backgroundColor: effectivePalette.track }}
            />
            <span
              className="font-mono-tabular text-[9px] tracking-[0.2em]"
              style={{ color: accentColor }}
            >
              {config.timeFormat === '12h' ? (isPm ? 'PM' : 'AM') : weekday}
            </span>
            <span
              className="h-[1px] w-8"
              style={{ backgroundColor: effectivePalette.track }}
            />
          </div>
          <DotMatrixString
            value={mm}
            color={effectivePalette.fg}
            ghostColor={effectivePalette.track}
            shape={config.dotShape}
            density={config.dotDensity}
            hollow={hollowMode}
            cellPitch={9.4}
            charGap={11}
            className="h-[66px] w-auto"
          />
        </div>
      );
    }

    if (config.dialStyle === 'dual-split') {
      return (
        <div className="flex flex-col items-center justify-center gap-1.5">
          <div className="flex items-center gap-3">
            <span
              className="font-dot text-[66px] leading-none tracking-tight"
              style={{
                color: effectivePalette.fg,
                fontWeight: config.dotDensity === 'bold' ? 800 : config.dotDensity === 'fine' ? 400 : 600,
                fontVariationSettings: `"ROND" ${config.dotRoundness}`,
                WebkitTextStroke: hollowMode ? `1px ${effectivePalette.fg}` : '0px',
                ...(hollowMode ? { color: 'transparent' } : {}),
              }}
            >
              {hh}
            </span>
            <span
              className="font-dot text-[52px] leading-none"
              style={{
                color: accentColor,
                opacity: colonBlink ? 0.3 : 1,
                fontVariationSettings: `"ROND" ${config.dotRoundness}`,
              }}
            >
              :
            </span>
            <span
              className="font-dot text-[66px] leading-none tracking-tight"
              style={{
                color: effectivePalette.fg,
                fontWeight: config.dotDensity === 'bold' ? 800 : config.dotDensity === 'fine' ? 400 : 600,
                fontVariationSettings: `"ROND" ${config.dotRoundness}`,
                WebkitTextStroke: hollowMode ? `1px ${effectivePalette.fg}` : '0px',
                ...(hollowMode ? { color: 'transparent' } : {}),
              }}
            >
              {mm}
            </span>
          </div>
          <div
            className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.18em]"
            style={{ color: effectivePalette.muted }}
          >
            <span>{weekday} {dayNum}</span>
            <span aria-hidden="true">·</span>
            <span>{config.timeFormat === '12h' ? (isPm ? 'PM' : 'AM') : `${String(effectiveSeconds).padStart(2, '0')}S`}</span>
          </div>
        </div>
      );
    }

    if (config.dialStyle === 'analog-dot') {
      const hourAngle = ((effectiveHoursRaw % 12) + effectiveMinutes / 60) * 30;
      const minAngle = (effectiveMinutes + effectiveSeconds / 60) * 6;
      const secAngle = effectiveSeconds * 6;

      return (
        <div className="relative flex h-[220px] w-[220px] items-center justify-center">
          <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden="true">
            {/* Inner minimalist dot ring */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const a = (idx * 30 - 90) * (Math.PI / 180);
              const x = 110 + Math.cos(a) * 98;
              const y = 110 + Math.sin(a) * 98;
              const isQuarter = idx % 3 === 0;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r={isQuarter ? 3.2 : 1.7}
                  fill={isQuarter ? effectivePalette.fg : effectivePalette.muted}
                />
              );
            })}

            {/* Hour dot-bar hand */}
            <g transform={`rotate(${hourAngle} 110 110)`}>
              {[24, 34, 44, 54].map((offset, idx) => (
                <circle
                  key={`h-${idx}`}
                  cx={110}
                  cy={110 - offset}
                  r={config.dotDensity === 'bold' ? 4.1 : 3.2}
                  fill={hollowMode ? 'none' : effectivePalette.fg}
                  stroke={effectivePalette.fg}
                  strokeWidth={hollowMode ? 1.2 : 0}
                />
              ))}
            </g>

            {/* Minute dot-bar hand */}
            <g transform={`rotate(${minAngle} 110 110)`}>
              {[22, 32, 42, 52, 62, 72, 82].map((offset, idx) => (
                <circle
                  key={`m-${idx}`}
                  cx={110}
                  cy={110 - offset}
                  r={config.dotDensity === 'fine' ? 2.2 : 2.7}
                  fill={hollowMode ? 'none' : effectivePalette.fg}
                  stroke={effectivePalette.fg}
                  strokeWidth={hollowMode ? 1 : 0}
                />
              ))}
            </g>

            {/* Seconds micro hand */}
            {!isAod && (
              <g transform={`rotate(${secAngle} 110 110)`}>
                <line
                  x1={110}
                  y1={124}
                  x2={110}
                  y2={22}
                  stroke={accentColor}
                  strokeWidth={1.25}
                  strokeDasharray="2 3"
                  opacity={0.95}
                />
              </g>
            )}

            {/* Center jewel dot */}
            <circle cx={110} cy={110} r={5} fill={effectivePalette.bg} stroke={effectivePalette.fg} strokeWidth={2} />
            <circle cx={110} cy={110} r={2} fill={accentColor} />
          </svg>

          {/* Compact digital anchor inside analog dial */}
          <span
            className="font-mono-tabular pointer-events-none absolute bottom-[58px] text-[10px] tracking-[0.16em]"
            style={{ color: effectivePalette.muted }}
          >
            {hh}:{mm}
          </span>
        </div>
      );
    }

    // Default: crisp geometric SVG dot-matrix clock ("dot-matrix")
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-1">
          <DotMatrixString
            value={`${hh}:${mm}`}
            color={effectivePalette.fg}
            ghostColor={effectivePalette.track}
            shape={config.dotShape}
            density={config.dotDensity}
            hollow={hollowMode}
            cellPitch={8.2}
            charGap={8}
            colonBlinkDim={colonBlink}
            accentColonColor={config.useSignalAccent ? effectivePalette.accent : undefined}
            className="h-[58px] w-auto"
          />
        </div>
        <div
          className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.18em]"
          style={{ color: effectivePalette.muted }}
        >
          <span>{weekday}</span>
          <span aria-hidden="true">·</span>
          <span>
            {dayNum} {monthLabel}
          </span>
          {config.timeFormat === '12h' && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: accentColor }}>{isPm ? 'PM' : 'AM'}</span>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative overflow-hidden rounded-full select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: effectivePalette.bg,
        transition: 'background-color 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Scaled canonical 360x360 watch face coordinate system */}
      <div
        className="relative origin-top-left"
        style={{
          width: 360,
          height: 360,
          transform: `scale(${scaleFactor})`,
        }}
      >
        {/* Inner ambient grain for E-Ink paper tactility */}
        {!isAod && config.paperGrain > 0 && (
          <div
            className={`pointer-events-none absolute inset-0 ${
              effectivePalette.isLight ? 'eink-grain-light' : 'eink-grain'
            }`}
            style={{ opacity: (config.paperGrain / 100) * 0.9 }}
          />
        )}

        {renderGridBackdrop()}

        {/* Pixel-shift safe container for burn-in protection in AOD */}
        <div
          className="relative h-full w-full transition-all duration-300"
          style={{
            opacity: aodOpacity,
            transform: isCustomize
              ? 'scale(0.84)'
              : isAod && config.aodPixelShift
                ? `translate(${pixelShiftOffset.x}px, ${pixelShiftOffset.y}px)`
                : 'translate(0px, 0px)',
          }}
        >
          {renderPerimeterRing()}

          {/* Center time */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {renderCenterTime()}
          </div>

          {/* 4 One UI 9 Complication Slots */}
          {config.dialStyle !== 'stacked-paper' ? (
            <>
              {renderSlotButton('top', {
                top: 40,
                left: '50%',
                transform: 'translateX(-50%)',
                minWidth: 108,
                minHeight: 42,
              })}
              {renderSlotButton('bottom', {
                bottom: 40,
                left: '50%',
                transform: 'translateX(-50%)',
                minWidth: 120,
                minHeight: 44,
              })}
              {renderSlotButton('left', {
                left: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                minWidth: 58,
                minHeight: 54,
              })}
              {renderSlotButton('right', {
                right: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                minWidth: 58,
                minHeight: 54,
              })}
            </>
          ) : (
            <>
              {renderSlotButton('top', {
                top: 32,
                left: '50%',
                transform: 'translateX(-50%)',
                minWidth: 108,
                minHeight: 38,
              })}
              {renderSlotButton('bottom', {
                bottom: 32,
                left: '50%',
                transform: 'translateX(-50%)',
                minWidth: 120,
                minHeight: 38,
              })}
              {renderSlotButton('left', {
                left: 28,
                top: '50%',
                transform: 'translateY(-50%)',
                minWidth: 66,
                minHeight: 58,
              })}
              {renderSlotButton('right', {
                right: 28,
                top: '50%',
                transform: 'translateY(-50%)',
                minWidth: 66,
                minHeight: 58,
              })}
            </>
          )}
        </div>

        {/* One UI 9 On-Watch Customization Overlay Chrome */}
        {isCustomize && interactive && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-4">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCyclePreset?.(-1)}
                aria-label="Previous preset"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border text-xs transition-colors hover:opacity-80"
                style={{
                  borderColor: effectivePalette.muted,
                  color: effectivePalette.fg,
                  backgroundColor: effectivePalette.bg,
                }}
              >
                ‹
              </button>
              <span
                className="font-mono-tabular text-[10px] font-medium tracking-[0.16em]"
                style={{ color: effectivePalette.fg }}
              >
                CUSTOMIZE
              </span>
              <button
                type="button"
                onClick={() => onCyclePreset?.(1)}
                aria-label="Next preset"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border text-xs transition-colors hover:opacity-80"
                style={{
                  borderColor: effectivePalette.muted,
                  color: effectivePalette.fg,
                  backgroundColor: effectivePalette.bg,
                }}
              >
                ›
              </button>
            </div>

            <button
              type="button"
              onClick={onExitCustomize}
              className="pointer-events-auto cursor-pointer rounded-full px-4 py-1 text-[11px] font-semibold tracking-wide transition-transform active:scale-95"
              style={{
                backgroundColor: effectivePalette.fg,
                color: effectivePalette.bg,
              }}
            >
              Done
            </button>
          </div>
        )}

        {/* E-Ink waveform refresh pulse */}
        {config.einkRefreshFlash && refreshFlashKey > 0 && !isAod && (
          <div
            key={refreshFlashKey}
            className="animate-eink-flash pointer-events-none absolute inset-0 rounded-full"
            style={{
              backgroundColor: effectivePalette.isLight ? '#141413' : '#F4F4F0',
            }}
          />
        )}

        {/* Subtle circular sapphire edge vignette for depth */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: isAod
              ? 'inset 0 0 18px rgba(0,0,0,0.9)'
              : effectivePalette.isLight
                ? 'inset 0 0 22px rgba(0,0,0,0.12)'
                : 'inset 0 0 24px rgba(0,0,0,0.55)',
          }}
        />
      </div>
    </div>
  );
};
