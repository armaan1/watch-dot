import React from 'react';
import type { DotShape, WeatherCondition } from '../types/watch';

/**
 * 5x7 dot-matrix bitmaps for ultra-crisp Nothing-style watch digits and colon.
 * Each string row has 5 cells; '1' denotes an illuminated / inked dot.
 */
const DIGIT_MAP: Record<string, string[]> = {
  '0': [
    '01110',
    '10001',
    '10011',
    '10101',
    '11001',
    '10001',
    '01110',
  ],
  '1': [
    '00100',
    '01100',
    '00100',
    '00100',
    '00100',
    '00100',
    '01110',
  ],
  '2': [
    '01110',
    '10001',
    '00001',
    '00110',
    '01000',
    '10000',
    '11111',
  ],
  '3': [
    '01110',
    '10001',
    '00001',
    '00110',
    '00001',
    '10001',
    '01110',
  ],
  '4': [
    '00010',
    '00110',
    '01010',
    '10010',
    '11111',
    '00010',
    '00010',
  ],
  '5': [
    '11111',
    '10000',
    '11110',
    '00001',
    '00001',
    '10001',
    '01110',
  ],
  '6': [
    '00110',
    '01000',
    '10000',
    '11110',
    '10001',
    '10001',
    '01110',
  ],
  '7': [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '01000',
    '01000',
  ],
  '8': [
    '01110',
    '10001',
    '10001',
    '01110',
    '10001',
    '10001',
    '01110',
  ],
  '9': [
    '01110',
    '10001',
    '10001',
    '01111',
    '00001',
    '00010',
    '01100',
  ],
  ':': [
    '000',
    '000',
    '010',
    '000',
    '010',
    '000',
    '000',
  ],
};

function renderDotPrimitive(
  key: string,
  cx: number,
  cy: number,
  r: number,
  shape: DotShape,
  color: string,
  hollow: boolean,
  opacity = 1
) {
  const strokeWidth = hollow ? Math.max(0.7, r * 0.42) : 0;
  const fill = hollow ? 'none' : color;
  const stroke = hollow ? color : 'none';

  if (shape === 'square') {
    const s = r * 1.82;
    return (
      <rect
        key={key}
        x={cx - s / 2}
        y={cy - s / 2}
        width={s}
        height={s}
        rx={r * 0.22}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        opacity={opacity}
      />
    );
  }

  if (shape === 'diamond') {
    const d = r * 1.18;
    return (
      <polygon
        key={key}
        points={`${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        opacity={opacity}
      />
    );
  }

  if (shape === 'ring') {
    return (
      <circle
        key={key}
        cx={cx}
        cy={cy}
        r={r * 0.84}
        fill="none"
        stroke={color}
        strokeWidth={Math.max(0.75, r * (hollow ? 0.36 : 0.56))}
        opacity={opacity}
      />
    );
  }

  return (
    <circle
      key={key}
      cx={cx}
      cy={cy}
      r={r}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      opacity={opacity}
    />
  );
}

interface DotMatrixStringProps {
  value: string;
  color: string;
  ghostColor?: string;
  shape: DotShape;
  density: 'fine' | 'balanced' | 'bold';
  hollow?: boolean;
  dotScale?: number;
  cellPitch?: number;
  charGap?: number;
  colonBlinkDim?: boolean;
  className?: string;
  accentColonColor?: string;
}

/**
 * Renders any HH:MM or numeric string using genuine geometric dot-matrix primitives.
 */
export const DotMatrixString: React.FC<DotMatrixStringProps> = ({
  value,
  color,
  ghostColor,
  shape,
  density,
  hollow = false,
  dotScale = 1,
  cellPitch = 8,
  charGap = 10,
  colonBlinkDim = false,
  className,
  accentColonColor,
}) => {
  const radiusMap = {
    fine: cellPitch * 0.31,
    balanced: cellPitch * 0.39,
    bold: cellPitch * 0.455,
  };
  const r = radiusMap[density] * dotScale;

  let cursorX = 0;
  const rows = 7;
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    const grid = DIGIT_MAP[ch] ?? DIGIT_MAP['0'];
    const cols = grid[0].length;
    const isColon = ch === ':';

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = cursorX + col * cellPitch + cellPitch / 2;
        const cy = row * cellPitch + cellPitch / 2;
        const on = grid[row][col] === '1';

        if (on) {
          const activeColor = isColon && accentColonColor ? accentColonColor : color;
          const activeOpacity = isColon && colonBlinkDim ? 0.28 : 1;
          nodes.push(
            renderDotPrimitive(
              `${i}-${row}-${col}`,
              cx,
              cy,
              r,
              shape,
              activeColor,
              hollow,
              activeOpacity
            )
          );
        } else if (ghostColor && !isColon) {
          nodes.push(
            renderDotPrimitive(
              `g-${i}-${row}-${col}`,
              cx,
              cy,
              r * 0.56,
              shape === 'ring' ? 'circle' : shape,
              ghostColor,
              false,
              0.22
            )
          );
        }
      }
    }

    cursorX += cols * cellPitch + (i < value.length - 1 ? charGap : 0);
  }

  const totalHeight = rows * cellPitch;

  return (
    <svg
      viewBox={`0 0 ${Math.max(1, cursorX)} ${totalHeight}`}
      className={className}
      aria-label={value}
      role="img"
      shapeRendering="geometricPrecision"
    >
      {nodes}
    </svg>
  );
};

/* ---------- Small 7x7 dot-matrix icons for essential metrics ---------- */

const WEATHER_GLYPHS: Record<WeatherCondition, string[]> = {
  clear: [
    '0001000',
    '0100010',
    '0011100',
    '1011101',
    '0011100',
    '0100010',
    '0001000',
  ],
  cloudy: [
    '0000000',
    '0011100',
    '0100010',
    '1100011',
    '1000001',
    '0111110',
    '0000000',
  ],
  rain: [
    '0011100',
    '0111110',
    '1111111',
    '0000000',
    '0101010',
    '1010100',
    '0000000',
  ],
  wind: [
    '0000000',
    '1111100',
    '0000010',
    '1111111',
    '0000000',
    '1111000',
    '0000000',
  ],
  fog: [
    '0000000',
    '0111110',
    '0000000',
    '1111111',
    '0000000',
    '0111110',
    '0000000',
  ],
  night: [
    '0011100',
    '0110000',
    '1100000',
    '1100000',
    '1100010',
    '0111100',
    '0000000',
  ],
};

const HEART_GLYPH = [
  '0000000',
  '0110110',
  '1111111',
  '1111111',
  '0111110',
  '0011100',
  '0001000',
];

const STEPS_GLYPH = [
  '0110000',
  '0110000',
  '0010110',
  '0100110',
  '0110010',
  '0110100',
  '0000110',
];

const BATTERY_GLYPH = [
  '0000000',
  '1111110',
  '1000011',
  '1011011',
  '1000011',
  '1111110',
  '0000000',
];

const UV_GLYPH = [
  '0001000',
  '0011100',
  '0111110',
  '0000000',
  '1010101',
  '0001000',
  '0100010',
];

const DROP_GLYPH = [
  '0001000',
  '0011100',
  '0111110',
  '1110111',
  '1110011',
  '0111110',
  '0011100',
];

const FLAME_GLYPH = [
  '0001000',
  '0011000',
  '0111010',
  '1101111',
  '1100011',
  '0111110',
  '0011100',
];

const MOON_GLYPH = [
  '0011100',
  '0110000',
  '1100000',
  '1100000',
  '1100010',
  '0111100',
  '0000000',
];

const DATE_GLYPH = [
  '0100010',
  '1111111',
  '1000001',
  '1010101',
  '1000001',
  '1010001',
  '1111111',
];

interface DotGlyphProps {
  grid: string[];
  color: string;
  shape?: DotShape;
  hollow?: boolean;
  size?: number;
  className?: string;
}

const DotGlyphBase: React.FC<DotGlyphProps> = ({
  grid,
  color,
  shape = 'circle',
  hollow = false,
  size = 16,
  className,
}) => {
  const pitch = 4;
  const r = 1.48;
  const nodes: React.ReactNode[] = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === '1') {
        nodes.push(
          renderDotPrimitive(
            `${row}-${col}`,
            col * pitch + pitch / 2,
            row * pitch + pitch / 2,
            r,
            shape,
            color,
            hollow,
            1
          )
        );
      }
    }
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid[0].length * pitch} ${grid.length * pitch}`}
      className={className}
      aria-hidden="true"
    >
      {nodes}
    </svg>
  );
};

export const DotWeatherIcon: React.FC<{
  condition: WeatherCondition;
  color: string;
  shape?: DotShape;
  hollow?: boolean;
  size?: number;
}> = ({ condition, color, shape, hollow, size = 18 }) => (
  <DotGlyphBase
    grid={WEATHER_GLYPHS[condition]}
    color={color}
    shape={shape}
    hollow={hollow}
    size={size}
  />
);

export const DotMetricIcon: React.FC<{
  type: 'heart' | 'steps' | 'battery' | 'uv' | 'humidity' | 'calories' | 'sleep' | 'date';
  color: string;
  shape?: DotShape;
  hollow?: boolean;
  size?: number;
  className?: string;
}> = ({ type, color, shape, hollow, size = 15, className }) => {
  const map = {
    heart: HEART_GLYPH,
    steps: STEPS_GLYPH,
    battery: BATTERY_GLYPH,
    uv: UV_GLYPH,
    humidity: DROP_GLYPH,
    calories: FLAME_GLYPH,
    sleep: MOON_GLYPH,
    date: DATE_GLYPH,
  };
  return (
    <DotGlyphBase
      grid={map[type]}
      color={color}
      shape={shape}
      hollow={hollow}
      size={size}
      className={className}
    />
  );
};
