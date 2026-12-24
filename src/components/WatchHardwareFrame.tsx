import React, { useState } from 'react';
import type { DisplayMode } from '../types/watch';

interface WatchHardwareFrameProps {
  children: React.ReactNode;
  displayMode: DisplayMode;
  onToggleAod: () => void;
  onToggleCustomize: () => void;
  onWheelCycle?: (delta: 1 | -1) => void;
  size?: number;
}

/**
 * Tactile Samsung Galaxy Watch 7 (44mm) chassis with brushed aluminum bezel,
 * sapphire crystal specular arc, ribbed silicone strap stubs, and clickable
 * Home (Active/AOD) and Back (Customize) physical side buttons.
 */
export const WatchHardwareFrame: React.FC<WatchHardwareFrameProps> = ({
  children,
  displayMode,
  onToggleAod,
  onToggleCustomize,
  onWheelCycle,
  size = 360,
}) => {
  const [pressedBtn, setPressedBtn] = useState<'home' | 'back' | null>(null);

  const outerBezel = size + 36;
  const strapWidth = Math.round(size * 0.44);

  const handlePress = (btn: 'home' | 'back', fn: () => void) => {
    setPressedBtn(btn);
    fn();
    window.setTimeout(() => setPressedBtn(null), 160);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!onWheelCycle) return;
    if (Math.abs(e.deltaY) < 12) return;
    onWheelCycle(e.deltaY > 0 ? 1 : -1);
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      onWheel={handleWheel}
    >
      {/* Top ribbed fluoroelastomer strap stub */}
      <div
        className="relative z-0 -mb-6 flex flex-col items-center overflow-hidden rounded-t-[26px]"
        style={{
          width: strapWidth,
          height: 68,
          background:
            'linear-gradient(180deg, rgba(24,24,27,0) 0%, #1d1d21 38%, #151518 100%)',
          boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.06), inset -1px 0 0 rgba(255,255,255,0.05)',
        }}
        aria-hidden="true"
      >
        <div className="mt-7 flex gap-2.5 opacity-25">
          <span className="h-6 w-[2px] rounded-full bg-white" />
          <span className="h-6 w-[2px] rounded-full bg-white" />
          <span className="h-6 w-[2px] rounded-full bg-white" />
        </div>
        {/* Subtle Galaxy Watch 7 stitched accent notch */}
        <div
          className="absolute bottom-3 h-1.5 w-8 rounded-full opacity-40"
          style={{ backgroundColor: '#52525b' }}
        />
      </div>

      {/* Main watch body + side buttons */}
      <div className="relative z-10 flex items-center justify-center">
        {/* Left aluminum lug contours */}
        <div
          className="pointer-events-none absolute -top-3 left-1/2 -z-10 -translate-x-1/2 rounded-full"
          style={{
            width: strapWidth + 28,
            height: 28,
            background: 'linear-gradient(180deg, #434349 0%, #26262a 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-3 left-1/2 -z-10 -translate-x-1/2 rounded-full"
          style={{
            width: strapWidth + 28,
            height: 28,
            background: 'linear-gradient(0deg, #3c3c42 0%, #232327 100%)',
          }}
          aria-hidden="true"
        />

        {/* Home Button (Top Right) — toggles Active / AOD */}
        <button
          type="button"
          onClick={() => handlePress('home', onToggleAod)}
          title={displayMode === 'aod' ? 'Wake watch (Active mode)' : 'Sleep watch (Always-On Display)'}
          aria-label={displayMode === 'aod' ? 'Wake watch to active mode' : 'Switch watch to Always-On Display'}
          className="group absolute z-20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
          style={{
            top: outerBezel * 0.22,
            right: -11,
            width: 18,
            height: 44,
            borderRadius: '4px 10px 10px 4px',
            background: 'linear-gradient(90deg, #2b2b30 0%, #56565f 55%, #37373e 100%)',
            boxShadow: '2px 2px 8px rgba(0,0,0,0.45)',
            transform: `rotate(-30deg) translateX(${pressedBtn === 'home' ? -2.5 : 0}px)`,
            transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Subtle Galaxy Watch 7 home key orange/red machined groove */}
          <span
            className="absolute inset-y-1.5 right-[5px] w-[2px] rounded-full opacity-80 transition-opacity group-hover:opacity-100"
            style={{ backgroundColor: '#d9483b' }}
          />
        </button>

        {/* Back / Customize Button (Bottom Right) */}
        <button
          type="button"
          onClick={() => handlePress('back', onToggleCustomize)}
          title={displayMode === 'customize' ? 'Exit Customize mode' : 'Open One UI 9 on-watch customize mode'}
          aria-label={displayMode === 'customize' ? 'Exit customize mode' : 'Enter on-watch customize mode'}
          className="group absolute z-20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
          style={{
            bottom: outerBezel * 0.22,
            right: -11,
            width: 18,
            height: 40,
            borderRadius: '4px 10px 10px 4px',
            background: 'linear-gradient(90deg, #29292e 0%, #4e4e57 55%, #34343b 100%)',
            boxShadow: '2px 4px 10px rgba(0,0,0,0.45)',
            transform: `rotate(30deg) translateX(${pressedBtn === 'back' ? -2.5 : 0}px)`,
            transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <span className="absolute inset-y-2 right-[5px] w-[1.5px] rounded-full bg-white/25" />
        </button>

        {/* Armor Aluminum Circular Chassis */}
        <div
          className="relative flex items-center justify-center rounded-full"
          style={{
            width: outerBezel,
            height: outerBezel,
            background:
              'conic-gradient(from 210deg, #3c3c42, #6f6f78 14%, #2c2c31 32%, #4a4a52 50%, #242428 68%, #63636c 86%, #3c3c42)',
            boxShadow:
              '0 32px 72px -16px rgba(0,0,0,0.62), 0 8px 24px -8px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.28)',
          }}
        >
          {/* Recessed inner matte black glass bezel */}
          <div
            className="relative flex items-center justify-center rounded-full p-[9px]"
            style={{
              background: '#050506',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.08)',
            }}
          >
            {/* Actual interactive watch face dial */}
            {children}

            {/* Ultra-subtle curved sapphire specular glass highlight */}
            <div
              className="pointer-events-none absolute inset-[9px] rounded-full"
              style={{
                background:
                  displayMode === 'aod'
                    ? 'linear-gradient(145deg, rgba(255,255,255,0.03) 0%, transparent 38%)'
                    : 'linear-gradient(142deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.02) 24%, transparent 48%)',
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Bottom ribbed fluoroelastomer strap stub */}
      <div
        className="relative z-0 -mt-6 flex flex-col items-center overflow-hidden rounded-b-[26px]"
        style={{
          width: strapWidth,
          height: 68,
          background:
            'linear-gradient(0deg, rgba(24,24,27,0) 0%, #1d1d21 38%, #151518 100%)',
          boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.06), inset -1px 0 0 rgba(255,255,255,0.05)',
        }}
        aria-hidden="true"
      >
        <div
          className="absolute top-3 h-1.5 w-8 rounded-full opacity-40"
          style={{ backgroundColor: '#52525b' }}
        />
        <div className="mb-7 mt-auto flex gap-2.5 opacity-25">
          <span className="h-6 w-[2px] rounded-full bg-white" />
          <span className="h-6 w-[2px] rounded-full bg-white" />
          <span className="h-6 w-[2px] rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
};
