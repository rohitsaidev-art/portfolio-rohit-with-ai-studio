import { PROJECTS } from '../../data/projects';
import { buildWaveformProfile } from '../../utils/readAloud';
import { AudioWaveform } from '../AudioWaveform';
import { Breadcrumbs } from '../Breadcrumbs';
import { LocalTimeClock } from '../LocalTimeClock';
import {
  AlertTriangle,
  ArrowUp,
  ArrowUpRight,
  AudioWaveform as WaveformIcon,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Heart,
  Info,
  List,
  Maximize2,
  Moon,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

interface ComponentMiniPreviewProps {
  componentId: string;
}

const PREVIEW_WAVEFORM = buildWaveformProfile(
  [
    {
      id: 'preview-1',
      num: '01',
      title: 'Overview',
      text: 'StallSync spatial allocation workbench and editorial narration rhythm.',
    },
  ],
  20,
);

const NOOP = () => {};

/**
 * Large, scannable live visual specimen for all 43 portfolio components on the
 * Unified Component Library canvas. Reuses actual production components, real
 * portfolio media, and production CSS classes/tokens so every tile responds
 * authentically to Cool/Warm and Light/Dark sandbox contexts.
 */
export function ComponentMiniPreview({ componentId }: ComponentMiniPreviewProps) {
  const sampleProject = PROJECTS[0];
  const secondaryProjects = PROJECTS.slice(1, 3);

  return (
    <div className="pointer-events-none flex w-full select-none items-center justify-center">
      {renderTileSpecimen(componentId, sampleProject, secondaryProjects)}
    </div>
  );
}

function renderTileSpecimen(
  componentId: string,
  sampleProject: (typeof PROJECTS)[number],
  secondaryProjects: readonly (typeof PROJECTS)[number][],
) {
  switch (componentId) {
    /* ── A. Actions & Controls ───────────────────────────── */
    case 'buttons':
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="apple-btn-primary !min-h-[34px] !px-4 !py-1.5 !text-[12.5px]">
              Primary
            </span>
            <span className="apple-btn-tonal !min-h-[34px] !px-3.5 !py-1.5 !text-[12.5px]">
              Tonal
            </span>
            <span className="apple-btn-outline !min-h-[34px] !px-3.5 !py-1.5 !text-[12.5px]">
              Outline
            </span>
          </div>
          <div className="flex items-center gap-4 text-[12px]">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--apple-link)]">
              <span>Read case study</span>
              <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="inline-flex h-[30px] items-center rounded-full bg-[var(--apple-control-tonal)] px-3 text-[11.5px] font-medium text-[var(--apple-label-quaternary)] opacity-60">
              Disabled
            </span>
          </div>
        </div>
      );

    case 'icon-buttons':
      return (
        <div className="flex items-center gap-3">
          <span className="apple-btn-icon !h-10 !w-10 border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs">
            <Search size={15} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="apple-btn-icon !h-10 !w-10 border border-[var(--apple-blue)]/35 bg-[var(--apple-blue)]/12 text-[var(--apple-link)] shadow-[0_0_0_3px_var(--apple-focus-ring)]">
            <Sun size={15} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="apple-btn-icon !h-10 !w-10 bg-[var(--apple-control-tonal)] text-[var(--apple-label-primary)]">
            <SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="apple-btn-icon !h-10 !w-10 border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-quaternary)] opacity-55">
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      );

    case 'segmented-control':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <div className="apple-segmented">
            <span className="apple-segmented-item apple-pill-shadow !min-h-[30px] bg-[var(--apple-control-thumb)] px-3.5 text-[12px] text-[var(--apple-label-primary)]">
              All Work
            </span>
            <span className="apple-segmented-item !min-h-[30px] px-3 text-[12px] text-[var(--apple-label-secondary)]">
              Product
            </span>
            <span className="apple-segmented-item !min-h-[30px] px-3 text-[12px] text-[var(--apple-label-secondary)]">
              Systems
            </span>
          </div>
          <div className="apple-segmented !p-0.5">
            <span className="apple-segmented-item !min-h-[26px] px-2.5 text-[11px] text-[var(--apple-label-secondary)]">
              <Sun size={11} strokeWidth={2} aria-hidden="true" />
              <span>Light</span>
            </span>
            <span className="apple-segmented-item apple-pill-shadow !min-h-[26px] bg-[var(--apple-control-thumb)] px-2.5 text-[11px] text-[var(--apple-label-primary)]">
              <Moon size={11} strokeWidth={2} aria-hidden="true" />
              <span>Dark</span>
            </span>
          </div>
        </div>
      );

    case 'toggle-switch':
      return (
        <div className="flex items-center gap-5">
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-7 w-12 items-center rounded-full bg-[var(--apple-control-tonal-active)] p-0.5">
              <span className="h-6 w-6 rounded-full bg-white shadow-xs" />
            </span>
            <span className="text-[11px] text-[var(--apple-label-tertiary)]">Off</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-7 w-12 items-center justify-end rounded-full bg-[var(--apple-blue-fill)] p-0.5 shadow-[0_0_0_3px_var(--apple-focus-ring)]">
              <span className="h-6 w-6 rounded-full bg-white shadow-xs" />
            </span>
            <span className="text-[11px] font-medium text-[var(--apple-label-primary)]">On</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 opacity-45">
            <span className="flex h-7 w-12 items-center rounded-full bg-[var(--apple-control-tonal-active)] p-0.5">
              <span className="h-6 w-6 rounded-full bg-white shadow-xs" />
            </span>
            <span className="text-[11px] text-[var(--apple-label-tertiary)]">Disabled</span>
          </div>
        </div>
      );

    case 'search-select-controls':
      return (
        <div className="w-full max-w-[245px] space-y-2.5">
          <div className="flex h-[36px] items-center justify-between rounded-[11px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-3 text-[12px] shadow-2xs">
            <span className="inline-flex items-center gap-2 text-[var(--apple-label-primary)]">
              <Search size={13} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[var(--apple-label-tertiary)]" />
              <span>StallSync</span>
            </span>
            <X size={11} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[var(--apple-label-tertiary)]" />
          </div>
          <div className="flex h-[34px] items-center justify-between rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 text-[12px] text-[var(--apple-label-primary)] shadow-2xs">
            <span>Sort: Featured order</span>
            <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[var(--apple-label-tertiary)]" />
          </div>
        </div>
      );

    case 'range-slider':
      return (
        <div className="w-full max-w-[230px] space-y-3">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-[var(--apple-label-primary)]">Glass blur</span>
            <span className="font-mono font-medium tabular-nums text-[var(--apple-link)]">
              18px
            </span>
          </div>
          <div className="relative h-2 rounded-full bg-[var(--apple-control-tonal-active)]">
            <div className="h-full w-[64%] rounded-full bg-[var(--apple-blue-fill)]" />
            <span className="absolute top-1/2 left-[64%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--apple-blue-fill)] bg-[var(--apple-surface-elevated)] shadow-sm" />
          </div>
          <div className="flex justify-between font-mono text-[10.5px] tabular-nums text-[var(--apple-label-tertiary)]">
            <span>0px</span>
            <span>28px</span>
          </div>
        </div>
      );

    case 'like-counter':
      return (
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/70 px-3 text-[12px] font-medium tabular-nums text-[var(--apple-label-tertiary)]">
            <Heart size={13} strokeWidth={1.75} aria-hidden="true" />
            <span>24</span>
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 text-[12px] font-medium tabular-nums text-[var(--apple-label-secondary)]">
            <Heart size={13} strokeWidth={1.75} className="fill-current opacity-70" aria-hidden="true" />
            <span>25</span>
          </span>
        </div>
      );

    case 'checkbox-radio-experimental':
      return (
        <div className="flex items-center gap-7">
          <div className="space-y-2.5 text-[12px]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[var(--apple-blue-fill)] text-white shadow-2xs">
                <Check size={11} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="font-medium text-[var(--apple-label-primary)]">Selected</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-[6px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]" />
              <span className="text-[var(--apple-label-secondary)]">Unchecked</span>
            </div>
          </div>
          <div className="h-10 w-px bg-[var(--apple-separator)]" />
          <div className="space-y-2.5 text-[12px]">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full border-[5.5px] border-[var(--apple-blue-fill)] bg-[var(--apple-surface-elevated)]" />
              <span className="font-medium text-[var(--apple-label-primary)]">Active</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]" />
              <span className="text-[var(--apple-label-secondary)]">Default</span>
            </div>
          </div>
        </div>
      );

    /* ── B. Navigation ───────────────────────────────────── */
    case 'desktop-mobile-navbar':
      return (
        <div className="apple-ios-bar flex w-full max-w-[268px] items-center justify-between rounded-[14px] px-4 py-2.5">
          <span className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--apple-label-primary)]">
            Rohit Sai
          </span>
          <div className="flex items-center gap-3 text-[11px] text-[var(--apple-label-secondary)]">
            <span className="border-b-[1.5px] border-[var(--apple-label-primary)] pb-0.5 font-semibold text-[var(--apple-label-primary)]">
              Work
            </span>
            <span>Notes</span>
            <span>About</span>
          </div>
          <span className="rounded-full bg-[var(--apple-blue-fill)] px-2.5 py-1 text-[10px] font-medium text-white">
            Contact
          </span>
        </div>
      );

    case 'breadcrumbs':
      return (
        <div className="rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-2.5 shadow-2xs">
          <Breadcrumbs
            items={[
              { label: 'Work', href: '/' },
              { label: 'Case Study', href: '/#selected-work' },
              { label: 'StallSync' },
            ]}
            onNavigate={NOOP}
          />
        </div>
      );

    case 'table-of-contents':
      return (
        <div className="w-full max-w-[215px] space-y-1.5 rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 text-[11.5px] shadow-2xs">
          <div className="flex items-center gap-2 rounded-[8px] bg-[var(--apple-blue)]/8 px-2 py-1 font-semibold text-[var(--apple-link)]">
            <span className="h-3.5 w-0.5 rounded-full bg-[var(--apple-blue-fill)]" />
            <span>01 · Overview</span>
          </div>
          <div className="px-2.5 py-0.5 text-[var(--apple-label-secondary)]">
            02 · Problem &amp; Context
          </div>
          <div className="px-2.5 py-0.5 text-[var(--apple-label-tertiary)]">
            03 · Spatial Architecture
          </div>
        </div>
      );

    case 'command-palette':
      return (
        <div className="w-full max-w-[248px] overflow-hidden rounded-[14px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] shadow-sm">
          <div className="flex items-center justify-between border-b border-[var(--apple-separator-subtle)] px-3.5 py-2.5 text-[11.5px] text-[var(--apple-label-tertiary)]">
            <span className="inline-flex items-center gap-2">
              <Search size={12} strokeWidth={2} aria-hidden="true" />
              <span>Search work or actions…</span>
            </span>
            <span className="font-mono text-[10px] text-[var(--apple-label-tertiary)]">⌘K</span>
          </div>
          <div className="space-y-1 p-2 text-[11.5px]">
            <div className="flex items-center justify-between rounded-[8px] bg-[var(--apple-blue)]/10 px-2.5 py-1.5 font-medium text-[var(--apple-link)]">
              <span>StallSync Case Study</span>
              <ChevronRight size={10} strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between px-2.5 py-1 text-[var(--apple-label-secondary)]">
              <span>Switch Appearance</span>
              <span className="text-[10px] text-[var(--apple-label-tertiary)]">Action</span>
            </div>
          </div>
        </div>
      );

    case 'popovers-menus':
      return (
        <div className="w-full max-w-[225px] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[var(--apple-separator-subtle)] pb-2.5 text-[11.5px]">
            <span className="font-medium text-[var(--apple-label-primary)]">Appearance</span>
            <div className="apple-segmented !p-0.5">
              <span className="rounded-full bg-[var(--apple-control-thumb)] px-2 py-0.5 text-[10px] font-medium text-[var(--apple-label-primary)] shadow-2xs">
                Light
              </span>
              <span className="px-2 py-0.5 text-[10px] text-[var(--apple-label-secondary)]">
                Dark
              </span>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11.5px]">
            <span className="text-[var(--apple-label-secondary)]">UI Sound Cues</span>
            <span className="flex h-4.5 w-8 items-center justify-end rounded-full bg-[var(--apple-blue-fill)] p-0.5">
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-2xs" />
            </span>
          </div>
        </div>
      );

    case 'floating-back-to-top':
      return (
        <div className="flex items-center gap-4">
          <span className="apple-ios-bar inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--apple-label-primary)] shadow-sm">
            <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="apple-ios-bar inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-medium text-[var(--apple-label-primary)] shadow-sm">
            <ArrowUp size={13} strokeWidth={2} aria-hidden="true" className="text-[var(--apple-link)]" />
            <span>Top</span>
          </span>
        </div>
      );

    case 'architectural-page-transition':
      return (
        <div className="relative flex h-[104px] w-full max-w-[244px] items-center justify-center overflow-hidden rounded-[14px] border border-white/10 bg-[#121417] shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(closest-side at 50% 50%, rgba(116, 142, 170, 0.2) 0%, rgba(84, 106, 130, 0.06) 52%, rgba(18, 20, 23, 0) 100%)',
            }}
          />
          <svg
            viewBox="0 0 240 104"
            fill="none"
            className="absolute inset-0 h-full w-full"
          >
            <line x1="24" y1="42" x2="216" y2="42" stroke="rgba(148,166,186,0.34)" strokeWidth="0.75" />
            <line x1="24" y1="62" x2="216" y2="62" stroke="rgba(148,166,186,0.34)" strokeWidth="0.75" />
            <line x1="82" y1="14" x2="82" y2="90" stroke="rgba(148,166,186,0.32)" strokeWidth="0.75" />
            <line x1="158" y1="14" x2="158" y2="90" stroke="rgba(148,166,186,0.32)" strokeWidth="0.75" />
            <line x1="120" y1="8" x2="120" y2="96" stroke="rgba(116,132,150,0.22)" strokeWidth="0.6" />
            <circle cx="120" cy="52" r="32" stroke="rgba(136,158,182,0.34)" strokeWidth="0.75" />
            <circle cx="120" cy="52" r="19" stroke="rgba(104,120,138,0.24)" strokeWidth="0.6" />
            <path d="M 82 28 A 24 24 0 0 0 82 76" stroke="rgba(136,158,182,0.34)" strokeWidth="0.7" />
            <path d="M 158 76 A 24 24 0 0 0 158 28" stroke="rgba(136,158,182,0.34)" strokeWidth="0.7" />
            <line x1="78" y1="42" x2="88" y2="42" stroke="rgba(168,184,202,0.5)" strokeWidth="1" />
            <line x1="152" y1="62" x2="162" y2="62" stroke="rgba(168,184,202,0.5)" strokeWidth="1" />
          </svg>
          <span className="relative z-10 font-display text-[15px] font-semibold tracking-[-0.028em] text-[#e7edf3]/90">
            Rohit Sai
          </span>
        </div>
      );

    case 'halo-page-transition':
      return (
        <div className="relative flex h-[104px] w-full max-w-[244px] items-center justify-center overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-2xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[86px] w-[86px] rounded-full border border-cyan-400/50"
            style={{
              background:
                'radial-gradient(circle, transparent 42%, rgba(99, 102, 241, 0.18) 64%, rgba(34, 211, 238, 0.22) 78%, rgba(250, 204, 21, 0.16) 90%, transparent 100%)',
            }}
          />
          <span className="relative z-10 font-display text-[14px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]">
            Halo Sweep
          </span>
        </div>
      );

    /* ── C. Cards & Content ──────────────────────────────── */
    case 'project-card':
      return (
        <div className="w-full max-w-[235px] overflow-hidden rounded-[16px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-2 shadow-2xs">
          <div className="aspect-[16/9] overflow-hidden rounded-[11px] bg-[var(--apple-bg-tertiary)]">
            <img
              src={sampleProject.coverImage}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-baseline justify-between gap-2 px-1.5 pt-2.5 pb-1">
            <p className="truncate text-[12.5px] font-semibold text-[var(--apple-label-primary)]">
              {sampleProject.title}
            </p>
            <span className="shrink-0 tabular-nums text-[10.5px] text-[var(--apple-label-tertiary)]">
              {sampleProject.year}
            </span>
          </div>
        </div>
      );

    case 'project-card-v2':
      return (
        <div className="relative aspect-[4/4.6] w-full max-w-[168px] overflow-hidden rounded-[16px] bg-[var(--apple-bg-tertiary)] shadow-2xs ring-1 ring-black/8">
          <img
            src={sampleProject.coverImage}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,12,0.74) 0%, rgba(10,10,12,0.18) 42%, rgba(10,10,12,0) 60%, rgba(10,10,12,0.62) 100%)',
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-2.5">
            <div>
              <p className="truncate text-[11.5px] font-semibold leading-tight text-white">
                {sampleProject.title}
              </p>
              <p className="mt-1 line-clamp-2 text-[8.5px] leading-[1.3] text-white/82">
                {sampleProject.cardSummary}
              </p>
            </div>
            <div className="flex items-end justify-between gap-1.5">
              <div className="flex flex-wrap gap-1">
                <span className="rounded-full border border-white/50 px-1.5 py-[2px] text-[7px] uppercase tracking-[0.06em] text-white/90">
                  SaaS
                </span>
                <span className="rounded-full border border-white/50 px-1.5 py-[2px] text-[7px] uppercase tracking-[0.06em] text-white/90">
                  Mobile
                </span>
              </div>
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#141416]">
                <ArrowUpRight size={10} strokeWidth={2.2} />
              </span>
            </div>
          </div>
        </div>
      );

    case 'related-project-cards':
      return (
        <div className="grid w-full max-w-[260px] grid-cols-2 gap-2.5">
          {secondaryProjects.map((project) => (
            <div
              key={project.slug}
              className="overflow-hidden rounded-[13px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-1.5 shadow-2xs"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-[8px] bg-[var(--apple-bg-tertiary)]">
                <img
                  src={project.coverImage}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-1.5 truncate px-1 text-[11px] font-semibold text-[var(--apple-label-primary)]">
                {project.title}
              </p>
            </div>
          ))}
        </div>
      );

    case 'feature-editorial-cards':
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-[78px] w-[76px] flex-col justify-between rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] p-2.5">
            <span className="h-1.5 w-8 rounded-full bg-[var(--apple-label-tertiary)]/35" />
            <span className="text-[10px] text-[var(--apple-label-tertiary)]">Base</span>
          </div>
          <div className="flex h-[88px] w-[92px] flex-col justify-between rounded-[14px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] p-3 shadow-sm">
            <span className="h-1.5 w-10 rounded-full bg-[var(--apple-blue-fill)]/75" />
            <span className="text-[10.5px] font-semibold text-[var(--apple-label-primary)]">
              Elevated
            </span>
          </div>
          <div className="flex h-[78px] w-[76px] flex-col justify-between rounded-[14px] bg-[var(--apple-bg-tertiary)] p-2.5">
            <span className="h-1.5 w-7 rounded-full bg-[var(--apple-label-secondary)]/35" />
            <span className="text-[10px] text-[var(--apple-label-secondary)]">Tinted</span>
          </div>
        </div>
      );

    case 'testimonials-layout':
      return (
        <div className="w-full max-w-[248px] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 shadow-2xs">
          <p className="text-[11.5px] leading-[1.48] text-[var(--apple-label-primary)]">
            “Brought immediate clarity and architectural calm to a dense operational workflow.”
          </p>
          <p className="mt-2.5 text-[10.5px] text-[var(--apple-label-tertiary)]">
            Verified Reference · Product Leadership
          </p>
        </div>
      );

    case 'project-credits':
      return (
        <div className="grid w-full max-w-[250px] grid-cols-3 gap-2.5 rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 text-[11px] shadow-2xs">
          {[
            ['Role', 'Lead UX'],
            ['Year', sampleProject.year],
            ['Platform', 'Web'],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-[10px] text-[var(--apple-label-tertiary)]">{k}</p>
              <p className="mt-0.5 truncate font-semibold text-[var(--apple-label-primary)]">
                {v}
              </p>
            </div>
          ))}
        </div>
      );

    case 'case-study-metadata-tags':
      return (
        <div className="space-y-2.5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[12.5px] text-[var(--apple-label-secondary)]">
            <span className="font-semibold text-[var(--apple-label-primary)]">
              Product Design
            </span>
            <span aria-hidden="true">·</span>
            <span>Web</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">2025</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11.5px] text-[var(--apple-label-tertiary)]">
            <span>Figma</span>
            <span aria-hidden="true">·</span>
            <span>React</span>
            <span aria-hidden="true">·</span>
            <span>6 min read</span>
          </div>
        </div>
      );

    /* ── D. Forms & Inputs ───────────────────────────────── */
    case 'form-fields':
      return (
        <div className="w-full max-w-[242px] space-y-2.5">
          <div className="space-y-1">
            <span className="block text-[10.5px] font-medium text-[var(--apple-label-secondary)]">
              Email (Focused)
            </span>
            <div className="flex h-[34px] items-center rounded-[10px] border border-[var(--apple-blue)] bg-[var(--apple-surface-elevated)] px-3 text-[12px] text-[var(--apple-label-primary)] shadow-[0_0_0_3px_var(--apple-focus-ring)]">
              rohitsaidev@gmail.com
            </div>
          </div>
          <div className="flex h-[32px] items-center justify-between rounded-[10px] border border-[var(--apple-error)] bg-[var(--apple-surface-elevated)] px-3 text-[11.5px] text-[var(--apple-error)]">
            <span>Invalid address</span>
            <AlertTriangle size={12} strokeWidth={2} aria-hidden="true" />
          </div>
        </div>
      );

    case 'contact-form-flow':
      return (
        <div className="w-full max-w-[238px] space-y-2 rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 shadow-2xs">
          <div className="flex h-6 items-center rounded-[7px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2 text-[10px] text-[var(--apple-label-tertiary)]">
            Your name
          </div>
          <div className="flex h-9 items-start rounded-[7px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2 pt-1.5 text-[10px] text-[var(--apple-label-tertiary)]">
            Project scope &amp; timeline…
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[10px] text-[var(--apple-label-tertiary)]">24h reply</span>
            <span className="apple-btn-primary !min-h-[26px] !px-3 !py-0.5 !text-[10.5px]">
              Send Inquiry
            </span>
          </div>
        </div>
      );

    case 'engagement-selector-group':
      return (
        <div className="flex max-w-[250px] flex-wrap justify-center gap-2">
          <span className="rounded-full border border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 px-3 py-1.5 text-[11.5px] font-medium text-[var(--apple-link)]">
            Product Design
          </span>
          <span className="rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-1.5 text-[11.5px] text-[var(--apple-label-secondary)]">
            Design Systems
          </span>
          <span className="rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-1.5 text-[11.5px] text-[var(--apple-label-secondary)]">
            Advisory
          </span>
        </div>
      );

    /* ── E. Overlays & Disclosures ───────────────────────── */
    case 'slide-over-drawers':
      return (
        <div className="flex h-[104px] w-full max-w-[244px] overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] shadow-2xs">
          <div className="flex-1 bg-black/10 p-3">
            <div className="h-2 w-12 rounded-full bg-[var(--apple-label-tertiary)]/25" />
            <div className="mt-2 h-2 w-16 rounded-full bg-[var(--apple-label-tertiary)]/18" />
          </div>
          <div className="w-[126px] border-l border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[var(--apple-label-primary)]">
                Colophon
              </span>
              <X size={10} strokeWidth={2} aria-hidden="true" className="text-[var(--apple-label-tertiary)]" />
            </div>
            <div className="mt-2.5 space-y-2">
              <div className="h-3 rounded-[5px] bg-[var(--apple-bg-tertiary)]" />
              <div className="h-3 w-4/5 rounded-[5px] bg-[var(--apple-bg-tertiary)]" />
            </div>
          </div>
        </div>
      );

    case 'lightbox-modal':
      return (
        <div className="relative h-[106px] w-full max-w-[244px] overflow-hidden rounded-[14px] bg-[#141416] p-2.5 text-white shadow-sm">
          <div className="relative h-full w-full overflow-hidden rounded-[9px] border border-white/15">
            <img
              src={sampleProject.coverImage}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80"
            />
            <span className="absolute right-2 bottom-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm">
              <Maximize2 size={11} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <span className="absolute top-3.5 right-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white">
            <X size={9} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      );

    case 'disclosure-accordion':
      return (
        <div className="w-full max-w-[244px] divide-y divide-[var(--apple-separator-subtle)] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3.5 text-[11.5px] shadow-2xs">
          <div className="py-2.5">
            <div className="flex items-center justify-between font-semibold text-[var(--apple-label-primary)]">
              <span>Design process</span>
              <ChevronDown
                size={12}
                strokeWidth={2}
                aria-hidden="true"
                className="rotate-180 text-[var(--apple-label-tertiary)]"
              />
            </div>
            <p className="mt-1 text-[10.5px] leading-[1.45] text-[var(--apple-label-secondary)]">
              Structured discovery to interactive code prototypes.
            </p>
          </div>
          <div className="flex items-center justify-between py-2.5 text-[var(--apple-label-secondary)]">
            <span>Availability</span>
            <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className="text-[var(--apple-label-tertiary)]" />
          </div>
        </div>
      );

    case 'mobile-bottom-sheet':
      return (
        <div className="flex h-[104px] w-[166px] flex-col justify-end overflow-hidden rounded-[16px] border border-[var(--apple-separator-strong)] bg-[var(--apple-bg)] p-2 shadow-2xs">
          <div className="rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-2.5 shadow-sm">
            <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-[var(--apple-separator-strong)]" />
            <div className="flex items-center justify-between text-[11px] font-medium text-[var(--apple-label-primary)]">
              <span>Chapters · 2 / 6</span>
              <List size={11} strokeWidth={2} aria-hidden="true" className="text-[var(--apple-link)]" />
            </div>
          </div>
        </div>
      );

    /* ── F. Feedback & Status ────────────────────────────── */
    case 'toast-notification':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <div className="apple-ios-bar inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-medium text-[var(--apple-label-primary)] shadow-sm">
            <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden="true" className="text-[var(--apple-success)]" />
            <span>Email copied to clipboard</span>
          </div>
          <div className="apple-ios-bar inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] text-[var(--apple-label-secondary)]">
            <Info size={13} strokeWidth={2} aria-hidden="true" className="text-[var(--apple-link)]" />
            <span>Switched to 2-Min Skim</span>
          </div>
        </div>
      );

    case 'semantic-status-alerts':
      return (
        <div className="w-full max-w-[244px] space-y-2 text-[11.5px]">
          <div className="flex items-center justify-between rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--apple-success)]">
              <CheckCircle2 size={13} strokeWidth={2} aria-hidden="true" />
              <span>AA Contrast Verified</span>
            </span>
            <span className="text-[10.5px] text-[var(--apple-label-tertiary)]">Success</span>
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--apple-warning)]">
              <AlertTriangle size={13} strokeWidth={2} aria-hidden="true" />
              <span>Draft Case Note</span>
            </span>
            <span className="text-[10.5px] text-[var(--apple-label-tertiary)]">Warning</span>
          </div>
        </div>
      );

    case 'loading-skeleton-indicators':
      return (
        <div className="w-full max-w-[235px] space-y-3 rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="apple-spinner" aria-hidden="true" />
            <span className="text-[12px] font-medium text-[var(--apple-label-secondary)]">
              Loading view…
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-[var(--apple-bg-tertiary)]" />
            <div className="h-2.5 w-2/3 rounded-full bg-[var(--apple-bg-tertiary)]" />
          </div>
        </div>
      );

    case 'apple-preloader':
      return (
        <div className="relative flex h-[96px] w-[156px] flex-col items-center justify-center overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] p-3 text-center shadow-2xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(68% 58% at 50% 45%, rgba(0,113,227,0.14), rgba(180,208,255,0.06) 55%, transparent 80%)',
            }}
          />
          <span className="relative font-display text-[15px] font-semibold tracking-[-0.028em] text-[var(--apple-label-primary)]">
            Rohit Sai
          </span>
          <span className="relative mt-2 block h-px w-16 rounded-full bg-[var(--apple-separator-strong)]">
            <span className="block h-full w-11 rounded-full bg-[var(--apple-blue)]" />
          </span>
          <span className="relative mt-1.5 text-[9px] font-mono uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
            5 Variations
          </span>
        </div>
      );

    case 'empty-error-states':
      return (
        <div className="w-full max-w-[236px] rounded-[14px] border border-dashed border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-4 py-4 text-center">
          <p className="text-[12.5px] font-semibold text-[var(--apple-label-primary)]">
            No matching results
          </p>
          <p className="mt-1 text-[11px] text-[var(--apple-label-tertiary)]">
            Clear active filters to restore items
          </p>
          <span className="apple-btn-tonal mt-2.5 inline-flex !min-h-[26px] !px-3 !py-0.5 !text-[10.5px]">
            Reset filters
          </span>
        </div>
      );

    /* ── G. Media & Interactive ──────────────────────────── */
    case 'audio-player-waveform':
      return (
        <div className="w-full max-w-[252px] rounded-[16px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-2.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--apple-blue-fill)] text-white shadow-xs">
              <Play size={11} strokeWidth={2} fill="currentColor" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <AudioWaveform
                profile={PREVIEW_WAVEFORM}
                progressRatio={0.44}
                isPlaying={false}
                isSpeaking={false}
                muted={false}
                volume={0.9}
                rate={1}
                speechPulseTick={0}
              />
            </div>
            <WaveformIcon size={13} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[var(--apple-label-tertiary)]" />
          </div>
        </div>
      );

    case 'cassette-player':
      return (
        <div className="relative aspect-[1.58] w-full max-w-[186px] overflow-hidden rounded-[12px] border border-[#0B0A09] bg-[linear-gradient(165deg,#38332D_0%,#231F1B_55%,#141210_100%)] shadow-md">
          {/* Miniature cassette label */}
          <div className="absolute top-[11%] right-[8.5%] bottom-[26%] left-[8.5%] overflow-hidden rounded-[6px] bg-[#FAF8F6] px-2 pt-1.5 shadow-2xs">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9C4A2B]" />
                <span className="text-[7px] font-semibold tracking-tight text-[#181715]">
                  StallSync · 02
                </span>
              </div>
              <span className="rounded-full bg-[#181715] px-1.5 py-[1px] font-mono text-[6.5px] font-semibold text-[#FAF8F6]">
                1.25×
              </span>
            </div>

            {/* 3-Band Stripe + Twin Reels */}
            <div className="relative mt-2 grid h-[38%] grid-rows-3 gap-y-[1.5px]">
              <span className="bg-[#9C4A2B]" />
              <span className="bg-[#C88A4B]" />
              <span className="bg-[#54504A]" />
              <div className="absolute inset-x-[18%] -inset-y-[3px] flex items-center justify-between rounded-full bg-[#191816] px-2">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-[#FAF8F6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#24201C]" />
                </span>
                <span className="h-1.5 flex-1 mx-1.5 rounded-full bg-white/15" />
                <span className="grid h-4 w-4 place-items-center rounded-full bg-[#FAF8F6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#24201C]" />
                </span>
              </div>
            </div>

            {/* Miniature chapter scrubber */}
            <div className="mt-2 flex items-center gap-1.5">
              <div className="relative h-[3px] flex-1 rounded-full bg-black/15">
                <div className="h-full w-[42%] rounded-full bg-[#181715]" />
                <span className="absolute top-1/2 left-[42%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#181715] bg-white" />
              </div>
            </div>
          </div>

          {/* Miniature v2 5-key trapezoid transport deck */}
          <div className="absolute right-[17%] bottom-[4%] left-[17%] flex h-[17%] items-center justify-center gap-1.5 rounded-t-[6px] bg-white/10 px-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
            <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-white text-[#141210]">
              <Play size={6} strokeWidth={2.5} fill="currentColor" aria-hidden="true" />
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--apple-blue)] shadow-[0_0_6px_rgba(0,113,227,0.75)]" />
          </div>
        </div>
      );

    case 'ipod-player':
      return (
        <div
          className="relative flex h-[126px] w-[76px] flex-col items-center justify-between rounded-[11px] border border-black/15 bg-[linear-gradient(155deg,#ffffff_0%,#f4f5f7_60%,#e6e7ec_100%)] p-[6px] shadow-[0_8px_18px_rgba(0,0,0,0.2),2px_3px_0_#b5b9c0]"
          style={{ transform: 'perspective(320px) rotateY(-8deg) rotateX(4deg)' }}
        >
          {/* Miniature backlit LCD */}
          <div className="flex h-[50px] w-full flex-col overflow-hidden rounded-[4px] border border-[#8d9299] bg-[#c5e0f5] text-[#0a3667]">
            <div className="flex h-[10px] items-center justify-between border-b border-[#0a3667]/60 px-1 text-[5.5px] font-bold">
              <span>▶</span>
              <span>iPod</span>
              <span className="h-[4px] w-[7px] rounded-[1px] bg-[#0a3667]" />
            </div>
            <div className="flex flex-1 flex-col gap-[2px] p-[2px]">
              <span className="rounded-[1px] bg-[#0a3667] px-1 py-[1px] text-[5px] font-semibold text-[#c5e0f5]">
                Music ›
              </span>
              <span className="px-1 text-[5px] font-medium">All Songs</span>
              <span className="px-1 text-[5px] font-medium opacity-75">Settings</span>
            </div>
          </div>

          {/* Miniature Click Wheel */}
          <div className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[linear-gradient(145deg,#ebebef,#d0d2d8)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.14)]">
            <span className="absolute top-[3px] text-[4.5px] font-bold tracking-wider text-[#666]">
              MENU
            </span>
            <span className="h-[19px] w-[19px] rounded-full border border-black/10 bg-[linear-gradient(145deg,#ffffff,#ededf0)] shadow-2xs" />
          </div>
        </div>
      );

    case 'interactive-book':
      return (
        <div className="relative flex items-center justify-center">
          {/* Miniature Fawn back book silhouette */}
          <div
            className="absolute -right-4 top-2 h-[108px] w-[80px] rounded-l-[3px] rounded-r-[9px] border border-black/10 bg-[linear-gradient(145deg,#d2b594_0%,#b89670_100%)] shadow-[0_8px_16px_rgba(0,0,0,0.16)]"
            style={{ transform: 'rotate(7deg)' }}
          >
            <div className="absolute inset-y-0 left-0 w-[6px] rounded-l-[3px] bg-black/15" />
          </div>
          {/* Miniature Deep Rich Brown front journal */}
          <div
            className="relative flex h-[116px] w-[86px] flex-col items-center justify-center rounded-l-[3px] rounded-r-[10px] border border-white/10 bg-[linear-gradient(145deg,#472b1c_0%,#2f1a10_60%,#1c0f09_100%)] p-2 shadow-[0_12px_24px_rgba(0,0,0,0.34),2px_2px_0_#f2ede4]"
            style={{ transform: 'perspective(360px) rotateY(-10deg) rotate(-3deg)' }}
          >
            <div className="absolute inset-y-0 left-0 w-[7px] rounded-l-[3px] bg-[linear-gradient(90deg,rgba(255,255,255,0.08),rgba(0,0,0,0.42),rgba(255,255,255,0.05))]" />
            <div className="flex h-[34px] w-[46px] -rotate-3 flex-col overflow-hidden rounded-[4px] border border-black/10 bg-[#fffdf9] shadow-xs">
              <span className="bg-[#ef5343] py-[2px] text-center text-[5px] font-bold tracking-wider text-white">
                HELLO
              </span>
              <span className="flex flex-1 items-center justify-center text-[8px] font-semibold text-[#1c1917]">
                Rohit
              </span>
            </div>
            <span className="mt-2.5 text-[5.5px] tracking-[0.06em] text-[#e0c080]/90">
              Field Notes
            </span>
          </div>
        </div>
      );

    case 'folded-letter':
      return (
        <div
          className="relative flex h-[112px] w-[82px] flex-col overflow-hidden rounded-[6px] border border-black/10 bg-[#faf8f4] shadow-[0_10px_22px_rgba(0,0,0,0.16)]"
          style={{ transform: 'perspective(320px) rotateX(8deg) rotate(-3deg)' }}
        >
          {/* Top tri-fold flap */}
          <div className="flex h-1/3 flex-col justify-center gap-1 border-b border-black/[0.08] bg-[linear-gradient(180deg,#ffffff_0%,#f3efe7_100%)] px-2.5">
            <span className="h-[2.5px] w-8 rounded-full bg-[#1c1b18]/55" />
            <span className="h-[2px] w-11 rounded-full bg-[#1c1b18]/25" />
          </div>
          {/* Middle anchor panel */}
          <div className="flex h-1/3 flex-col justify-center gap-1 border-b border-black/[0.08] bg-[#faf8f4] px-2.5">
            <span className="h-[2px] w-12 rounded-full bg-[#1c1b18]/35" />
            <span className="h-[2px] w-10 rounded-full bg-[#1c1b18]/25" />
            <span className="h-[2px] w-7 rounded-full bg-[#1c1b18]/20" />
          </div>
          {/* Bottom tri-fold flap */}
          <div className="flex h-1/3 items-end justify-between bg-[linear-gradient(180deg,#f5f1e9_0%,#ece6da_100%)] px-2.5 pb-2">
            <span className="h-[2px] w-6 rounded-full bg-[#1c1b18]/40" />
            <span className="text-[7px] italic text-[#1c1b18]/65">Rohit</span>
          </div>
        </div>
      );

    case 'crumpled-paper':
      return (
        <div className="relative flex items-center justify-center">
          {/* Flat ghost sheet behind */}
          <div
            className="absolute -right-4 top-1 h-[96px] w-[76px] rounded-[5px] border border-black/10 bg-[#f6f3eb] opacity-75 shadow-xs"
            style={{ transform: 'rotate(7deg)' }}
          />
          {/* Sculpted origami / crumpled paper ball */}
          <svg
            width="92"
            height="92"
            viewBox="0 0 92 92"
            fill="none"
            aria-hidden="true"
            className="relative drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]"
          >
            <polygon points="46,8 78,24 84,56 62,82 26,78 10,50 18,22" fill="#f5f1e8" stroke="#d5cfc4" strokeWidth="1" />
            <polygon points="46,8 56,42 18,22" fill="#ffffff" />
            <polygon points="78,24 56,42 84,56" fill="#e5dfd4" />
            <polygon points="56,42 62,82 26,78" fill="#ede8de" />
            <polygon points="10,50 56,42 26,78" fill="#ddd7cb" />
            <polygon points="18,22 56,42 10,50" fill="#f8f5ef" />
            <polygon points="84,56 62,82 56,42" fill="#d4cdc0" />
            <path d="M46 8 L56 42 L62 82 M18 22 L56 42 L84 56 M10 50 L56 42 L26 78" stroke="#bfb8aa" strokeWidth="0.85" />
          </svg>
        </div>
      );

    case 'desk-copier':
      return (
        <div className="relative flex flex-col items-center">
          {/* Matte industrial copier body */}
          <div className="relative flex h-[64px] w-[124px] flex-col justify-between rounded-[11px] border border-black/15 bg-[linear-gradient(180deg,#eceae4_0%,#d8d5cd_100%)] p-2.5 shadow-[0_10px_20px_rgba(0,0,0,0.16)]">
            <div className="flex items-center justify-between">
              <span className="text-[7px] font-bold tracking-[0.14em] text-[#45433e]">
                JB·01
              </span>
              <div className="flex items-center gap-1.5">
                <span className="h-[5px] w-[5px] rounded-full bg-[#30d158] shadow-[0_0_5px_rgba(48,209,88,0.8)]" />
                <span className="h-[11px] w-[20px] rounded-[3px] bg-[#1f2023] text-center font-mono text-[6px] leading-[11px] text-[#7dffb3]">
                  01
                </span>
              </div>
            </div>
            {/* Paper output slot */}
            <div className="h-[5px] w-full rounded-full bg-[#242426] shadow-inner" />
          </div>
          {/* Extruding printed sheet */}
          <div className="-mt-[6px] flex h-[40px] w-[86px] flex-col gap-1 rounded-b-[4px] border border-t-0 border-black/10 bg-[#fffdf8] px-2.5 py-2 shadow-sm">
            <span className="h-[2.5px] w-10 rounded-full bg-[#1d1d1f]/65" />
            <span className="h-[2px] w-14 rounded-full bg-[#1d1d1f]/25" />
            <span className="h-[2px] w-11 rounded-full bg-[#1d1d1f]/20" />
          </div>
        </div>
      );

    case 'before-after-comparator':
      return (
        <div className="relative flex h-[102px] w-full max-w-[246px] overflow-hidden rounded-[14px] border border-[var(--apple-separator)] shadow-2xs">
          <div className="flex w-1/2 flex-col justify-between bg-[var(--apple-bg-tertiary)] p-2.5 text-left">
            <span className="h-2 w-10 rounded-full bg-[var(--apple-label-tertiary)]/35" />
            <span className="text-[10.5px] font-medium text-[var(--apple-label-secondary)]">
              Before
            </span>
          </div>
          <div className="flex w-1/2 flex-col justify-between bg-[var(--apple-surface-elevated)] p-2.5 text-right">
            <span className="ml-auto h-2 w-12 rounded-full bg-[var(--apple-blue-fill)]/60" />
            <span className="text-[10.5px] font-semibold text-[var(--apple-link)]">After</span>
          </div>
          <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[var(--apple-blue-fill)]" />
          <span className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-sm">
            <SlidersHorizontal size={11} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      );

    case 'case-study-prototypes':
      return (
        <div className="w-full max-w-[248px] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3 shadow-2xs">
          <div className="flex items-center justify-between text-[10.5px] text-[var(--apple-label-tertiary)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--apple-link)]">
              <Sparkles size={11} strokeWidth={2} aria-hidden="true" />
              <span>Interactive Study</span>
            </span>
            <span className="tabular-nums">Live sandbox</span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="flex h-11 items-center justify-center rounded-[8px] border border-[var(--apple-blue)]/35 bg-[var(--apple-blue)]/10 text-[10px] font-semibold text-[var(--apple-link)]">
              A1
            </div>
            <div className="flex h-11 items-center justify-center rounded-[8px] bg-[var(--apple-bg-tertiary)] text-[10px] text-[var(--apple-label-secondary)]">
              A2
            </div>
            <div className="flex h-11 items-center justify-center rounded-[8px] bg-[var(--apple-bg-tertiary)] text-[10px] text-[var(--apple-label-secondary)]">
              A3
            </div>
          </div>
        </div>
      );

    case 'architecture-diagrams':
      return (
        <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--apple-label-primary)]">
          <span className="rounded-[9px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-3 py-2 shadow-2xs">
            Capture
          </span>
          <span className="text-[var(--apple-label-tertiary)]">→</span>
          <span className="rounded-[9px] border border-[var(--apple-blue)]/45 bg-[var(--apple-blue)]/10 px-3 py-2 font-semibold text-[var(--apple-link)]">
            Model
          </span>
          <span className="text-[var(--apple-label-tertiary)]">→</span>
          <span className="rounded-[9px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-3 py-2 shadow-2xs">
            Surface
          </span>
        </div>
      );

    case 'local-time-clock':
      return (
        <div className="rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-2.5 shadow-2xs">
          <LocalTimeClock variant="inline" />
        </div>
      );

    case 'reading-depth-switcher':
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="apple-segmented">
            <span className="apple-segmented-item apple-pill-shadow !min-h-[30px] bg-[var(--apple-control-thumb)] px-3.5 text-[12px] text-[var(--apple-label-primary)]">
              2-Min Skim
            </span>
            <span className="apple-segmented-item !min-h-[30px] px-3.5 text-[12px] text-[var(--apple-label-secondary)]">
              Full Case Study
            </span>
          </div>
          <span className="text-[11px] text-[var(--apple-label-tertiary)]">
            Syncs chapters &amp; audio length
          </span>
        </div>
      );

    case 'cursor-follower':
      return (
        <div className="relative flex h-[92px] w-full max-w-[232px] items-center justify-center">
          <div className="grid h-full w-full grid-cols-2 gap-3">
            <div className="rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]" />
            <div className="rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]" />
          </div>
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-0 h-full -translate-x-1/2 border-l border-dashed border-[var(--apple-separator-strong)]"
          />
          <span
            aria-hidden="true"
            className="relative z-10 h-2 w-2 -translate-x-2 translate-y-2.5 rounded-full bg-[var(--apple-label-primary)]/75 ring-2 ring-[var(--apple-bg)]"
          />
          <span
            className="relative z-10 -translate-y-1 translate-x-0.5 inline-flex items-center justify-center rounded-full px-4 py-2 text-[13px] font-medium leading-none tracking-[-0.012em] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]"
            style={{
              backgroundColor: 'rgba(48, 50, 56, 0.66)',
              backdropFilter: 'blur(18px) saturate(165%)',
              WebkitBackdropFilter: 'blur(18px) saturate(165%)',
              boxShadow:
                '0 0 0 0.5px rgba(255, 255, 255, 0.24) inset, 0 10px 24px -6px rgba(0, 0, 0, 0.24)',
            }}
          >
            View Details
          </span>
        </div>
      );

    case 'read-aloud-transcript':
      return (
        <div className="w-full max-w-[242px] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3 text-left shadow-2xs">
          <div className="space-y-1.5 border-l-2 border-[var(--apple-blue)] pl-2.5 text-[11px] leading-[1.45]">
            <p className="text-[var(--apple-label-tertiary)] opacity-75">
              Static spreadsheets broke whenever stalls moved.
            </p>
            <p className="rounded-[4px] bg-[var(--apple-bg-secondary)] px-1.5 py-0.5 font-medium text-[var(--apple-label-primary)]">
              One shared canvas locks live booth geometry.
            </p>
            <p className="text-[var(--apple-label-tertiary)] opacity-75">
              Click any sentence to seek audio instantly.
            </p>
          </div>
        </div>
      );

    case 'top-mesh-gradient':
      return (
        <div className="relative flex h-[98px] w-full max-w-[244px] flex-col justify-between overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-white p-3 text-left shadow-2xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[62px]"
            style={{
              backgroundImage:
                'radial-gradient(closest-side at 14% 8%, rgba(76,172,255,0.42), rgba(76,172,255,0)), radial-gradient(closest-side at 44% 0%, rgba(124,244,198,0.38), rgba(124,244,198,0)), radial-gradient(closest-side at 68% 4%, rgba(255,236,110,0.44), rgba(255,236,110,0)), radial-gradient(closest-side at 88% 12%, rgba(255,118,178,0.38), rgba(255,118,178,0))',
              maskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.35) 65%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.35) 65%, transparent 100%)',
            }}
          />
          <div className="relative z-10 flex items-center justify-between text-[9.5px] font-medium text-[#54504a]">
            <span className="font-semibold text-[#181715]">Rohit Sai</span>
            <span>Work · About</span>
          </div>
          <div className="relative z-10 space-y-1">
            <div className="h-2 w-28 rounded-full bg-[#181715]/75" />
            <div className="h-1.5 w-36 rounded-full bg-[#67625b]/35" />
          </div>
        </div>
      );

    case 'cloud-atlas':
      return (
        <div
          className="relative flex h-[98px] w-full max-w-[244px] flex-col justify-between overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[#0a0a0a] p-3 text-left shadow-2xs"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 46% 85% at 44% 72%, rgba(109,91,192,0.85), rgba(58,46,122,0.45) 48%, transparent 78%), radial-gradient(ellipse 52% 60% at 18% 92%, rgba(58,46,122,0.82), transparent 72%), radial-gradient(ellipse 58% 66% at 84% 88%, rgba(109,91,192,0.72), rgba(58,46,122,0.35) 52%, transparent 78%)',
              filter: 'blur(4px)',
            }}
          />
          <div className="relative z-10 flex items-center justify-between text-[9.5px] font-medium text-[#FAF8F6]/75">
            <span className="font-semibold text-[#FAF8F6]">Cloud Atlas</span>
            <span>Three.js</span>
          </div>
          <div className="relative z-10 space-y-1">
            <div className="h-2 w-24 rounded-full bg-white/80" />
            <div className="h-1.5 w-32 rounded-full bg-white/35" />
          </div>
        </div>
      );

    case 'warp-text':
      return (
        <div className="relative flex h-[92px] w-[144px] items-center justify-center overflow-hidden rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-2xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[58px] w-[58px] rounded-full border border-[var(--apple-blue)]/25 bg-[radial-gradient(circle,rgba(0,113,227,0.12)_0%,rgba(0,113,227,0)_72%)]"
          />
          <div className="relative select-none font-display text-[22px] font-bold tracking-[-0.04em]">
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-[-1.5px] text-cyan-500/45"
            >
              Warp
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-[1.5px] text-rose-500/40"
            >
              Warp
            </span>
            <span className="relative text-[var(--apple-label-primary)]">
              Warp
            </span>
          </div>
        </div>
      );

    /* ── H. Editorial & Data ─────────────────────────────── */
    case 'section-headers-dividers':
      return (
        <div className="w-full max-w-[240px] space-y-1.5 text-left">
          <p className="text-[11px] font-medium text-[var(--apple-link)]">
            01 · Selected Work
          </p>
          <p className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]">
            Calm product craft
          </p>
          <div className="h-px w-full bg-[var(--apple-separator)]" />
        </div>
      );

    case 'structured-tables-lists':
      return (
        <div className="w-full max-w-[244px] divide-y divide-[var(--apple-separator-subtle)] rounded-[13px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3.5 text-[11.5px] shadow-2xs">
          {[
            ['Semantic Tokens', '25'],
            ['Production Components', '40'],
            ['Route Templates', '6'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2">
              <span className="text-[var(--apple-label-secondary)]">{k}</span>
              <span className="font-mono font-semibold tabular-nums text-[var(--apple-label-primary)]">
                {v}
              </span>
            </div>
          ))}
        </div>
      );

    case 'practice-timeline':
      return (
        <div className="w-full max-w-[235px] space-y-2.5 text-[11.5px]">
          {[
            ['2025–Now', 'Independent Practice'],
            ['2022–2025', 'Senior Product Designer'],
            ['2020–2022', 'Systems & UX Designer'],
          ].map(([yr, role], idx) => (
            <div key={yr} className="flex items-baseline gap-3">
              <span className="w-16 shrink-0 font-mono text-[10.5px] tabular-nums text-[var(--apple-link)]">
                {yr}
              </span>
              <span
                className={
                  idx === 0
                    ? 'font-semibold text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)]'
                }
              >
                {role}
              </span>
            </div>
          ))}
        </div>
      );

    case 'verified-metrics-callouts':
      return (
        <div className="flex items-center gap-6 text-center">
          <div>
            <p className="font-display text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-[var(--apple-label-primary)]">
              38%
            </p>
            <p className="text-[11px] text-[var(--apple-label-tertiary)]">Faster triage</p>
          </div>
          <div className="h-9 w-px bg-[var(--apple-separator)]" />
          <div>
            <p className="font-display text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-[var(--apple-label-primary)]">
              4.8:1
            </p>
            <p className="text-[11px] text-[var(--apple-label-tertiary)]">AA contrast</p>
          </div>
        </div>
      );

    case 'pull-quote-callout':
      return (
        <div className="w-full max-w-[244px] rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3.5 text-left shadow-2xs">
          <p className="text-[12px] font-medium leading-[1.48] text-[var(--apple-label-primary)]">
            “Hierarchy should come from space and typography before adding another surface.”
          </p>
        </div>
      );

    case 'community-garden-v1':
    case 'community-garden-v2':
      return (
        <div className="flex items-end justify-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F27E85]/20 text-[#C95E66]">
            <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#BC96E6]/25 text-[#8762B8]">
            <Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#97B8F0]/25 text-[#5078BA]">
            <Sparkles size={13} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      );

    default:
      return (
        <div className="flex items-center gap-2 text-[12px] text-[var(--apple-label-secondary)]">
          <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
          <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
        </div>
      );
  }
}
