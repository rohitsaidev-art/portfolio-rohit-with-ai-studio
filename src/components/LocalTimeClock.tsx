import { useEffect, useState, type ReactNode } from 'react';
import {
  getHyderabadClockSnapshot,
  type HyderabadClockSnapshot,
  type WackyDoodleId,
} from '../utils/localTime';

export type ClockTooltipStyleId =
  | 'muted-whisper'
  | 'warm-vellum'
  | 'editorial-loose'
  | 'soft-espresso'
  | 'floating-pencil';

export interface ClockTooltipPresetMeta {
  id: ClockTooltipStyleId;
  code: string;
  label: string;
  note: string;
  fontSize: string;
  letterSpacing: string;
  inkClass: string;
  surfaceClass: string;
  doodleInkClass: string;
  underlineInk?: boolean;
}

export const CLOCK_TOOLTIP_PRESETS: readonly ClockTooltipPresetMeta[] = [
  {
    id: 'muted-whisper',
    code: 'T1',
    label: 'Whisper',
    note: '14px · +0.045em · Soft muted ink',
    fontSize: '14px',
    letterSpacing: '0.045em',
    inkClass: 'text-[var(--apple-label-secondary)]',
    surfaceClass:
      'border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/95 shadow-xs',
    doodleInkClass: 'text-[var(--apple-label-tertiary)]',
  },
  {
    id: 'warm-vellum',
    code: 'T2',
    label: 'Vellum',
    note: '16px · +0.015em · Sepia paper note',
    fontSize: '16px',
    letterSpacing: '0.015em',
    inkClass: 'text-[#5b4333] dark:text-[#dccab8]',
    surfaceClass:
      'border border-[#d8cbb6]/80 bg-[#f7f0e4]/96 shadow-sm dark:border-[#493b2f] dark:bg-[#231e19]/96',
    doodleInkClass: 'text-[#9c4a2b] dark:text-[#d98c6c]',
  },
  {
    id: 'editorial-loose',
    code: 'T3',
    label: 'Airy Hand',
    note: '15px · +0.07em · Subtle slate',
    fontSize: '15px',
    letterSpacing: '0.07em',
    inkClass: 'text-[var(--apple-label-tertiary)]',
    surfaceClass:
      'border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/90 shadow-xs backdrop-blur-md',
    doodleInkClass: 'text-[var(--apple-link)]/75',
  },
  {
    id: 'soft-espresso',
    code: 'T4',
    label: 'Warm Ink',
    note: '17px · -0.01em · Soft espresso',
    fontSize: '17px',
    letterSpacing: '-0.01em',
    inkClass: 'text-[#423026]/88 dark:text-[#ebe2d8]/88',
    surfaceClass:
      'border border-[#e4dbd0] bg-[#fcfaf7]/96 shadow-sm dark:border-white/10 dark:bg-[#1e1b18]/96',
    doodleInkClass: 'text-[#b85233] dark:text-[#e07a5f]',
  },
  {
    id: 'floating-pencil',
    code: 'T5',
    label: 'Pencil Note',
    note: '15.5px · +0.03em · Borderless float',
    fontSize: '15.5px',
    letterSpacing: '0.03em',
    inkClass: 'text-[var(--apple-label-primary)]/72',
    surfaceClass:
      '!border-0 !bg-[var(--apple-bg)]/78 !shadow-none backdrop-blur-md',
    doodleInkClass: 'text-[#c24135]/80 dark:text-[#f07b70]/85',
    underlineInk: true,
  },
];

interface LocalTimeClockProps {
  variant?: 'inline' | 'card' | 'squircle-studio';
  dialStyle?: AnalogClockStyleId;
  tooltipStyle?: ClockTooltipStyleId;
  showHoverStyleSwitcher?: boolean;
}

export type AnalogClockStyleId =
  | 'obsidian-dial'
  | 'obsidian-squircle'
  | 'crisp-ring'
  | 'swiss-rail'
  | 'braun-studio'
  | 'apple-squircle'
  | 'inverted-blue'
  | 'glass-chrono'
  | 'dual-tone';

export const ANALOG_CLOCK_VARIATIONS: readonly {
  id: AnalogClockStyleId;
  code: string;
  label: string;
}[] = [
  { id: 'obsidian-dial', code: '01', label: 'Obsidian Round' },
  { id: 'obsidian-squircle', code: '02', label: 'Obsidian Squircle' },
  { id: 'crisp-ring', code: '03', label: '18px Ring' },
  { id: 'swiss-rail', code: '04', label: 'Swiss 20' },
  { id: 'braun-studio', code: '05', label: 'Braun 20' },
  { id: 'apple-squircle', code: '06', label: 'Light Squircle' },
  { id: 'inverted-blue', code: '07', label: 'Blue Fill' },
  { id: 'glass-chrono', code: '08', label: 'Chrono' },
  { id: 'dual-tone', code: '09', label: 'Dual-Tone' },
];

export function LiveAnalogClockIcon({
  hourDeg,
  minuteDeg,
  secondDeg = 0,
  size = 18,
  styleVariant = 'dual-tone',
  className = '',
}: {
  hourDeg: number;
  minuteDeg: number;
  secondDeg?: number;
  size?: number;
  styleVariant?: AnalogClockStyleId;
  className?: string;
}) {
  const cardinalTicks = [0, 90, 180, 270];
  const hourDots = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  switch (styleVariant) {
    case 'crisp-ring':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10" stroke="var(--apple-link)" strokeWidth="1.5" />
          <line x1="12" y1="12" x2="12" y2="7.2" stroke="var(--apple-label-primary)" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.4" stroke="var(--apple-link)" strokeWidth="1.35" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.1" fill="var(--apple-label-primary)" />
        </svg>
      );

    case 'swiss-rail':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10.25" fill="var(--apple-surface-elevated)" stroke="var(--apple-separator-strong)" strokeWidth="1.25" />
          {cardinalTicks.map((deg) => (
            <line key={deg} x1="12" y1="3" x2="12" y2="4.8" stroke="var(--apple-label-tertiary)" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.2" stroke="var(--apple-label-primary)" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.2" stroke="var(--apple-label-primary)" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <line x1="12" y1="13.8" x2="12" y2="3.8" stroke="#d93829" strokeWidth="0.95" strokeLinecap="round" transform={`rotate(${secondDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="#d93829" />
        </svg>
      );

    case 'braun-studio':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10.5" fill="var(--apple-bg-tertiary)" stroke="var(--apple-separator)" strokeWidth="1" />
          {hourDots.map((deg) => (
            <circle key={deg} cx="12" cy="3.3" r={deg % 90 === 0 ? '0.75' : '0.45'} fill="var(--apple-label-tertiary)" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.4" stroke="var(--apple-label-primary)" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.3" stroke="var(--apple-label-primary)" strokeWidth="1.35" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <line x1="12" y1="13.5" x2="12" y2="4" stroke="var(--apple-link)" strokeWidth="0.9" strokeLinecap="round" transform={`rotate(${secondDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.1" fill="var(--apple-link)" />
        </svg>
      );

    case 'apple-squircle':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="2" y="2" width="20" height="20" rx="6" fill="var(--apple-surface-elevated)" stroke="var(--apple-separator-strong)" strokeWidth="1.25" />
          {cardinalTicks.map((deg) => (
            <line key={deg} x1="12" y1="3.8" x2="12" y2="5.1" stroke="var(--apple-label-tertiary)" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.6" stroke="var(--apple-label-primary)" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="5" stroke="var(--apple-link)" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="var(--apple-label-primary)" />
        </svg>
      );

    case 'inverted-blue':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10.5" fill="var(--apple-link)" />
          <line x1="12" y1="12" x2="12" y2="7.2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.4" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="#ffffff" />
        </svg>
      );

    case 'obsidian-dial':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10.5" fill="#181715" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {hourDots.map((deg) => (
            <circle key={deg} cx="12" cy="3.2" r={deg % 90 === 0 ? '0.7' : '0.4'} fill="rgba(250,248,246,0.45)" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.3" stroke="#FAF8F6" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.4" stroke="#FAF8F6" strokeWidth="1.35" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <line x1="12" y1="13.8" x2="12" y2="3.8" stroke="#ef4444" strokeWidth="0.95" strokeLinecap="round" transform={`rotate(${secondDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="#ef4444" />
        </svg>
      );

    case 'obsidian-squircle':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="1.75" y="1.75" width="20.5" height="20.5" rx="6" fill="#181715" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {hourDots.map((deg) => (
            <circle key={deg} cx="12" cy="3.6" r={deg % 90 === 0 ? '0.68' : '0.38'} fill="rgba(250,248,246,0.42)" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.4" stroke="#FAF8F6" strokeWidth="2.1" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.6" stroke="#FAF8F6" strokeWidth="1.35" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <line x1="12" y1="13.7" x2="12" y2="4" stroke="#ef4444" strokeWidth="0.95" strokeLinecap="round" transform={`rotate(${secondDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="#ef4444" />
        </svg>
      );

    case 'glass-chrono':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="10.25" fill="var(--apple-surface-elevated)" stroke="var(--apple-link)" strokeOpacity="0.4" strokeWidth="1.25" />
          {cardinalTicks.map((deg) => (
            <line key={deg} x1="12" y1="3.1" x2="12" y2="4.7" stroke="var(--apple-link)" strokeOpacity="0.55" strokeWidth="1.25" strokeLinecap="round" transform={`rotate(${deg} 12 12)`} />
          ))}
          <line x1="12" y1="12" x2="12" y2="7.4" stroke="var(--apple-label-primary)" strokeWidth="2.05" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.4" stroke="var(--apple-link)" strokeWidth="1.45" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <line x1="12" y1="13.5" x2="12" y2="3.9" stroke="var(--apple-label-tertiary)" strokeWidth="0.85" strokeLinecap="round" transform={`rotate(${secondDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="var(--apple-link)" />
        </svg>
      );

    case 'dual-tone':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9.75" stroke="var(--apple-separator-strong)" strokeWidth="1.45" />
          <line x1="12" y1="12" x2="12" y2="7.2" stroke="var(--apple-label-primary)" strokeWidth="2.15" strokeLinecap="round" transform={`rotate(${hourDeg} 12 12)`} />
          <line x1="12" y1="12" x2="12" y2="4.5" stroke="var(--apple-link)" strokeWidth="1.45" strokeLinecap="round" transform={`rotate(${minuteDeg} 12 12)`} />
          <circle cx="12" cy="12" r="1.15" fill="var(--apple-link)" />
        </svg>
      );
  }
}

export function HandDrawnDoodleIcon({
  kind,
  className = '',
}: {
  kind: WackyDoodleId;
  className?: string;
}) {
  // Organic hand-sketched 1.6px strokes harmonized with Gochi Hand's brush feel
  switch (kind) {
    case 'paw':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M8.2 15.5c.4-2.1 2-3.4 3.8-3.4 1.9 0 3.4 1.3 3.7 3.4.3 1.7-1 3.1-2.5 2.7-.8-.2-1.6-.2-2.4 0-1.5.4-2.9-1-2.6-2.7Z" />
          <path d="M6.4 10.6c-.8.2-1.4-.6-1.2-1.6.2-1 .9-1.6 1.6-1.4.7.2 1.1 1 .9 2-.2.7-.6 1-1.3 1Z" />
          <path d="M10.1 8.1c-.7.1-1.2-.8-1-1.8.2-1 .8-1.7 1.5-1.6.7.1 1.1.9.9 1.9-.1.8-.6 1.4-1.4 1.5Z" />
          <path d="M14.4 8.2c-.8-.1-1.2-.8-1-1.8.2-1 .8-1.7 1.5-1.6.7.1 1.1.9.9 1.9-.2.9-.7 1.6-1.4 1.5Z" />
          <path d="M17.8 11c-.7-.2-1-.9-.8-1.9.2-.9.9-1.5 1.6-1.3.7.2 1.1 1 .8 2-.2.9-.8 1.4-1.6 1.2Z" />
        </svg>
      );

    case 'bowl':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M4.2 12.2c5.2-.5 10.4-.5 15.6 0-.4 4.2-3.3 6.8-7.8 6.8s-7.4-2.6-7.8-6.8Z" />
          <path d="M8.5 19h7" />
          <path d="M8.5 8.5c-.6-1.3.6-2.3.1-3.6" />
          <path d="M12.2 8.2c-.5-1.4.7-2.4.1-3.8" />
          <path d="M15.8 8.7c-.5-1.2.6-2.1.1-3.2" />
        </svg>
      );

    case 'moon':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M14.5 4.2a7.8 7.8 0 1 0 5.6 12.8 6.4 6.4 0 0 1-5.6-12.8Z" />
          <path d="M16.5 6h3l-2.6 2.8h2.8" />
        </svg>
      );

    case 'bolt':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M13.6 3.5L6.2 13.2h5.3l-1.3 7.3 7.6-9.8h-5.2l1-7.2Z" />
        </svg>
      );

    case 'brush':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M18.6 4.4c1 .9.7 2.5-.6 3.9l-6.4 6.5-2.6-2.5 6.3-6.6c1.3-1.3 2.5-2 3.3-1.3Z" />
          <path d="M9 12.4c-2-.3-3.6 1-3.8 2.9-.2 1.2-1 2.2-2.2 2.7 1.6 1.2 4.1 1.4 5.9-.2 1.1-1 1.3-2.6.1-3.8" />
        </svg>
      );

    case 'coffee':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M5 10.5h10.5v4.6a4.8 4.8 0 0 1-4.8 4.8H9.8A4.8 4.8 0 0 1 5 15.1v-4.6Z" />
          <path d="M15.5 11.4h1.9a2.1 2.1 0 0 1 0 4.2h-1.9" />
          <path d="M8.5 7.2c-.5-1.1.5-2 .1-3" />
          <path d="M12.2 7c-.4-1.1.6-2 .1-3.1" />
        </svg>
      );

    case 'spark':
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <path d="M12 3.2c.4 4.2 1.8 7 8 8.4-6.2 1.2-7.6 3.8-8 9.2-.4-5.4-1.8-8-8-9.2 6.2-1.4 7.6-4.2 8-8.4Z" />
        </svg>
      );
  }
}

function WackyClockTooltip({
  status,
  doodle,
  tooltipStyle = 'muted-whisper',
  placement = 'top',
  forceVisible,
  children,
}: {
  status: string;
  doodle: WackyDoodleId;
  tooltipStyle?: ClockTooltipStyleId;
  placement?: 'top' | 'right';
  forceVisible?: boolean;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const preset =
    CLOCK_TOOLTIP_PRESETS.find((p) => p.id === tooltipStyle) ??
    CLOCK_TOOLTIP_PRESETS[0];
  const isShown = forceVisible ?? visible;

  return (
    <span
      className="relative inline-flex items-center"
      tabIndex={0}
      aria-label={`Hyderabad status: ${status}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      <span
        role="tooltip"
        data-placement={placement}
        data-visible={isShown ? 'true' : 'false'}
        className={`apple-tooltip !inline-flex !items-center !gap-2 !px-3 !py-1.5 !whitespace-nowrap ${preset.surfaceClass} ${preset.inkClass}`}
        style={{
          fontFamily: "'Gochi Hand', cursive",
          fontSize: preset.fontSize,
          fontWeight: 400,
          letterSpacing: preset.letterSpacing,
          lineHeight: 1.15,
        }}
      >
        <span
          className={
            isShown
              ? 'inline-flex shrink-0 animate-[clock-doodle-bob_1.4s_ease-in-out_infinite_alternate] motion-reduce:animate-none'
              : 'inline-flex shrink-0'
          }
        >
          <HandDrawnDoodleIcon kind={doodle} className={`shrink-0 ${preset.doodleInkClass}`} />
        </span>
        <span
          className={
            preset.underlineInk
              ? 'underline decoration-wavy decoration-[var(--apple-separator-strong)] underline-offset-4'
              : undefined
          }
        >
          {status}
        </span>
      </span>
    </span>
  );
}

/**
 * Real-time Hyderabad Local Clock (IST · Asia/Kolkata, UTC+5:30) (P2.10).
 */
export function LocalTimeClock({
  variant = 'inline',
  dialStyle = 'obsidian-squircle',
  tooltipStyle = 'muted-whisper',
  showHoverStyleSwitcher = false,
}: LocalTimeClockProps) {
  const [snapshot, setSnapshot] = useState<HyderabadClockSnapshot>(() =>
    getHyderabadClockSnapshot(),
  );
  const [selectedHoverStyle, setSelectedHoverStyle] =
    useState<ClockTooltipStyleId>(tooltipStyle);
  const [hoveredPreviewId, setHoveredPreviewId] =
    useState<ClockTooltipStyleId | null>(null);

  useEffect(() => {
    setSelectedHoverStyle(tooltipStyle);
  }, [tooltipStyle]);

  useEffect(() => {
    const update = () => setSnapshot(getHyderabadClockSnapshot(new Date()));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  if (variant === 'squircle-studio') {
    const activeStyle = hoveredPreviewId ?? selectedHoverStyle;
    return (
      <div className="space-y-2">
        <WackyClockTooltip
          status={snapshot.wackyStatus}
          doodle={snapshot.wackyDoodle}
          tooltipStyle={activeStyle}
          placement="right"
        >
          <div className="inline-flex items-center gap-3 rounded-[16px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/75 px-3.5 py-2 shadow-2xs backdrop-blur-md">
            <LiveAnalogClockIcon
              hourDeg={snapshot.hourDeg}
              minuteDeg={snapshot.minuteDeg}
              secondDeg={snapshot.secondDeg}
              size={30}
              styleVariant="obsidian-squircle"
              className="shrink-0 cursor-default drop-shadow-[0_1px_2px_rgba(0,0,0,0.14)]"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-medium tracking-[0.02em] text-[var(--apple-label-tertiary)]">
                Hyderabad · IST
              </span>
              <span className="mt-0.5 tabular-nums text-[14px] font-semibold tracking-[-0.015em] text-[var(--apple-label-primary)]">
                {snapshot.timeString}
              </span>
            </div>
          </div>
        </WackyClockTooltip>

        {/* 5 interactive Gochi Hand hover-state iterations (shown in Component Library) */}
        {showHoverStyleSwitcher && (
          <div
            role="group"
            aria-label="Hover tooltip style iterations"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
              Hover styles:
            </span>
            {CLOCK_TOOLTIP_PRESETS.map((preset) => {
              const selected = selectedHoverStyle === preset.id;
              const previewing = hoveredPreviewId === preset.id;
              return (
                <WackyClockTooltip
                  key={preset.id}
                  status={snapshot.wackyStatus}
                  doodle={snapshot.wackyDoodle}
                  tooltipStyle={preset.id}
                  forceVisible={previewing}
                >
                  <button
                    type="button"
                    aria-pressed={selected}
                    onMouseEnter={() => setHoveredPreviewId(preset.id)}
                    onMouseLeave={() => setHoveredPreviewId(null)}
                    onFocus={() => setHoveredPreviewId(preset.id)}
                    onBlur={() => setHoveredPreviewId(null)}
                    onClick={() => setSelectedHoverStyle(preset.id)}
                    className={`cursor-pointer rounded-full border px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 ${
                      selected
                        ? 'border-[var(--apple-blue)]/50 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                        : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/70 text-[var(--apple-label-tertiary)] hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {preset.code} · {preset.label}
                  </button>
                </WackyClockTooltip>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-[16px] bg-[var(--apple-bg-secondary)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <WackyClockTooltip
            status={snapshot.wackyStatus}
            doodle={snapshot.wackyDoodle}
            tooltipStyle={selectedHoverStyle}
          >
            <LiveAnalogClockIcon
              hourDeg={snapshot.hourDeg}
              minuteDeg={snapshot.minuteDeg}
              secondDeg={snapshot.secondDeg}
              size={28}
              styleVariant={dialStyle}
              className="shrink-0 cursor-default"
            />
          </WackyClockTooltip>
          <div>
            <p className="text-[12px] font-medium text-[var(--apple-label-primary)]">
              Hyderabad local time
            </p>
            <p className="text-[11.5px] text-[var(--apple-label-tertiary)]">
              {snapshot.dateString} · {snapshot.timezoneLabel}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="tabular-nums text-[15px] font-semibold tracking-[-0.015em] text-[var(--apple-label-primary)]">
            {snapshot.timeString}
          </p>
          <p className="text-[11px] text-[var(--apple-label-tertiary)]">
            {snapshot.partOfDay}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="type-footnote inline-flex flex-wrap items-center gap-2.5 font-normal text-[var(--apple-label-secondary)]">
      <WackyClockTooltip
        status={snapshot.wackyStatus}
        doodle={snapshot.wackyDoodle}
        tooltipStyle={selectedHoverStyle}
      >
        <LiveAnalogClockIcon
          hourDeg={snapshot.hourDeg}
          minuteDeg={snapshot.minuteDeg}
          secondDeg={snapshot.secondDeg}
          size={30}
          styleVariant={dialStyle}
          className="shrink-0 cursor-default"
        />
      </WackyClockTooltip>
      <span>Hyderabad</span>
      <span aria-hidden="true" className="text-[var(--apple-label-tertiary)]">
        ·
      </span>
      <span className="tabular-nums font-semibold text-[var(--apple-label-primary)]">
        {snapshot.timeString}
      </span>
      <span className="text-[var(--apple-label-tertiary)]">
        ({snapshot.timezoneLabel})
      </span>
    </div>
  );
}
