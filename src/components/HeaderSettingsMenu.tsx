import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Monitor, MoonStar, SlidersHorizontal, Sun } from 'lucide-react';
import { setAppearanceMode, type AppearanceMode } from '../utils/appearance';
import { useAppearanceMode, useResolvedTheme } from '../utils/useAppearance';
import { setColorTheme, type ColorTheme } from '../utils/colorTheme';
import { useColorTheme } from '../utils/useColorTheme';
import { playTick, setSoundEnabled } from '../utils/soundEngine';
import { useSoundEnabled } from '../utils/useSoundEnabled';
import { AppleTooltip } from './AppleTooltip';
import { AnimatedMuteIcon } from './icons/MuteToggle';
import {
  AnimatedMonitorIcon,
  AnimatedMoonStarIcon,
  AnimatedSlidersIcon,
  AnimatedSunIcon,
} from './icons/AnimatedLucide';

type PaletteChoice = ColorTheme | 'black';

const APPEARANCE_OPTIONS: readonly {
  id: AppearanceMode;
  label: string;
  ariaLabel: string;
  icon: typeof Sun;
  KubaiIcon: typeof AnimatedSunIcon;
}[] = [
  { id: 'light', label: 'Light', ariaLabel: 'Light appearance', icon: Sun, KubaiIcon: AnimatedSunIcon },
  { id: 'dark', label: 'Dark', ariaLabel: 'Dark appearance', icon: MoonStar, KubaiIcon: AnimatedMoonStarIcon },
  { id: 'system', label: 'System', ariaLabel: 'System appearance', icon: Monitor, KubaiIcon: AnimatedMonitorIcon },
];

const PALETTE_OPTIONS: readonly {
  id: PaletteChoice;
  label: string;
  ariaLabel: string;
  swatch: string;
}[] = [
  { id: 'apple', label: 'Neutral', ariaLabel: 'Neutral light theme', swatch: '#0071e3' },
  { id: 'warm', label: 'Warm', ariaLabel: 'Warm light theme', swatch: '#c07a52' },
  { id: 'cool', label: 'Cool', ariaLabel: 'Cool light theme', swatch: '#6b7c99' },
  { id: 'black', label: 'Black', ariaLabel: 'Black dark theme', swatch: '#141416' },
];

const EASE_POPOVER = [0.22, 1, 0.36, 1] as const;

interface HeaderSettingsMenuProps {
  /** Compact 32px desktop icon vs. 44px mobile touch target */
  size?: 'desktop' | 'mobile';
  /** Apply standalone frosted blur surface when rendered without a bar backdrop */
  floatingGlass?: boolean;
  /** Optional callback fired when the settings popover opens */
  onOpen?: () => void;
  /** Match V2 sharper corners, flat hairline surface, and rectangular sliding #F5F5F5 control */
  v2Mode?: boolean;
}

/**
 * Unified header settings trigger & origin-aware popover combining:
 * - Appearance (Light / Dark / System)
 * - Color Theme (Neutral / Warm / Cool / Black) with automatic Dark/Light sync
 * - UI Sounds (Mute / Unmute with animated speaker & slash choreography)
 */
export function HeaderSettingsMenu({
  size = 'desktop',
  floatingGlass = false,
  onOpen,
  v2Mode = false,
}: HeaderSettingsMenuProps) {
  const appearanceMode = useAppearanceMode();
  const resolvedTheme = useResolvedTheme();
  const colorTheme = useColorTheme();
  const soundEnabled = useSoundEnabled();
  const prefersReducedMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hoveredAppearance, setHoveredAppearance] = useState<AppearanceMode | null>(null);
  const [showVariantControls, setShowVariantControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('portfolio_show_variant_controls') !== 'false';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.variantControls = showVariantControls ? 'show' : 'hide';
    try {
      window.localStorage.setItem('portfolio_show_variant_controls', String(showVariantControls));
    } catch {
      // Ignore storage restrictions
    }
  }, [showVariantControls]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverId = useId();
  const activeAppearanceIndex = Math.max(
    0,
    APPEARANCE_OPTIONS.findIndex((opt) => opt.id === appearanceMode),
  );
  const visualAppearanceIndex = Math.max(
    0,
    APPEARANCE_OPTIONS.findIndex((opt) => opt.id === (hoveredAppearance ?? appearanceMode)),
  );

  const activeChoice: PaletteChoice =
    resolvedTheme === 'dark' ? 'black' : colorTheme;

  const activePaletteLabel =
    PALETTE_OPTIONS.find((opt) => opt.id === activeChoice)?.label ?? 'Neutral';

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleAppearanceSelect = (mode: AppearanceMode) => {
    if (appearanceMode === mode) return;
    playTick();
    setAppearanceMode(mode, { animated: true });
  };

  const handlePaletteSelect = (choice: PaletteChoice) => {
    if (choice === 'black') {
      if (resolvedTheme === 'dark' && appearanceMode === 'dark') return;
      playTick();
      setColorTheme('apple', { animated: false });
      setAppearanceMode('dark', { animated: true });
      return;
    }

    const switchingFromDark = resolvedTheme === 'dark';
    const colorChanged = colorTheme !== choice;
    const appearanceChanged = appearanceMode !== 'light';

    if (!switchingFromDark && !colorChanged && !appearanceChanged) return;
    playTick();

    if (switchingFromDark) {
      setColorTheme(choice, { animated: false });
      setAppearanceMode('light', { animated: true });
    } else {
      if (appearanceChanged) {
        setAppearanceMode('light', { animated: false });
      }
      if (colorChanged) {
        setColorTheme(choice, { animated: true });
      }
    }
  };

  const handleSoundToggle = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playTick();
    }
  };

  const handleVariantControlsToggle = () => {
    playTick();
    setShowVariantControls((prev) => !prev);
  };

  const sizeClass = size === 'mobile' ? 'h-11 w-11' : 'h-10 w-10';
  const isHot = open || hovered;
  const spring = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 420, damping: 24, mass: 0.6 };

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => {
        playTick();
        setOpen((prev) => {
          const next = !prev;
          if (next) onOpen?.();
          return next;
        });
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setHovered(false);
      }}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-controls={popoverId}
      aria-label="Preferences"
      className={`nav-icon-btn inline-flex ${sizeClass} shrink-0 cursor-pointer items-center justify-center rounded-full border-0 transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
        floatingGlass ? 'editorial-floating-btn ' : ''
      }${
        open
          ? 'bg-[var(--apple-control-hover)] text-[var(--apple-label-primary)]'
          : 'bg-transparent text-[var(--apple-label-primary)] hover:bg-[var(--apple-control-hover)]'
      }`}
    >
      {v2Mode ? (
        <AnimatedSlidersIcon
          size={size === 'mobile' ? 18 : 17}
          strokeWidth={1.8}
          active={isHot}
        />
      ) : (
        <motion.svg
          width={size === 'mobile' ? 18 : 17}
          height={size === 'mobile' ? 18 : 17}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          aria-hidden="true"
          animate={{ scale: isHot ? 1.07 : 1 }}
          transition={spring}
        >
          <line x1="4" y1="8" x2="20" y2="8" />
          <line x1="4" y1="16" x2="20" y2="16" />
          <motion.circle
            cy="8"
            r="2.6"
            fill="var(--apple-bg)"
            animate={{ cx: isHot ? 8.5 : 15.5 }}
            transition={spring}
          />
          <motion.circle
            cy="16"
            r="2.6"
            fill="var(--apple-bg)"
            animate={{ cx: isHot ? 15.5 : 8.5 }}
            transition={spring}
          />
        </motion.svg>
      )}
    </button>
  );

  return (
    <div ref={containerRef} className="relative inline-flex items-center print:hidden">
      {size === 'desktop' ? (
        <AppleTooltip label="Preferences" placement="bottom" disabled={open}>
          {triggerButton}
        </AppleTooltip>
      ) : (
        triggerButton
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            id={popoverId}
            role="dialog"
            data-v2-cursor-ignore=""
            aria-label="Display, theme, and sound settings"
            onPointerMove={(e) => {
              if (v2Mode) e.stopPropagation();
            }}
            onMouseMove={(e) => {
              if (v2Mode) e.stopPropagation();
            }}
            onMouseEnter={(e) => {
              if (v2Mode) e.stopPropagation();
            }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -5, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.96 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.28, ease: EASE_POPOVER }
            }
            className={
              v2Mode
                ? 'absolute right-0 top-[calc(100%+10px)] z-50 w-[268px] origin-top-right rounded-[12px] border border-[#E5E5E5] bg-white p-3.5 text-left shadow-none dark:border-white/12 dark:bg-[#141416]'
                : 'apple-modal absolute right-0 top-[calc(100%+10px)] z-50 w-[268px] origin-top-right rounded-[20px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-3.5 text-left'
            }
          >
            {/* 1. Appearance: Light / Dark / System */}
            <div>
              <p className="px-0.5 text-[11px] font-medium tracking-[0.01em] text-[var(--apple-label-tertiary)]">
                Appearance
              </p>
              {v2Mode ? (
                <div
                  role="radiogroup"
                  aria-label="Appearance mode"
                  onMouseLeave={() => setHoveredAppearance(null)}
                  className="relative mt-2 grid w-full grid-cols-3 items-center gap-0.5"
                >
                  {/* Contiguous sliding #F5F5F5 hover/active rectangle matching V2 category tabs */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 'calc((100% - 4px) / 3)',
                      transform: `translate3d(calc(${visualAppearanceIndex * 100}% + ${visualAppearanceIndex * 2}px), 0, 0)`,
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 rounded-[8px] bg-[#F5F5F5] dark:bg-white/10"
                  />
                  {APPEARANCE_OPTIONS.map((option) => {
                    const isActive = appearanceMode === option.id;
                    const isHovered = hoveredAppearance === option.id;
                    const KubaiIcon = option.KubaiIcon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        aria-label={option.ariaLabel}
                        onMouseEnter={() => setHoveredAppearance(option.id)}
                        onClick={() => handleAppearanceSelect(option.id)}
                        className={`relative z-10 inline-flex h-[32px] w-full cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border-0 bg-transparent px-1.5 text-[12.5px] font-medium tracking-[-0.015em] transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                          isActive || isHovered
                            ? 'text-[#171717] dark:text-[#FAF8F6]'
                            : 'text-[#171717]/55 dark:text-[#FAF8F6]/55'
                        }`}
                      >
                        <KubaiIcon
                          size={13.5}
                          strokeWidth={1.8}
                          active={isHovered}
                          className="shrink-0"
                        />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  role="radiogroup"
                  aria-label="Appearance mode"
                  className="relative mt-2 grid w-full grid-cols-3 items-center rounded-full bg-[var(--apple-control-tonal)] p-[3px]"
                >
                  {/* Persistent GPU-composited sliding thumb — never freezes during View Transition snapshots */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 'calc((100% - 6px) / 3)',
                      transform: `translate3d(${activeAppearanceIndex * 100}%, 0, 0)`,
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="apple-pill-shadow pointer-events-none absolute bottom-[3px] left-[3px] top-[3px] rounded-full bg-[var(--apple-control-thumb)]"
                  />
                  {APPEARANCE_OPTIONS.map((option) => {
                    const isActive = appearanceMode === option.id;
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        aria-label={option.ariaLabel}
                        onClick={() => handleAppearanceSelect(option.id)}
                        className={`relative z-10 inline-flex h-[30px] w-full cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[12px] font-medium tracking-[-0.01em] transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                          isActive
                            ? 'text-[var(--apple-label-primary)]'
                            : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        <Icon size={12.5} strokeWidth={1.85} aria-hidden="true" className="shrink-0" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Theme Selector: Neutral / Warm / Cool / Black (V1 only — V2 stays pure Light/Dark/System) */}
            {!v2Mode && (
              <div className="mt-3.5 border-t border-[var(--apple-separator-subtle)] pt-3.5">
                <div className="flex items-center justify-between px-0.5">
                  <p className="text-[11px] font-medium tracking-[0.01em] text-[var(--apple-label-tertiary)]">
                    Theme
                  </p>
                  <span className="text-[11px] font-medium text-[var(--apple-label-secondary)]">
                    {activePaletteLabel}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Color theme"
                  className="mt-2 grid grid-cols-4 gap-1"
                >
                  {PALETTE_OPTIONS.map((option) => {
                    const isActive = option.id === activeChoice;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        aria-label={option.ariaLabel}
                        onClick={() => handlePaletteSelect(option.id)}
                        className={`group flex cursor-pointer flex-col items-center gap-1.5 rounded-[12px] px-1 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                          isActive
                            ? 'bg-[var(--apple-control-hover)]'
                            : 'hover:bg-[var(--apple-control-hover)]/65'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-full shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.16)] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 ${
                            isActive
                              ? ''
                              : 'ring-1 ring-black/10 dark:ring-white/15'
                          }`}
                          style={{
                            backgroundColor: option.swatch,
                            boxShadow: isActive
                              ? option.id === 'black'
                                ? 'inset 0 1px 1.5px rgba(255,255,255,0.12), 0 0 0 1.5px var(--apple-surface-elevated), 0 0 0 2.75px rgba(255, 255, 255, 0.28)'
                                : `inset 0 1px 1.5px rgba(0,0,0,0.16), 0 0 0 1.5px var(--apple-surface-elevated), 0 0 0 2.75px color-mix(in srgb, ${option.swatch} 38%, transparent)`
                              : undefined,
                          }}
                        >
                          {isActive && (
                            <span className="h-[5px] w-[5px] rounded-full bg-white shadow-[0_0.5px_1.5px_rgba(0,0,0,0.28)]" />
                          )}
                        </span>
                        <span
                          className={`text-[11px] leading-none tracking-[-0.005em] ${
                            isActive
                              ? 'font-medium text-[var(--apple-label-primary)]'
                              : 'font-normal text-[var(--apple-label-secondary)]'
                          }`}
                        >
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. UI Sounds & Decision Toggles */}
            <div
              className={
                v2Mode
                  ? 'mt-3 border-t border-[#EFEFEF] pt-2.5 dark:border-white/10'
                  : 'mt-3 border-t border-[var(--apple-separator-subtle)] pt-2.5'
              }
            >
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label={
                  soundEnabled ? 'Mute website UI sounds' : 'Unmute website UI sounds'
                }
                onClick={handleSoundToggle}
                className={
                  v2Mode
                    ? 'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-2 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#F5F5F5] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] dark:hover:bg-white/10'
                    : 'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] px-2 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[var(--apple-control-hover)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]'
                }
              >
                <span className="flex items-center gap-2.5">
                  <AnimatedMuteIcon
                    muted={!soundEnabled}
                    size={16.5}
                    strokeWidth={1.85}
                    className={
                      soundEnabled
                        ? 'text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-tertiary)]'
                    }
                  />
                  <span className="text-[13px] font-medium tracking-[-0.008em] text-[var(--apple-label-primary)]">
                    UI Sounds
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors duration-200 ${
                    v2Mode
                      ? soundEnabled
                        ? 'bg-[#171717] dark:bg-[#FAF8F6]'
                        : 'bg-[#E5E5E5] dark:bg-white/20'
                      : soundEnabled
                        ? 'bg-[var(--apple-blue)]'
                        : 'bg-[var(--apple-separator-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-[16px] w-[16px] rounded-full shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      v2Mode && soundEnabled ? 'bg-white dark:bg-[#171717]' : 'bg-white'
                    } ${soundEnabled ? 'translate-x-[18px]' : 'translate-x-[2px]'}`}
                  />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={showVariantControls}
                aria-label={
                  showVariantControls
                    ? 'Hide decision and variation controls'
                    : 'Show decision and variation controls'
                }
                onClick={handleVariantControlsToggle}
                className={
                  v2Mode
                    ? 'mt-1 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-2 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#F5F5F5] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] dark:hover:bg-white/10'
                    : 'mt-1 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] px-2 py-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[var(--apple-control-hover)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]'
                }
              >
                <span className="flex items-center gap-2.5">
                  <SlidersHorizontal
                    size={15.5}
                    strokeWidth={1.85}
                    aria-hidden="true"
                    className={
                      showVariantControls
                        ? 'text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-tertiary)]'
                    }
                  />
                  <span className="text-[13px] font-medium tracking-[-0.008em] text-[var(--apple-label-primary)]">
                    Decision Toggles
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors duration-200 ${
                    v2Mode
                      ? showVariantControls
                        ? 'bg-[#171717] dark:bg-[#FAF8F6]'
                        : 'bg-[#E5E5E5] dark:bg-white/20'
                      : showVariantControls
                        ? 'bg-[var(--apple-blue)]'
                        : 'bg-[var(--apple-separator-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-[16px] w-[16px] rounded-full shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      v2Mode && showVariantControls ? 'bg-white dark:bg-[#171717]' : 'bg-white'
                    } ${showVariantControls ? 'translate-x-[18px]' : 'translate-x-[2px]'}`}
                  />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
