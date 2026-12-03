import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { ResolvedTheme } from '../../utils/appearance';
import type { VisualPaletteId } from '../../utils/workshopStore';
import { EASE_APPLE } from '../../utils/motion';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';
import { ComponentMiniPreview } from './ComponentMiniPreview';
import { FoldedLetterSpecimen } from './FoldedLetterSpecimen';
import { CrumpledPaperSpecimen } from './CrumpledPaperSpecimen';
import { DeskCopierSpecimen } from './DeskCopierSpecimen';
import { ArchitecturalTransitionSpecimen } from './ArchitecturalTransitionSpecimen';
import { HaloTransitionSpecimen } from './HaloTransitionSpecimen';
import { InteractiveBookSpecimen } from './InteractiveBookSpecimen';
import { PreloaderPlaygroundSpecimen } from './PreloaderPlaygroundSpecimen';
import { WarpTextSpecimen } from './WarpTextSpecimen';
import {
  CassettePlayerSpecimen,
  IPodPlayerSpecimen,
} from './ComponentSpecimensSecondary';
import {
  LiquidLensLabStage,
  type LiquidLensCardVariant,
} from '../LiquidLensLabStage';
import type { LiquidLensAxis, LiquidLensOpticalConfig } from '../LiquidLens';

export type CustomInteractiveId =
  | 'halo-page-transition'
  | 'architectural-page-transition'
  | 'folded-letter'
  | 'crumpled-paper'
  | 'interactive-book'
  | 'cassette-player'
  | 'ipod-player'
  | 'desk-copier'
  | 'liquid-lens'
  | 'warp-text'
  | 'apple-preloader';

interface CustomInteractiveEntry {
  id: CustomInteractiveId;
  title: string;
  shortSubtitle: string;
  description: string;
  specPath: string;
  specLabel: string;
  miniPreviewId?: string;
}

const CUSTOM_INTERACTIVE_ITEMS: readonly CustomInteractiveEntry[] = [
  {
    id: 'halo-page-transition',
    title: 'Halo Page Transition',
    shortSubtitle: 'Live site-wide transition',
    description:
      'Tune the live site-wide chromatic wavefront, radial feather, blur, and flare settings with real View Transition triggers.',
    specPath: '/design-system/components?component=halo-page-transition',
    specLabel: 'Component spec',
    miniPreviewId: 'halo-page-transition',
  },
  {
    id: 'architectural-page-transition',
    title: 'Architectural Transition',
    shortSubtitle: '8-step blueprint veil',
    description:
      'Architectural drafting veil with calibrated datum lines, compass arcs, and timeline scrubber.',
    specPath: '/design-system/components?component=architectural-page-transition',
    specLabel: 'Component spec',
    miniPreviewId: 'architectural-page-transition',
  },
  {
    id: 'folded-letter',
    title: 'Tri-Fold 3D Letter',
    shortSubtitle: 'CSS 3D spring letter',
    description:
      'Zero-dependency A4 tri-fold paper sheet with staggered damped-spring unfolding, ink bleed-through, and pointer-tracked hover tilt.',
    specPath: '/design-system/components?component=folded-letter',
    specLabel: 'Component spec',
    miniPreviewId: 'folded-letter',
  },
  {
    id: 'crumpled-paper',
    title: '3D Crumpled Paper',
    shortSubtitle: 'WebGL2 paper physics',
    description:
      'Real-time WebGL2 3D paper-ball mesh that unfolds into a crisp print with residual crease memory and cursor-driven raking light.',
    specPath: '/design-system/components?component=crumpled-paper',
    specLabel: 'Component spec',
    miniPreviewId: 'crumpled-paper',
  },
  {
    id: 'interactive-book',
    title: 'Interactive 3D Book',
    shortSubtitle: 'WebGL2 sketchbook',
    description:
      'Two-page spring-curl notebook with deep brown, fawn, and custom cover leatherette/suede finishes, foil stamping, and interior ruling.',
    specPath: '/design-system/components?component=interactive-book',
    specLabel: 'Component spec',
    miniPreviewId: 'interactive-book',
  },
  {
    id: 'cassette-player',
    title: 'Music Cassette Deck',
    shortSubtitle: 'Audio & chapter deck',
    description:
      'Tactile Braun-inspired & classic cassette deck with rotating reels, synthesized audio playback, and case-study chapter scrubbers.',
    specPath: '/design-system/components?component=cassette-player',
    specLabel: 'Component spec',
    miniPreviewId: 'cassette-player',
  },
  {
    id: 'ipod-player',
    title: 'iPod Classic',
    shortSubtitle: 'Click Wheel player',
    description:
      'Interactive Click Wheel media player in WebGL2 brushed aluminum (v2) and 2001 white polycarbonate (v1) with working menu hierarchy.',
    specPath: '/design-system/components?component=ipod-player',
    specLabel: 'Component spec',
    miniPreviewId: 'ipod-player',
  },
  {
    id: 'desk-copier',
    title: 'JB·01 Desk Copier',
    shortSubtitle: 'Tactile print machine',
    description:
      'Industrial desk copier that extrudes freshly printed archival sheets with mechanical stepper-motor Web Audio acoustics.',
    specPath: '/design-system/components?component=desk-copier',
    specLabel: 'Component spec',
    miniPreviewId: 'desk-copier',
  },
  {
    id: 'liquid-lens',
    title: 'Liquid Lens Carousel',
    shortSubtitle: 'WebGL2 optical deck',
    description:
      'Refractive WebGL2 edge meniscus and chromatic dispersion deck powering the homepage v2 project showcase.',
    specPath: '/design-system/carousel-lab?tab=liquid-lens',
    specLabel: 'Open Carousel Lab',
  },
  {
    id: 'warp-text',
    title: 'Warp Text',
    shortSubtitle: 'WebGL2 hover typography',
    description:
      'Interactive WebGL2 optical distortion shader for portfolio headlines that activates smoothly on hover after the TechText appear animation finishes.',
    specPath: '/design-system/components?component=warp-text',
    specLabel: 'Component spec',
    miniPreviewId: 'warp-text',
  },
  {
    id: 'apple-preloader',
    title: 'Preloader Playground',
    shortSubtitle: '5 Apple reveal variations',
    description:
      'Interactive preloader sandbox with 5 pure-easing Apple reveal sequences, timeline scrubber, slow-mo playback, and synchronized font/media/route warmup telemetry.',
    specPath: '/design-system/components?component=apple-preloader',
    specLabel: 'Component spec',
    miniPreviewId: 'apple-preloader',
  },
];

const DEFAULT_LIQUID_PRESET: {
  optical: LiquidLensOpticalConfig;
  axis: LiquidLensAxis;
  cardVariant: LiquidLensCardVariant;
  autoGlide: boolean;
  glideSpeed: number;
  cardGap: number;
  cardRadius: number;
  showGuides: boolean;
} = {
  optical: {
    stripSize: 0.08,
    refraction: 1,
    dispersion: 0.8,
    meltBlur: 12,
    liquidRipple: 0,
    glassSheen: 0,
    edgeFade: 0.62,
    meniscusCurve: 1.35,
  },
  axis: 'horizontal',
  cardVariant: 'styled-card',
  autoGlide: true,
  glideSpeed: 0.85,
  cardGap: 24,
  cardRadius: 22,
  showGuides: false,
};

function LiquidLensMiniPreview() {
  return (
    <div className="relative flex h-[92px] w-[144px] items-center justify-center overflow-hidden rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] shadow-xs">
      {/* Left glass meniscus strip */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[26px] border-r border-white/25 bg-[linear-gradient(90deg,rgba(120,170,255,0.22),rgba(255,255,255,0.06))] backdrop-blur-[2px]" />
      {/* Center card deck */}
      <div className="flex items-center gap-2">
        <div className="h-[58px] w-[38px] rounded-[7px] border border-black/10 bg-[var(--apple-surface-elevated)] opacity-65" />
        <div className="flex h-[66px] w-[72px] flex-col justify-between rounded-[9px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] p-2 shadow-xs">
          <div className="h-5 w-full rounded-[5px] bg-[linear-gradient(135deg,rgba(0,113,227,0.22),rgba(134,134,139,0.16))]" />
          <div className="space-y-1">
            <span className="block h-[3px] w-10 rounded-full bg-[var(--apple-label-primary)]/55" />
            <span className="block h-[2.5px] w-7 rounded-full bg-[var(--apple-label-tertiary)]/50" />
          </div>
        </div>
        <div className="h-[58px] w-[38px] rounded-[7px] border border-black/10 bg-[var(--apple-surface-elevated)] opacity-65" />
      </div>
      {/* Right glass meniscus strip */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[26px] border-l border-white/25 bg-[linear-gradient(270deg,rgba(120,170,255,0.22),rgba(255,255,255,0.06))] backdrop-blur-[2px]" />
    </div>
  );
}

function LiquidLensSpecimen({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [optical, setOptical] = useState<LiquidLensOpticalConfig>(
    DEFAULT_LIQUID_PRESET.optical,
  );
  const [cardVariant, setCardVariant] = useState<LiquidLensCardVariant>(
    DEFAULT_LIQUID_PRESET.cardVariant,
  );
  const [autoGlide, setAutoGlide] = useState<boolean>(
    DEFAULT_LIQUID_PRESET.autoGlide,
  );
  const [glideSpeed, setGlideSpeed] = useState<number>(
    DEFAULT_LIQUID_PRESET.glideSpeed,
  );
  const [cardGap, setCardGap] = useState<number>(DEFAULT_LIQUID_PRESET.cardGap);
  const [cardRadius, setCardRadius] = useState<number>(
    DEFAULT_LIQUID_PRESET.cardRadius,
  );
  const [showGuides, setShowGuides] = useState<boolean>(
    DEFAULT_LIQUID_PRESET.showGuides,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const updateOptical = <K extends keyof LiquidLensOpticalConfig>(
    key: K,
    value: LiquidLensOpticalConfig[K],
  ) => {
    setOptical((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    playTick();
    setOptical(DEFAULT_LIQUID_PRESET.optical);
    setCardVariant(DEFAULT_LIQUID_PRESET.cardVariant);
    setAutoGlide(DEFAULT_LIQUID_PRESET.autoGlide);
    setGlideSpeed(DEFAULT_LIQUID_PRESET.glideSpeed);
    setCardGap(DEFAULT_LIQUID_PRESET.cardGap);
    setCardRadius(DEFAULT_LIQUID_PRESET.cardRadius);
    setShowGuides(DEFAULT_LIQUID_PRESET.showGuides);
    showToast('Liquid Lens preset reset');
  };

  const handleCopyJson = async () => {
    const payload = {
      ...optical,
      axis: DEFAULT_LIQUID_PRESET.axis,
      cardVariant,
      stageHeight: 480,
      cardGap,
      cardRadius,
      autoGlide,
      glideSpeed,
      stepAside: false,
      showGuides,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      playSuccessChime();
      setCopied(true);
      showToast('Liquid Lens config copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Clipboard copy unavailable');
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[22px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/65">
        <LiquidLensLabStage
          axis="horizontal"
          cardVariant={cardVariant}
          stageHeight={460}
          cardGap={cardGap}
          cardRadius={cardRadius}
          autoGlide={autoGlide}
          glideSpeed={glideSpeed}
          stepAside={false}
          showGuides={showGuides}
          opticalConfig={optical}
          onNavigate={onNavigate}
        />
      </div>

      {/* Progressive-disclosure Settings Accordion */}
      <div className="overflow-hidden rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]">
        <button
          type="button"
          onClick={() => {
            playTick();
            setSettingsOpen((prev) => !prev);
          }}
          aria-expanded={settingsOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--apple-bg-secondary)]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--apple-blue)]"
        >
          <span className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--apple-label-primary)]">
            <SlidersHorizontal
              size={15}
              strokeWidth={1.85}
              className="text-[var(--apple-label-secondary)]"
              aria-hidden="true"
            />
            <span>Optical &amp; Stage Settings</span>
            <span className="text-[12px] font-normal text-[var(--apple-label-tertiary)]">
              {settingsOpen ? 'Hide parameters' : 'Strip, refraction, blur & glide'}
            </span>
          </span>
          <ChevronDown
            size={16}
            strokeWidth={1.9}
            aria-hidden="true"
            className={`text-[var(--apple-label-tertiary)] transition-transform duration-200 ${
              settingsOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {settingsOpen && (
            <motion.div
              key="liquid-settings-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: EASE_APPLE }}
              className="overflow-hidden"
            >
              <div className="space-y-5 border-t border-[var(--apple-separator)] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] p-0.5">
                    {(
                      [
                        { id: 'styled-card', label: 'Styled Card' },
                        { id: 'cover-only', label: 'Cover Only' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playTick();
                          setCardVariant(opt.id);
                        }}
                        className={`rounded-[8px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                          cardVariant === opt.id
                            ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                            : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTick();
                        setAutoGlide((v) => !v);
                      }}
                      className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                        autoGlide
                          ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                          : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      Auto-glide: {autoGlide ? 'On' : 'Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTick();
                        setShowGuides((v) => !v);
                      }}
                      className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                        showGuides
                          ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                          : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      Guides: {showGuides ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Strip Size
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {Math.round(optical.stripSize * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.08}
                      max={0.34}
                      step={0.01}
                      value={optical.stripSize}
                      onChange={(e) =>
                        updateOptical('stripSize', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Refraction
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {optical.refraction.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={optical.refraction}
                      onChange={(e) =>
                        updateOptical('refraction', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Dispersion
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {optical.dispersion.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={optical.dispersion}
                      onChange={(e) =>
                        updateOptical('dispersion', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Melt Blur
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {optical.meltBlur}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      step={1}
                      value={optical.meltBlur}
                      onChange={(e) =>
                        updateOptical('meltBlur', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Edge Fade
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {optical.edgeFade.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={optical.edgeFade}
                      onChange={(e) =>
                        updateOptical('edgeFade', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Meniscus Curve
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {optical.meniscusCurve.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={2.6}
                      step={0.05}
                      value={optical.meniscusCurve}
                      onChange={(e) =>
                        updateOptical('meniscusCurve', Number(e.target.value))
                      }
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Glide Speed
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {glideSpeed.toFixed(2)}×
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={2}
                      step={0.05}
                      value={glideSpeed}
                      onChange={(e) => setGlideSpeed(Number(e.target.value))}
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-[var(--apple-label-secondary)]">
                        Card Radius
                      </span>
                      <span className="tabular-nums text-[var(--apple-label-primary)]">
                        {cardRadius}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={32}
                      step={1}
                      value={cardRadius}
                      onChange={(e) => setCardRadius(Number(e.target.value))}
                      className="w-full accent-[var(--apple-blue)]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--apple-separator)] pt-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator)] px-3 py-1.5 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)] active:scale-[0.97]"
                  >
                    <RotateCcw size={13} strokeWidth={1.9} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--apple-blue-fill)] px-3.5 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-92 active:scale-[0.97]"
                  >
                    {copied ? (
                      <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                    ) : (
                      <Copy size={13} strokeWidth={1.9} aria-hidden="true" />
                    )}
                    <span>{copied ? 'Copied JSON' : 'Copy Config JSON'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function readInitialItemFromUrl(): CustomInteractiveId {
  if (typeof window === 'undefined') return 'folded-letter';
  const param = new URLSearchParams(window.location.search).get('item');
  if (
    param &&
    CUSTOM_INTERACTIVE_ITEMS.some((entry) => entry.id === param)
  ) {
    return param as CustomInteractiveId;
  }
  return 'folded-letter';
}

export interface CustomInteractiveSectionProps {
  sandboxPalette: VisualPaletteId;
  sandboxTheme: ResolvedTheme;
  onNavigate: (path: string) => void;
}

export function CustomInteractiveSection({
  sandboxPalette,
  sandboxTheme,
  onNavigate,
}: CustomInteractiveSectionProps) {
  const [activeId, setActiveId] = useState<CustomInteractiveId>(
    readInitialItemFromUrl,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('item') !== activeId) {
      url.searchParams.set('item', activeId);
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    }
  }, [activeId]);

  const activeEntry =
    CUSTOM_INTERACTIVE_ITEMS.find((entry) => entry.id === activeId) ??
    CUSTOM_INTERACTIVE_ITEMS[0];

  const handleSelect = (id: CustomInteractiveId) => {
    if (id === activeId) return;
    playTick();
    setActiveId(id);
  };

  const renderActiveSpecimen = () => {
    switch (activeId) {
      case 'folded-letter':
        return <FoldedLetterSpecimen />;
      case 'crumpled-paper':
        return <CrumpledPaperSpecimen />;
      case 'interactive-book':
        return <InteractiveBookSpecimen />;
      case 'cassette-player':
        return <CassettePlayerSpecimen />;
      case 'ipod-player':
        return <IPodPlayerSpecimen />;
      case 'desk-copier':
        return <DeskCopierSpecimen />;
      case 'liquid-lens':
        return <LiquidLensSpecimen onNavigate={onNavigate} />;
      case 'warp-text':
        return <WarpTextSpecimen />;
      case 'apple-preloader':
        return <PreloaderPlaygroundSpecimen />;
      case 'halo-page-transition':
        return <HaloTransitionSpecimen />;
      case 'architectural-page-transition':
        return <ArchitecturalTransitionSpecimen />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Visual Quick-Switcher Grid across all 8 bespoke interactive components */}
      <nav
        aria-label="Custom interactive components"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {CUSTOM_INTERACTIVE_ITEMS.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'true' : undefined}
              className={`group relative flex flex-col overflow-hidden rounded-[18px] border text-left transition-[transform,border-color,background-color] duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)] ${
                isActive
                  ? 'border-[var(--apple-blue)] bg-[var(--apple-surface-elevated)] ring-1 ring-[var(--apple-blue)]/25'
                  : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/55 hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)]/85'
              }`}
            >
              <div className="flex h-[112px] w-full items-center justify-center overflow-hidden bg-[var(--apple-bg-secondary)]/60 p-3">
                <div className="scale-[0.76] transition-transform duration-200 group-hover:scale-[0.81]">
                  {item.miniPreviewId ? (
                    <ComponentMiniPreview componentId={item.miniPreviewId} />
                  ) : (
                    <LiquidLensMiniPreview />
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-0.5 border-t border-[var(--apple-separator)]/70 px-3 py-2.5">
                <span
                  className={`text-[13px] leading-snug font-semibold tracking-[-0.01em] ${
                    isActive
                      ? 'text-[var(--apple-link)]'
                      : 'text-[var(--apple-label-primary)]'
                  }`}
                >
                  {item.title}
                </span>
                <span className="text-[11.5px] leading-snug text-[var(--apple-label-tertiary)]">
                  {item.shortSubtitle}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Active Interactive Component Stage (mounts one WebGL/interactive specimen at a time) */}
      <section
        aria-label={activeEntry.title}
        data-ds-sandbox="true"
        data-palette={sandboxPalette}
        data-theme={sandboxTheme}
        className="rounded-[26px] border border-[var(--apple-separator)] bg-[var(--apple-bg-primary)] p-5 sm:p-7"
      >
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--apple-separator)] pb-5">
          <div className="max-w-2xl space-y-1">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]">
              {activeEntry.title}
            </h2>
            <p className="text-[14.5px] leading-[1.55] text-[var(--apple-label-secondary)]">
              {activeEntry.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTick();
              onNavigate(activeEntry.specPath);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--apple-label-primary)] transition-colors hover:border-[var(--apple-blue)]/50 hover:text-[var(--apple-link)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]"
          >
            <span>{activeEntry.specLabel}</span>
            <ArrowUpRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_APPLE }}
          >
            {renderActiveSpecimen()}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
