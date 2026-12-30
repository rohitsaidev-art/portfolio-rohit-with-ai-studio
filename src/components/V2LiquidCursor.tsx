import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import { playTick } from '../utils/soundEngine';

export type CursorOffsetDirection =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right';

export interface CursorShadeOption {
  id: string;
  label: string;
  lightHex: string;
  darkRgba: string;
}

/** Light-mode companion shades for trailing dot (Default / Custom) */
export const CURSOR_SHADE_OPTIONS: readonly CursorShadeOption[] = [
  { id: 'whisper', label: 'Whisper', lightHex: '#F5F5F5', darkRgba: 'rgba(255, 255, 255, 0.10)' },
  { id: 'stone', label: 'Stone', lightHex: '#EBEBEB', darkRgba: 'rgba(255, 255, 255, 0.14)' },
  { id: 'pebble', label: 'Pebble', lightHex: '#E0E0E0', darkRgba: 'rgba(255, 255, 255, 0.18)' },
  { id: 'slate', label: 'Slate', lightHex: '#D4D4D8', darkRgba: 'rgba(255, 255, 255, 0.24)' },
  { id: 'graphite', label: 'Graphite', lightHex: '#A1A1AA', darkRgba: 'rgba(255, 255, 255, 0.34)' },
];

/** Tasteful darker neutral shades when V3 dot replaces the native OS pointer */
export const V3_CURSOR_SHADE_OPTIONS: readonly CursorShadeOption[] = [
  { id: 'zinc', label: 'Zinc', lightHex: '#71717A', darkRgba: 'rgba(212, 212, 216, 0.58)' },
  { id: 'charcoal', label: 'Charcoal', lightHex: '#52525B', darkRgba: 'rgba(228, 228, 231, 0.72)' },
  { id: 'iron', label: 'Iron', lightHex: '#3F3F46', darkRgba: 'rgba(244, 244, 245, 0.80)' },
  { id: 'obsidian', label: 'Obsidian', lightHex: '#27272A', darkRgba: 'rgba(250, 248, 246, 0.88)' },
  { id: 'ink', label: 'Ink', lightHex: '#171717', darkRgba: 'rgba(250, 248, 246, 0.96)' },
];

export interface V2CursorConfig {
  mode: 'default' | 'custom' | 'v3';
  size: number;
  shadeId: string;
  v3ShadeId: string;
  offset: number;
  direction: CursorOffsetDirection;
}

export const DEFAULT_V2_CURSOR: V2CursorConfig = {
  mode: 'default',
  size: 14,
  shadeId: 'pebble',
  v3ShadeId: 'charcoal',
  offset: 30,
  direction: 'bottom-right',
};

const DIRECTION_VECTORS: Record<CursorOffsetDirection, [number, number]> = {
  'top-left': [-0.707, -0.707],
  top: [0, -1],
  'top-right': [0.707, -0.707],
  left: [-1, 0],
  center: [0, 0],
  right: [1, 0],
  'bottom-left': [-0.707, 0.707],
  bottom: [0, 1],
  'bottom-right': [0.707, 0.707],
};

const DIRECTION_GRID: readonly { id: CursorOffsetDirection; label: string; symbol: string }[] = [
  { id: 'top-left', label: 'Top left', symbol: '↖' },
  { id: 'top', label: 'Top', symbol: '↑' },
  { id: 'top-right', label: 'Top right', symbol: '↗' },
  { id: 'left', label: 'Left', symbol: '←' },
  { id: 'center', label: 'Center', symbol: '•' },
  { id: 'right', label: 'Right', symbol: '→' },
  { id: 'bottom-left', label: 'Bottom left', symbol: '↙' },
  { id: 'bottom', label: 'Bottom', symbol: '↓' },
  { id: 'bottom-right', label: 'Bottom right', symbol: '↘' },
];

function getShade(cfg: V2CursorConfig): CursorShadeOption {
  if (cfg.mode === 'v3') {
    return V3_CURSOR_SHADE_OPTIONS.find((s) => s.id === cfg.v3ShadeId) ?? V3_CURSOR_SHADE_OPTIONS[1];
  }
  return CURSOR_SHADE_OPTIONS.find((s) => s.id === cfg.shadeId) ?? CURSOR_SHADE_OPTIONS[2];
}

interface V2LiquidCursorProps {
  config: V2CursorConfig;
  enabled?: boolean;
  onActiveZoneChange?: (zoneId: string | null) => void;
}

/**
 * Critically damped follow-along / primary dot cursor for V2 only.
 * - Amalgamates cleanly into exact #F5F5F5 hover pills over [data-v2-cursor-target].
 * - Morphs into a crisp labeled pill ("View case study") over [data-v2-cursor-label].
 * - Default shade: Pebble (#E0E0E0), 14px, 30px offset, Bottom-Right.
 * - V3 replaces the native OS pointer completely with tasteful darker gray shades.
 */
export function V2LiquidCursor({
  config,
  enabled = true,
  onActiveZoneChange,
}: V2LiquidCursorProps) {
  const prefersReducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef<V2CursorConfig>(config);
  configRef.current = config;
  const zoneCallbackRef = useRef(onActiveZoneChange);
  zoneCallbackRef.current = onActiveZoneChange;

  useEffect(() => {
    setMounted(true);
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointer = () => setFinePointer(mq.matches);
    syncPointer();
    mq.addEventListener('change', syncPointer);

    const syncTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      mq.removeEventListener('change', syncPointer);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!enabled || !finePointer || prefersReducedMotion || !mounted) return;
    const el = dotRef.current;
    if (!el) return;

    let pointerX = -200;
    let pointerY = -200;
    let visible = false;
    let activeTarget: HTMLElement | null = null;
    let activeZone: HTMLElement | null = null;
    let currentLabel: string | null = null;
    let lastReportedZoneId: string | null = null;
    let rafId = 0;

    const state = {
      x: -200,
      y: -200,
      w: configRef.current.size,
      h: configRef.current.size,
      r: configRef.current.size / 2,
      o: 0,
    };

    const reportZone = (zone: HTMLElement | null) => {
      const nextId = zone?.getAttribute('data-v2-cursor-zone') || null;
      if (nextId !== lastReportedZoneId) {
        lastReportedZoneId = nextId;
        zoneCallbackRef.current?.(nextId);
      }
    };

    const reportLabel = (next: string | null) => {
      if (next !== currentLabel) {
        currentLabel = next;
        setActiveLabel(next);
      }
    };

    const resolveTargetInZone = (
      x: number,
      y: number,
      zone: HTMLElement,
    ): HTMLElement | null => {
      const candidates = Array.from(
        zone.querySelectorAll<HTMLElement>('[data-v2-cursor-target]'),
      );
      if (candidates.length === 0) return null;

      for (const node of candidates) {
        const rect = node.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
          return node;
        }
      }

      let nearest: HTMLElement | null = null;
      let bestDist = Infinity;
      for (const node of candidates) {
        const rect = node.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = node;
        }
      }
      return nearest;
    };

    const findZoneAtPoint = (x: number, y: number): HTMLElement | null => {
      const elUnder = document.elementFromPoint(x, y) as HTMLElement | null;
      if (elUnder?.closest('[data-v2-cursor-ignore], [role="dialog"]')) return null;
      const directZone = elUnder?.closest<HTMLElement>('[data-v2-cursor-zone]') ?? null;
      if (directZone) return directZone;

      const pad = 4;
      const zones = document.querySelectorAll<HTMLElement>('[data-v2-cursor-zone]');
      for (const zone of zones) {
        const r = zone.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
          return zone;
        }
      }
      return null;
    };

    const updateHit = () => {
      const elUnder = document.elementFromPoint(pointerX, pointerY) as HTMLElement | null;
      const zone = findZoneAtPoint(pointerX, pointerY);
      if (zone) {
        activeZone = zone;
        activeTarget = resolveTargetInZone(pointerX, pointerY, zone);
        reportLabel(null);
      } else {
        activeZone = null;
        activeTarget = null;
        const labeledEl = elUnder?.closest<HTMLElement>('[data-v2-cursor-label]') ?? null;
        reportLabel(labeledEl?.getAttribute('data-v2-cursor-label') || null);
      }
      reportZone(activeZone);
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!visible) {
        const cfg = configRef.current;
        const isV3 = cfg.mode === 'v3';
        const [dx, dy] = isV3 ? [0, 0] : DIRECTION_VECTORS[cfg.direction];
        const off = isV3 ? 0 : cfg.offset;
        state.x = pointerX + dx * off;
        state.y = pointerY + dy * off;
        visible = true;
      }
      updateHit();
    };

    const handlePointerLeaveWindow = () => {
      visible = false;
      activeZone = null;
      activeTarget = null;
      reportZone(null);
      reportLabel(null);
    };

    const handleScroll = () => {
      if (visible) updateHit();
    };

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const cfg = configRef.current;
      const isV3 = cfg.mode === 'v3';
      const [dx, dy] = isV3 ? [0, 0] : DIRECTION_VECTORS[cfg.direction];
      const off = isV3 ? 0 : cfg.offset;
      const shade = getShade(cfg);

      let tx = pointerX + dx * off;
      let ty = pointerY + dy * off;
      let tw = cfg.size;
      let th = cfg.size;
      let tr = cfg.size / 2;
      const to = visible ? 1 : 0;

      if (currentLabel) {
        // Follow directly beneath pointer as a crisp labeled pill ("View case study")
        tx = pointerX;
        ty = pointerY + (isV3 ? 0 : 12);
        tw = Math.max(108, currentLabel.length * 6.9 + 26);
        th = 32;
        tr = 16;
        el.style.backgroundColor = isDark ? 'rgba(250, 248, 246, 0.94)' : 'rgba(23, 23, 23, 0.92)';
        el.style.mixBlendMode = 'normal';
        el.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.18)';
      } else if (activeTarget && activeTarget.isConnected) {
        const rect = activeTarget.getBoundingClientRect();
        const attrRadius = Number(activeTarget.getAttribute('data-v2-cursor-target'));
        tx = rect.left + rect.width / 2;
        ty = rect.top + rect.height / 2;
        tw = rect.width;
        th = rect.height;
        tr = Number.isFinite(attrRadius) && attrRadius > 0 ? attrRadius : 8;
        el.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.11)' : '#F5F5F5';
        el.style.mixBlendMode = isDark ? 'screen' : 'multiply';
        el.style.boxShadow = 'none';
      } else {
        el.style.backgroundColor = isDark ? shade.darkRgba : shade.lightHex;
        el.style.mixBlendMode = isDark ? 'screen' : 'multiply';
        el.style.boxShadow = 'none';
      }

      const posRate = activeTarget ? 20 : currentLabel ? 22 : isV3 ? 34 : 13;
      const sizeRate = activeTarget || currentLabel ? 19 : 17;
      const posAlpha = 1 - Math.exp(-posRate * dt);
      const sizeAlpha = 1 - Math.exp(-sizeRate * dt);
      const opAlpha = 1 - Math.exp(-18 * dt);

      state.x += (tx - state.x) * posAlpha;
      state.y += (ty - state.y) * posAlpha;
      state.w += (tw - state.w) * sizeAlpha;
      state.h += (th - state.h) * sizeAlpha;
      state.r += (tr - state.r) * sizeAlpha;
      state.o += (to - state.o) * opAlpha;

      const w = Math.max(2, state.w);
      const h = Math.max(2, state.h);
      const r = Math.max(0, Math.min(state.r, Math.min(w, h) / 2));

      el.style.width = `${w.toFixed(2)}px`;
      el.style.height = `${h.toFixed(2)}px`;
      el.style.borderRadius = `${r.toFixed(2)}px`;
      el.style.opacity = `${Math.max(0, Math.min(1, state.o)).toFixed(3)}`;
      el.style.transform = `translate3d(${(state.x - w / 2).toFixed(2)}px, ${(state.y - h / 2).toFixed(2)}px, 0)`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeaveWindow);
    window.addEventListener('scroll', handleScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeaveWindow);
      window.removeEventListener('scroll', handleScroll);
      window.cancelAnimationFrame(rafId);
      reportZone(null);
      reportLabel(null);
    };
  }, [enabled, finePointer, prefersReducedMotion, mounted, isDark]);

  if (!enabled || !finePointer || prefersReducedMotion || !mounted) {
    return null;
  }

  return createPortal(
    <div
      ref={dotRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 45,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        willChange: 'transform, width, height, border-radius, opacity',
        transition: 'background-color 160ms ease, box-shadow 160ms ease',
        opacity: 0,
      }}
    >
      <span
        style={{
          fontFamily: "'Geist', ui-sans-serif, system-ui, sans-serif",
          fontSize: '12px',
          fontWeight: 500,
          letterSpacing: '-0.015em',
          whiteSpace: 'nowrap',
          color: isDark ? '#171717' : '#FFFFFF',
          opacity: activeLabel ? 1 : 0,
          transition: 'opacity 140ms ease',
        }}
      >
        {activeLabel ?? ''}
      </span>
    </div>,
    document.body,
  );
}

interface V2CursorControlsProps {
  config: V2CursorConfig;
  onChange: (next: V2CursorConfig) => void;
}

/**
 * Subtle Default / Custom / V3 cursor control for the V2 footer.
 * Default: 14px · 30px offset · Bottom-Right · Pebble (#E0E0E0).
 */
export function V2CursorControls({ config, onChange }: V2CursorControlsProps) {
  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isV3 = config.mode === 'v3';
  const activeShades = isV3 ? V3_CURSOR_SHADE_OPTIONS : CURSOR_SHADE_OPTIONS;
  const activeShadeId = isV3 ? config.v3ShadeId : config.shadeId;

  return (
    <div ref={popoverRef} data-variant-control="" className="relative inline-flex items-center gap-1.5 text-[11px]">
      <span className="text-[#71717A] dark:text-[#9E9EA8]">Cursor</span>
      {(
        [
          ['default', 'Default'],
          ['custom', 'Custom'],
          ['v3', 'V3'],
        ] as const
      ).map(([mode, label], idx) => {
        const active = config.mode === mode;
        return (
          <span key={mode} className="inline-flex items-center gap-1.5">
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#171717]/25 dark:text-white/25">/</span>
            )}
            <button
              type="button"
              onClick={() => {
                playTick();
                if (mode === 'default') {
                  onChange({ ...DEFAULT_V2_CURSOR });
                  setOpen(false);
                } else {
                  if (config.mode !== mode) {
                    onChange({ ...config, mode });
                    setOpen(true);
                  } else {
                    setOpen((v) => !v);
                  }
                }
              }}
              aria-pressed={active}
              aria-expanded={mode === 'default' ? undefined : open && active}
              className={`cursor-pointer border-0 bg-transparent px-1 py-0.5 leading-none transition-colors ${
                active
                  ? 'font-medium text-[#171717] underline decoration-[#71717A] underline-offset-2 dark:text-[#FAF8F6]'
                  : 'text-[#71717A] hover:text-[#171717] dark:hover:text-[#FAF8F6]'
              }`}
            >
              {label}
            </button>
          </span>
        );
      })}

      {open && (config.mode === 'custom' || config.mode === 'v3') && (
        <div
          role="dialog"
          aria-label="Customize cursor"
          className="absolute bottom-[calc(100%+10px)] right-0 z-50 w-[248px] rounded-[12px] border border-[#171717]/10 bg-white p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-[#1C1C1F]"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#171717] dark:text-[#FAF8F6]">
              {isV3 ? 'V3 Primary Cursor' : 'Custom Cursor'}
            </span>
            <button
              type="button"
              onClick={() => {
                playTick();
                onChange({ ...DEFAULT_V2_CURSOR });
              }}
              className="cursor-pointer border-0 bg-transparent p-0 text-[10.5px] text-[#71717A] hover:text-[#171717] dark:hover:text-[#FAF8F6]"
            >
              Reset
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-[10.5px] text-[#52525B] dark:text-[#B4B4BC]">
                <label htmlFor="v2-cur-size">Size</label>
                <span className="tabular-nums">{config.size}px</span>
              </div>
              <input
                id="v2-cur-size"
                type="range"
                min={6}
                max={28}
                step={1}
                value={config.size}
                onChange={(e) => onChange({ ...config, size: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-[#171717] dark:accent-[#FAF8F6]"
              />
            </div>

            <div>
              <p className="mb-1.5 text-[10.5px] text-[#52525B] dark:text-[#B4B4BC]">
                {isV3 ? 'Dark Shade' : 'Shade'}
              </p>
              <div role="group" aria-label="Cursor gray shade" className="grid grid-cols-5 gap-1.5">
                {activeShades.map((shade) => {
                  const active = activeShadeId === shade.id;
                  return (
                    <button
                      key={shade.id}
                      type="button"
                      title={`${shade.label} (${shade.lightHex})`}
                      aria-label={`${shade.label} gray`}
                      aria-pressed={active}
                      onClick={() => {
                        playTick();
                        onChange(
                          isV3
                            ? { ...config, v3ShadeId: shade.id }
                            : { ...config, shadeId: shade.id },
                        );
                      }}
                      className={`flex h-7 cursor-pointer items-center justify-center rounded-[7px] border transition-colors ${
                        active
                          ? 'border-[#171717] dark:border-[#FAF8F6]'
                          : 'border-[#171717]/10 hover:border-[#171717]/35 dark:border-white/10'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: shade.lightHex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {!isV3 && (
              <>
                <div>
                  <div className="mb-1 flex justify-between text-[10.5px] text-[#52525B] dark:text-[#B4B4BC]">
                    <label htmlFor="v2-cur-offset">Offset</label>
                    <span className="tabular-nums">{config.offset}px</span>
                  </div>
                  <input
                    id="v2-cur-offset"
                    type="range"
                    min={0}
                    max={48}
                    step={1}
                    value={config.offset}
                    onChange={(e) => onChange({ ...config, offset: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer accent-[#171717] dark:accent-[#FAF8F6]"
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[10.5px] text-[#52525B] dark:text-[#B4B4BC]">
                    Direction
                  </p>
                  <div
                    role="group"
                    aria-label="Cursor offset direction"
                    className="grid grid-cols-3 gap-1"
                  >
                    {DIRECTION_GRID.map((dir) => {
                      const active = config.direction === dir.id;
                      return (
                        <button
                          key={dir.id}
                          type="button"
                          title={dir.label}
                          aria-label={dir.label}
                          aria-pressed={active}
                          onClick={() => {
                            playTick();
                            onChange({ ...config, direction: dir.id });
                          }}
                          className={`flex h-7 cursor-pointer items-center justify-center rounded-[6px] border-0 text-[12px] transition-colors ${
                            active
                              ? 'bg-[#171717] text-white dark:bg-[#FAF8F6] dark:text-[#171717]'
                              : 'bg-[#F5F5F5] text-[#52525B] hover:bg-[#EBEBEB] dark:bg-white/10 dark:text-[#B4B4BC] dark:hover:bg-white/15'
                          }`}
                        >
                          {dir.symbol}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
