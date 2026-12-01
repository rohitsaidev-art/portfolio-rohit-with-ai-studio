import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  DEFAULT_TOP_MESH_CONFIG,
  TOP_MESH_PRESETS,
  clampMeshNumber,
  hexToRgba,
  normalizeTopMeshConfig,
  type TopMeshGradientConfig,
  type TopMeshPreset,
} from '../utils/topMeshConfig';

export {
  DEFAULT_TOP_MESH_CONFIG,
  TOP_MESH_PRESETS,
  hexToRgba,
  normalizeTopMeshConfig,
  type TopMeshGradientConfig,
  type TopMeshPreset,
};

export interface TopMeshGradientProps {
  config?: Partial<TopMeshGradientConfig>;
  paused?: boolean;
  className?: string;
}

interface LobeSpec {
  id: string;
  left: string;
  top: string;
  widthPct: number;
  heightPct: number;
  colorIndex: 0 | 1 | 2 | 3;
  weight: number;
  animationName: string;
  baseDurationSec: number;
  delaySec: number;
}

/**
 * Cleanly spaced horizontal zones along the top edge so adjacent spectral hues
 * crossfade into bright secondary notes instead of piling 4 colors into mud.
 */
const LOBES: readonly LobeSpec[] = [
  {
    id: 'lobe-left',
    left: '-8%',
    top: '-44%',
    widthPct: 46,
    heightPct: 126,
    colorIndex: 0,
    weight: 1.0,
    animationName: 'top-mesh-drift-a',
    baseDurationSec: 26,
    delaySec: -3,
  },
  {
    id: 'lobe-center-left',
    left: '16%',
    top: '-50%',
    widthPct: 44,
    heightPct: 120,
    colorIndex: 1,
    weight: 0.94,
    animationName: 'top-mesh-drift-b',
    baseDurationSec: 32,
    delaySec: -9,
  },
  {
    id: 'lobe-center-right',
    left: '40%',
    top: '-46%',
    widthPct: 44,
    heightPct: 122,
    colorIndex: 2,
    weight: 0.96,
    animationName: 'top-mesh-drift-c',
    baseDurationSec: 29,
    delaySec: -6,
  },
  {
    id: 'lobe-right',
    left: '64%',
    top: '-44%',
    widthPct: 46,
    heightPct: 126,
    colorIndex: 3,
    weight: 0.98,
    animationName: 'top-mesh-drift-d',
    baseDurationSec: 35,
    delaySec: -14,
  },
];

/**
 * TopMeshGradient renders a luminous, GPU-composited chromatic wash anchored
 * strictly along the top edge of light editorial surfaces. Avoids dulling gray
 * overlay noise or full-width average backdrops so white backgrounds stay crisp.
 */
export function TopMeshGradient({
  config: partialConfig,
  paused = false,
  className = '',
}: TopMeshGradientProps) {
  const prefersReducedMotion = useReducedMotion();
  const cfg = normalizeTopMeshConfig(partialConfig);

  const isStatic = Boolean(prefersReducedMotion) || paused || cfg.speed <= 0.01;
  const speedScale = Math.max(0.2, cfg.speed);

  const fadeStartPct = Math.round(clampMeshNumber(cfg.fadePoint * 0.4, 0.14, 0.44) * 100);
  const fadeMidPct = Math.round(clampMeshNumber(cfg.fadePoint * 0.76, 0.36, 0.76) * 100);
  const fadeEndPct = Math.round(
    clampMeshNumber(cfg.fadePoint + (1 - cfg.fadePoint) * 0.55, 0.65, 1) * 100,
  );

  const maskGradient = `linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.85) ${fadeStartPct}%, rgba(0, 0, 0, 0.3) ${fadeMidPct}%, rgba(0, 0, 0, 0) ${fadeEndPct}%)`;

  const containerStyle: CSSProperties = {
    height: `${cfg.heightPx}px`,
    maskImage: maskGradient,
    WebkitMaskImage: maskGradient,
  };

  return (
    <div
      aria-hidden="true"
      className={`top-mesh-gradient pointer-events-none absolute inset-x-0 top-0 z-0 select-none overflow-hidden ${className}`}
      style={containerStyle}
    >
      {/* Four clean spectral lobes (compositor transform only, zero muddy linear veil) */}
      {LOBES.map((lobe) => {
        const hex = cfg.colors[lobe.colorIndex];
        const peakAlpha = clampMeshNumber(cfg.intensity * lobe.weight, 0, 0.65);
        const s1 = peakAlpha * 0.72;
        const s2 = peakAlpha * 0.36;
        const s3 = peakAlpha * 0.11;
        const durationSec = (lobe.baseDurationSec / speedScale).toFixed(2);

        const lobeStyle: CSSProperties = {
          left: lobe.left,
          top: lobe.top,
          width: `${Math.round(lobe.widthPct * cfg.spread)}%`,
          height: `${Math.round(lobe.heightPct * Math.min(1.24, 0.72 + cfg.spread * 0.28))}%`,
          backgroundImage: `radial-gradient(closest-side at 50% 50%, ${hexToRgba(hex, peakAlpha, cfg.chroma)} 0%, ${hexToRgba(hex, s1, cfg.chroma)} 24%, ${hexToRgba(hex, s2, cfg.chroma)} 50%, ${hexToRgba(hex, s3, cfg.chroma)} 74%, ${hexToRgba(hex, 0, cfg.chroma)} 100%)`,
          animationName: lobe.animationName,
          animationDuration: `${durationSec}s`,
          animationDelay: `${lobe.delaySec}s`,
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
          animationDirection: 'alternate',
          animationPlayState: isStatic ? 'paused' : 'running',
        };

        return (
          <div
            key={lobe.id}
            className="top-mesh-lobe absolute will-change-transform"
            style={lobeStyle}
          />
        );
      })}
    </div>
  );
}

export default TopMeshGradient;
