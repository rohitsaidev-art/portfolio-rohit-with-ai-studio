import { useId, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { FlowerConfig, LeafShape } from '../../utils/flowerGardenStore';
import { EASE_APPLE } from '../../utils/motion';

interface FlowerSvgProps {
  config: FlowerConfig;
  /** Target display width in px */
  size?: number;
  showStem?: boolean;
  stemCurve?: number;
  tiltDeg?: number;
  /** Runs the choreographed stem → leaves → petals → centre growth sequence */
  animateGrowth?: boolean;
  className?: string;
}

const STEM_HEIGHT_MAP: Record<number, number> = {
  1: 56,
  2: 76,
  3: 96,
  4: 118,
  5: 138,
};

const HEAD_SCALE_MAP: Record<FlowerConfig['headSize'], number> = {
  compact: 0.84,
  medium: 1,
  large: 1.15,
};

function buildPetalPath(
  template: FlowerConfig['template'],
  shape: FlowerConfig['petalShape'],
  length: number,
  width: number,
): string {
  const isPointed = shape === 'pointed';

  if (template === 'cosmos') {
    const w = width * 0.76;
    if (isPointed) {
      return `M 0,0 C ${-w * 0.85},${-length * 0.34} ${-w * 0.48},${-length * 0.82} 0,${-length} C ${w * 0.48},${-length * 0.82} ${w * 0.85},${-length * 0.34} 0,0 Z`;
    }
    return `M 0,0 C ${-w * 0.88},${-length * 0.38} ${-w * 0.94},${-length * 0.95} 0,${-length} C ${w * 0.94},${-length * 0.95} ${w * 0.88},${-length * 0.38} 0,0 Z`;
  }

  if (template === 'tulip') {
    const w = width * 0.92;
    if (isPointed) {
      return `M 0,0 C ${-w * 1.04},${-length * 0.34} ${-w * 0.56},${-length * 0.84} 0,${-length * 1.06} C ${w * 0.56},${-length * 0.84} ${w * 1.04},${-length * 0.34} 0,0 Z`;
    }
    return `M 0,0 C ${-w * 1.02},${-length * 0.4} ${-w * 0.86},${-length * 0.94} 0,${-length} C ${w * 0.86},${-length * 0.94} ${w * 1.02},${-length * 0.4} 0,0 Z`;
  }

  if (template === 'dahlia') {
    const w = width * 0.64;
    if (isPointed) {
      return `M 0,0 C ${-w * 0.95},${-length * 0.3} ${-w * 0.44},${-length * 0.82} 0,${-length} C ${w * 0.44},${-length * 0.82} ${w * 0.95},${-length * 0.3} 0,0 Z`;
    }
    return `M 0,0 C ${-w},${-length * 0.36} ${-w * 0.8},${-length * 0.94} 0,${-length} C ${w * 0.8},${-length * 0.94} ${w},${-length * 0.36} 0,0 Z`;
  }

  if (template === 'blossom') {
    const w = width * 1.05;
    if (isPointed) {
      return `M 0,0 C ${-w * 0.98},${-length * 0.3} ${-w * 0.62},${-length * 0.8} 0,${-length} C ${w * 0.62},${-length * 0.8} ${w * 0.98},${-length * 0.3} 0,0 Z`;
    }
    return `M 0,0 C ${-w * 1.08},${-length * 0.32} ${-w * 1.05},${-length * 0.96} 0,${-length} C ${w * 1.05},${-length * 0.96} ${w * 1.08},${-length * 0.32} 0,0 Z`;
  }

  // Daisy (default): clean soft rounded or pointed petals
  const w = width * 0.96;
  if (isPointed) {
    return `M 0,0 C ${-w * 0.94},${-length * 0.32} ${-w * 0.56},${-length * 0.82} 0,${-length} C ${w * 0.56},${-length * 0.82} ${w * 0.94},${-length * 0.32} 0,0 Z`;
  }
  return `M 0,0 C ${-w * 0.98},${-length * 0.34} ${-w * 1.04},${-length * 0.96} 0,${-length} C ${w * 1.04},${-length * 0.96} ${w * 0.98},${-length * 0.34} 0,0 Z`;
}

function buildLeafPath(shape: LeafShape, side: 'left' | 'right'): string {
  const dir = side === 'left' ? -1 : 1;
  if (shape === 'lance') {
    return `M 0,0 C ${dir * 12},-3 ${dir * 23},-14 ${dir * 22},-24 C ${dir * 11},-20 ${dir * 3},-10 0,0 Z`;
  }
  if (shape === 'heart') {
    return `M 0,0 C ${dir * 15},2 ${dir * 24},-10 ${dir * 16},-19 C ${dir * 11},-23 ${dir * 6},-18 ${dir * 4},-16 C ${dir * 1},-12 0,-5 0,0 Z`;
  }
  // Oval (default)
  return `M 0,0 C ${dir * 14},-2 ${dir * 22},-15 ${dir * 10},-22 C ${dir * 2},-16 0,-7 0,0 Z`;
}

/**
 * Reusable, parameter-driven geometric SVG flower renderer.
 * Supports solid & gradient fills, 3–12 petals, rounded/pointed tips,
 * dynamic stem heights, 0–2 leaves with adjustable shapes, and choreographed growth.
 */
export function FlowerSvg({
  config,
  size = 110,
  showStem = false,
  stemCurve = 0,
  tiltDeg = 0,
  animateGrowth = false,
  className = '',
}: FlowerSvgProps) {
  const prefersReducedMotion = useReducedMotion();
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-z0-9]/gi, '');
  const gradId = `fg-${uid}`;
  const innerGradId = `fgi-${uid}`;

  const {
    template,
    petalCount,
    petalShape,
    colorMode,
    primaryColor,
    secondaryColor,
    centerColor,
    stemLevel,
    leafCount,
    centerStyle,
    headSize,
    leafShape,
  } = config;

  const clampedPetals = Math.max(3, Math.min(12, Math.round(petalCount)));
  const stemHeight = STEM_HEIGHT_MAP[Math.max(1, Math.min(5, Math.round(stemLevel)))] ?? 96;
  const headScale = HEAD_SCALE_MAP[headSize] ?? 1;

  const geometry = useMemo(() => {
    const outerRadius = template === 'cosmos' ? 39 : template === 'tulip' ? 38 : 36;
    const baseWidth = Math.max(11.5, Math.min(25, (124 / clampedPetals) * 0.92));
    const outerPath = buildPetalPath(template, petalShape, outerRadius, baseWidth);

    const hasInnerRing = template === 'dahlia' || template === 'tulip';
    const innerPath = hasInnerRing
      ? buildPetalPath(
          template,
          petalShape,
          outerRadius * (template === 'dahlia' ? 0.72 : 0.78),
          baseWidth * 0.84,
        )
      : '';

    const outerAngles = Array.from({ length: clampedPetals }, (_, idx) => {
      if (template === 'tulip') {
        const spread = Math.min(110, 48 + clampedPetals * 8);
        const step = clampedPetals > 1 ? spread / (clampedPetals - 1) : 0;
        return -spread / 2 + idx * step;
      }
      return (360 / clampedPetals) * idx;
    });

    const innerAngles = hasInnerRing
      ? outerAngles.map((a) =>
          template === 'tulip' ? a * 0.56 : a + 180 / clampedPetals,
        )
      : [];

    const stamenCount = 10;
    const stamens = Array.from({ length: stamenCount }, (_, i) => {
      const rad = ((Math.PI * 2) / stamenCount) * i;
      return {
        x: Math.cos(rad) * 11,
        y: Math.sin(rad) * 11,
      };
    });

    return {
      outerPath,
      innerPath,
      outerAngles,
      innerAngles,
      hasInnerRing,
      stamens,
    };
  }, [template, clampedPetals, petalShape]);

  const headPad = 50;
  const totalHeight = showStem ? headPad * 2 + stemHeight : headPad * 2;
  const viewBoxW = headPad * 2 + 16;
  const cx = viewBoxW / 2;
  const cy = headPad + 2;
  const groundY = totalHeight - 2;
  const stemStartY = cy + 6;
  const stemMidY = (stemStartY + groundY) * 0.52;
  const leafAnchorY = stemStartY + (groundY - stemStartY) * 0.54;
  const leafOffsetX = stemCurve * 0.46;

  const aspect = totalHeight / viewBoxW;
  const renderWidth = size;
  const renderHeight = Math.round(size * aspect);

  const petalFill = colorMode === 'gradient' ? `url(#${gradId})` : primaryColor;
  const innerPetalFill =
    colorMode === 'gradient' ? `url(#${innerGradId})` : primaryColor;

  const shouldAnimate = animateGrowth && !prefersReducedMotion;
  const leftLeafPath = buildLeafPath(leafShape, 'left');
  const rightLeafPath = buildLeafPath(leafShape, 'right');

  return (
    <svg
      width={renderWidth}
      height={renderHeight}
      viewBox={`0 0 ${viewBoxW} ${totalHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="-40"
          x2="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={secondaryColor} />
          <stop offset="100%" stopColor={primaryColor} />
        </linearGradient>
        <linearGradient
          id={innerGradId}
          x1="0"
          y1="-30"
          x2="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {showStem && (
        <g>
          {/* 1. Stem grows smoothly upward from groundY -> stemStartY */}
          <motion.path
            d={`M ${cx} ${groundY} Q ${cx + stemCurve} ${stemMidY} ${cx} ${stemStartY}`}
            stroke="#5D7D60"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            initial={shouldAnimate ? { pathLength: 0, opacity: 0.25 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              shouldAnimate
                ? { duration: 0.46, delay: 0.14, ease: EASE_APPLE }
                : { duration: 0 }
            }
          />

          {/* 2. Leaves gently unfold after stem reaches mid-height */}
          {leafCount >= 1 && (
            <g transform={`translate(${cx + leafOffsetX}, ${leafAnchorY})`}>
              <motion.path
                d={leftLeafPath}
                fill="#678A6A"
                initial={
                  shouldAnimate
                    ? { opacity: 0, scale: 0.25, rotate: 12 }
                    : false
                }
                animate={{ opacity: 0.94, scale: 1, rotate: 0 }}
                transition={
                  shouldAnimate
                    ? { duration: 0.38, delay: 0.42, ease: EASE_APPLE }
                    : { duration: 0 }
                }
                style={{ transformOrigin: '0px 0px' }}
              />
            </g>
          )}

          {leafCount >= 2 && (
            <g transform={`translate(${cx + leafOffsetX}, ${leafAnchorY + 9})`}>
              <motion.path
                d={rightLeafPath}
                fill="#57765A"
                initial={
                  shouldAnimate
                    ? { opacity: 0, scale: 0.25, rotate: -12 }
                    : false
                }
                animate={{ opacity: 0.9, scale: 1, rotate: 0 }}
                transition={
                  shouldAnimate
                    ? { duration: 0.38, delay: 0.5, ease: EASE_APPLE }
                    : { duration: 0 }
                }
                style={{ transformOrigin: '0px 0px' }}
              />
            </g>
          )}
        </g>
      )}

      {/* Bloom Head */}
      <g transform={`translate(${cx}, ${cy}) rotate(${tiltDeg}) scale(${headScale})`}>
        {/* 3. Petals gently open radially around the centre */}
        <motion.g
          initial={
            shouldAnimate
              ? { opacity: 0, scale: 0.34, rotate: -10 }
              : false
          }
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={
            shouldAnimate
              ? { duration: 0.5, delay: 0.6, ease: EASE_APPLE }
              : { duration: 0 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {geometry.outerAngles.map((angle, idx) => (
            <g key={`outer-${idx}`} transform={`rotate(${angle})`}>
              <path
                d={geometry.outerPath}
                fill={petalFill}
                stroke="rgba(0, 0, 0, 0.06)"
                strokeWidth="0.7"
              />
            </g>
          ))}

          {geometry.hasInnerRing &&
            geometry.innerAngles.map((angle, idx) => (
              <g key={`inner-${idx}`} transform={`rotate(${angle})`}>
                <path
                  d={geometry.innerPath}
                  fill={innerPetalFill}
                  stroke="rgba(255, 255, 255, 0.22)"
                  strokeWidth="0.7"
                  opacity="0.94"
                />
              </g>
            ))}
        </motion.g>

        {/* 4. Flower centre appears and settles last */}
        <motion.g
          initial={shouldAnimate ? { opacity: 0, scale: 0.55 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            shouldAnimate
              ? { duration: 0.34, delay: 0.84, ease: EASE_APPLE }
              : { duration: 0 }
          }
          style={{ transformOrigin: '0px 0px' }}
        >
          {centerStyle === 'ringed' && (
            <circle
              r="11.5"
              fill="none"
              stroke="rgba(32, 28, 24, 0.38)"
              strokeWidth="2.4"
              strokeDasharray="2.2 2.2"
            />
          )}

          {centerStyle === 'stamen' &&
            geometry.stamens.map((pos, i) => (
              <g key={`stamen-${i}`}>
                <line
                  x1="0"
                  y1="0"
                  x2={pos.x}
                  y2={pos.y}
                  stroke={centerColor}
                  strokeWidth="1"
                  opacity="0.65"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="1.5"
                  fill={centerColor}
                  opacity="0.95"
                />
              </g>
            ))}

          <circle
            r={centerStyle === 'stamen' ? 6.4 : 8.6}
            fill={centerColor}
            stroke="rgba(0, 0, 0, 0.08)"
            strokeWidth="0.75"
          />
          <circle
            cx="-2"
            cy="-2"
            r="2.4"
            fill="rgba(255, 255, 255, 0.32)"
          />
        </motion.g>
      </g>
    </svg>
  );
}
