import { useId, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CrumpledPaper,
  type CrumpleFinishPreset,
  type CrumpleFoldMode,
  type CrumpleRatioPreset,
  type CrumpleStartState,
  type CrumpleTriggerMode,
} from '../../crumpled/CrumpledPaper';
import {
  DEFAULT_CRUMPLED_LETTER_DATA_URL,
  STUDIO_POSTCARD_DATA_URL,
} from '../../crumpled/defaultLetterArtwork';
import { PROJECTS } from '../../data/projects';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type StageBackdrop = 'auto' | 'light' | 'dark';
type TransitionKind = 'tween' | 'spring';

interface CrumpledConfig {
  artworkId: string;
  trigger: CrumpleTriggerMode;
  startState: CrumpleStartState;
  replay: boolean;
  fold: CrumpleFoldMode;
  shape: number;
  ratio: CrumpleRatioPreset;
  width: number;
  paper: string;
  borderPx: number;
  radiusPx: number;
  creases: number;
  finish: CrumpleFinishPreset;
  light: number;
  ballSize: number;
  shadowPreset: 'warm' | 'charcoal' | 'soft' | 'none';
  transitionType: TransitionKind;
  duration: number;
  stiffness: number;
  damping: number;
  useManualProgress: boolean;
  manualProgress: number;
}

const ARTWORK_OPTIONS = [
  {
    id: 'archival-letter',
    label: 'Archival Letter',
    src: DEFAULT_CRUMPLED_LETTER_DATA_URL,
    alt: 'Handwritten archival letter on warm ivory paper',
  },
  {
    id: 'studio-postcard',
    label: 'Deccan Dusk Print',
    src: STUDIO_POSTCARD_DATA_URL,
    alt: 'Deccan Dusk print edition on matte rag paper',
  },
  {
    id: 'stallsync',
    label: PROJECTS[0]?.title ?? 'StallSync',
    src: PROJECTS[0]?.coverImage ?? DEFAULT_CRUMPLED_LETTER_DATA_URL,
    alt: PROJECTS[0]?.coverAlt ?? 'Case study artwork',
  },
  {
    id: 'precognition',
    label: PROJECTS[1]?.title ?? 'Precognition',
    src: PROJECTS[1]?.coverImage ?? STUDIO_POSTCARD_DATA_URL,
    alt: PROJECTS[1]?.coverAlt ?? 'Case study artwork',
  },
] as const;

const PAPER_TONES = [
  { label: 'Ivory', hex: '#F4F0E7' },
  { label: 'Vellum', hex: '#EDE2CC' },
  { label: 'Pure', hex: '#FAF9F6' },
  { label: 'Kraft', hex: '#D8C3A4' },
  { label: 'Slate', hex: '#E6E9EE' },
] as const;

const SHADOW_MAP: Record<CrumpledConfig['shadowPreset'], string> = {
  warm: 'rgba(28, 22, 14, 0.42)',
  charcoal: 'rgba(10, 10, 12, 0.52)',
  soft: 'rgba(28, 22, 14, 0.22)',
  none: 'rgba(0, 0, 0, 0)',
};

const DEFAULT_CONFIG: CrumpledConfig = {
  artworkId: 'archival-letter',
  trigger: 'hover',
  startState: 'crumpled',
  replay: true,
  fold: 'thirds',
  shape: 1,
  ratio: '4:5',
  width: 280,
  paper: '#F4F0E7',
  borderPx: 0,
  radiusPx: 0,
  creases: 60,
  finish: 'satin',
  light: 60,
  ballSize: 140,
  shadowPreset: 'warm',
  transitionType: 'tween',
  duration: 1.2,
  stiffness: 180,
  damping: 22,
  useManualProgress: false,
  manualProgress: 0.45,
};

function SegmentedRow<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/85 p-1"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              if (!active) {
                playTick();
                onChange(opt.id);
              }
            }}
            className={`flex-1 cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
              active
                ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Interactive WebGL2 3D Crumpled Paper Reveal Specimen for the Component Library
 * and Custom Interactive Components tab. Prominently stages the live WebGL2
 * sheet and progressively discloses all variable controls under a clean
 * collapsed-by-default accordion.
 */
export function CrumpledPaperSpecimen() {
  const [config, setConfig] = useState<CrumpledConfig>(() => ({ ...DEFAULT_CONFIG }));
  const [stageBackdrop, setStageBackdrop] = useState<StageBackdrop>('auto');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const accordionId = useId();
  const triggerId = `${accordionId}-trigger`;
  const panelId = `${accordionId}-panel`;

  const updateField = <K extends keyof CrumpledConfig>(key: K, value: CrumpledConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const activeArtwork = useMemo(
    () => ARTWORK_OPTIONS.find((item) => item.id === config.artworkId) ?? ARTWORK_OPTIONS[0],
    [config.artworkId],
  );

  const transitionProp = useMemo(
    () =>
      config.transitionType === 'spring'
        ? {
            type: 'spring' as const,
            stiffness: config.stiffness,
            damping: config.damping,
            mass: 1,
          }
        : {
            type: 'tween' as const,
            duration: config.duration,
            ease: [0.3, 0, 0.2, 1] as [number, number, number, number],
            delay: 0,
          },
    [config.transitionType, config.duration, config.stiffness, config.damping],
  );

  const handleReset = () => {
    playTick();
    setConfig({ ...DEFAULT_CONFIG });
  };

  const handleCopyJson = async () => {
    const payload = JSON.stringify(
      {
        trigger: config.trigger,
        startState: config.startState,
        replay: config.replay,
        fold: config.fold,
        shape: config.shape,
        ratio: config.ratio,
        width: config.width,
        paper: config.paper,
        border: `${config.borderPx}px`,
        radius: `${config.radiusPx}px`,
        creases: config.creases,
        finish: config.finish,
        light: config.light,
        ballSize: config.ballSize,
        shadow: SHADOW_MAP[config.shadowPreset],
        transition: transitionProp,
        ...(config.useManualProgress ? { manualProgress: config.manualProgress } : {}),
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
      playSuccessChime();
      setCopiedJson(true);
      showToast({
        message: 'Copied Crumpled Paper settings JSON',
        tone: 'success',
      });
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  const stageBgClass =
    stageBackdrop === 'light'
      ? 'bg-[#f6f3ed] text-[#181715]'
      : stageBackdrop === 'dark'
        ? 'bg-[#0e0e10] text-[#f5f5f7]'
        : 'bg-[var(--apple-bg-secondary)]/65 text-[var(--apple-label-primary)]';

  const triggerHint = config.useManualProgress
    ? `Manual scrub active (${Math.round(config.manualProgress * 100)}% crumpled)`
    : config.trigger === 'hover'
      ? 'Hover over the paper ball to unfold · Move cursor to rake studio light across creases'
      : config.trigger === 'click'
        ? 'Click the paper to unfold or crumple back · Space / Enter supported'
        : config.trigger === 'inView'
          ? 'Unfolds automatically when entering the viewport'
          : 'Unfolds progressively as you scroll past the viewport center';

  return (
    <div className="space-y-4">
      {/* Live Interactive WebGL2 Stage */}
      <div
        className={`relative flex min-h-[460px] flex-col items-center justify-between overflow-hidden rounded-[22px] border border-[var(--apple-separator-subtle)] p-5 transition-colors duration-200 sm:p-7 ${stageBgClass}`}
      >
        {/* Minimal Stage Top Bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'hover', label: 'Hover' },
                { id: 'click', label: 'Click' },
              ] as const
            ).map((mode) => {
              const active = !config.useManualProgress && config.trigger === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    playTick();
                    setConfig((prev) => ({
                      ...prev,
                      trigger: mode.id,
                      useManualProgress: false,
                    }));
                  }}
                  className={`min-h-[30px] cursor-pointer rounded-full border px-3 text-[11.5px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
                    active
                      ? 'border-black/15 bg-white text-[#1c1917] shadow-2xs dark:border-white/20 dark:bg-white/15 dark:text-white'
                      : 'border-black/8 bg-black/[0.03] opacity-75 hover:opacity-100 dark:border-white/10 dark:bg-white/[0.04]'
                  }`}
                >
                  {mode.label} to Unfold
                </button>
              );
            })}
          </div>

          <div
            role="radiogroup"
            aria-label="Preview stage surface"
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-black/10 bg-black/[0.04] p-0.5 dark:border-white/12 dark:bg-white/[0.06]"
          >
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'light', label: 'Light' },
                { id: 'dark', label: 'Dark' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={stageBackdrop === mode.id}
                onClick={() => {
                  playTick();
                  setStageBackdrop(mode.id);
                }}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  stageBackdrop === mode.id
                    ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* WebGL2 Crumpled Paper Object */}
        <div className="my-10 flex flex-1 items-center justify-center">
          <CrumpledPaper
            image={activeArtwork.src}
            alt={activeArtwork.alt}
            trigger={config.trigger}
            startState={config.startState}
            replay={config.replay}
            fold={config.fold}
            shape={config.shape}
            ratio={config.ratio}
            paper={config.paper}
            border={`${config.borderPx}px`}
            radius={`${config.radiusPx}px`}
            creases={config.creases}
            finish={config.finish}
            light={config.light}
            ballSize={config.ballSize}
            shadow={SHADOW_MAP[config.shadowPreset]}
            transition={transitionProp}
            manualProgress={config.useManualProgress ? config.manualProgress : undefined}
            style={{ width: config.width }}
          />
        </div>

        <p className="text-center text-[11.5px] opacity-65">{triggerHint}</p>
      </div>

      {/* Progressive Disclosure Accordion for All Variable Settings */}
      <div className="overflow-hidden rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]">
        <button
          id={triggerId}
          type="button"
          aria-expanded={settingsOpen}
          aria-controls={panelId}
          onClick={() => {
            playTick();
            setSettingsOpen((prev) => !prev);
          }}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--apple-bg-secondary)]/55"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--apple-bg-secondary)] text-[var(--apple-label-secondary)] transition-colors group-hover:text-[var(--apple-label-primary)]">
              <SlidersHorizontal size={14} strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--apple-label-primary)]">
                Component Settings &amp; Variables
              </p>
              <p className="truncate text-[12px] text-[var(--apple-label-tertiary)]">
                Trigger, fold pattern, shape seed, ratio, creases, finish, raking light, ball scale &amp; motion
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 text-[12px] font-medium text-[var(--apple-label-secondary)]">
            <span className="hidden sm:inline">{settingsOpen ? 'Hide' : 'Configure'}</span>
            <ChevronDown
              size={15}
              strokeWidth={1.9}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                settingsOpen ? 'rotate-180 text-[var(--apple-blue)]' : ''
              }`}
            />
          </span>
        </button>

        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          hidden={!settingsOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            settingsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-5 border-t border-[var(--apple-separator-subtle)] p-5">
              {/* Group 1: Artwork & Interaction Trigger */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Printed Artwork (`image`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Sheet artwork preset"
                    value={config.artworkId}
                    options={ARTWORK_OPTIONS.map((a) => ({ id: a.id, label: a.label }))}
                    onChange={(next) => updateField('artworkId', next)}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Interaction Trigger (`trigger`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Unfold trigger mode"
                    value={config.trigger}
                    options={[
                      { id: 'hover', label: 'Hover' },
                      { id: 'click', label: 'Click' },
                      { id: 'inView', label: 'In View' },
                      { id: 'scroll', label: 'Scroll' },
                    ]}
                    onChange={(next) => updateField('trigger', next)}
                  />
                </div>
              </div>

              {/* Conditional Trigger Controls + Manual Scrub */}
              <div className="grid grid-cols-1 gap-4 rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/45 p-3.5 sm:grid-cols-2">
                <div className="flex flex-col justify-center gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
                      Manual Scrub (`manualProgress`)
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={config.useManualProgress}
                      onClick={() => {
                        playTick();
                        updateField('useManualProgress', !config.useManualProgress);
                      }}
                      className={`relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                        config.useManualProgress
                          ? 'bg-[var(--apple-blue)]'
                          : 'bg-[var(--apple-separator-strong)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-[16px] w-[16px] rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          config.useManualProgress ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                  </div>
                  {config.useManualProgress && (
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        aria-label="Manual crumple progress"
                        min={0}
                        max={1}
                        step={0.01}
                        value={config.manualProgress}
                        onChange={(e) => updateField('manualProgress', Number(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer accent-[var(--apple-blue)]"
                      />
                      <span className="w-10 text-right font-mono text-[11px] tabular-nums text-[var(--apple-label-tertiary)]">
                        {Math.round(config.manualProgress * 100)}%
                      </span>
                    </div>
                  )}
                </div>

                {config.trigger === 'click' ? (
                  <div>
                    <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                      Initial Click State (`startState`)
                    </p>
                    <SegmentedRow
                      ariaLabel="Initial click state"
                      value={config.startState}
                      options={[
                        { id: 'crumpled', label: 'Crumpled' },
                        { id: 'flat', label: 'Flat' },
                      ]}
                      onChange={(next) => updateField('startState', next)}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
                        Replay on Exit (`replay`)
                      </p>
                      <p className="text-[11px] text-[var(--apple-label-tertiary)]">
                        Re-crumples when leaving viewport (`inView` mode)
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={config.replay}
                      onClick={() => {
                        playTick();
                        updateField('replay', !config.replay);
                      }}
                      className={`relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                        config.replay
                          ? 'bg-[var(--apple-blue)]'
                          : 'bg-[var(--apple-separator-strong)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-[16px] w-[16px] rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          config.replay ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>

              {/* Group 2: Fold, Finish, Aspect Ratio, Shadow */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Letter Fold (`fold`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Letter fold pattern"
                    value={config.fold}
                    options={[
                      { id: 'none', label: 'None' },
                      { id: 'half', label: 'Half' },
                      { id: 'thirds', label: 'Thirds' },
                    ]}
                    onChange={(next) => updateField('fold', next)}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Paper Finish (`finish`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Paper specular finish"
                    value={config.finish}
                    options={[
                      { id: 'matte', label: 'Matte' },
                      { id: 'satin', label: 'Satin' },
                      { id: 'gloss', label: 'Gloss' },
                    ]}
                    onChange={(next) => updateField('finish', next)}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Cast Shadow (`shadow`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Drop shadow intensity"
                    value={config.shadowPreset}
                    options={[
                      { id: 'warm', label: 'Warm' },
                      { id: 'charcoal', label: 'Deep' },
                      { id: 'soft', label: 'Soft' },
                      { id: 'none', label: 'None' },
                    ]}
                    onChange={(next) => updateField('shadowPreset', next)}
                  />
                </div>
              </div>

              {/* Aspect Ratio + Paper Backing Tone */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Aspect Ratio (`ratio`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Sheet aspect ratio"
                    value={config.ratio}
                    options={[
                      { id: '4:5', label: '4:5' },
                      { id: '3:4', label: '3:4' },
                      { id: '2:3', label: '2:3' },
                      { id: '1:1', label: '1:1' },
                      { id: '4:3', label: '4:3' },
                      { id: '3:2', label: '3:2' },
                    ]}
                    onChange={(next) => updateField('ratio', next)}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                      Paper Back &amp; Border (`paper`)
                    </p>
                    <span className="font-mono text-[11px] uppercase text-[var(--apple-label-tertiary)]">
                      {config.paper}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {PAPER_TONES.map((tone) => {
                      const active = config.paper.toLowerCase() === tone.hex.toLowerCase();
                      return (
                        <button
                          key={tone.hex}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playTick();
                            updateField('paper', tone.hex);
                          }}
                          className={`flex cursor-pointer items-center gap-1.5 rounded-[9px] border px-2 py-1.5 text-left transition-colors ${
                            active
                              ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/[0.08]'
                              : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 hover:border-[var(--apple-separator-strong)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: tone.hex }}
                          />
                          <span className="truncate text-[11px] font-medium text-[var(--apple-label-primary)]">
                            {tone.label}
                          </span>
                        </button>
                      );
                    })}
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 px-2 py-1.5 hover:border-[var(--apple-separator-strong)]">
                      <input
                        type="color"
                        aria-label="Pick custom paper back color"
                        value={config.paper}
                        onChange={(e) => updateField('paper', e.target.value)}
                        className="h-3.5 w-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="truncate text-[11px] font-medium text-[var(--apple-label-primary)]">
                        Hex
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Group 3: Numeric Sliders Grid */}
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-shape`} className="font-semibold text-[var(--apple-label-primary)]">
                      Shape Seed (`shape`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      #{config.shape}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-shape`}
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={config.shape}
                    onChange={(e) => updateField('shape', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-creases`} className="font-semibold text-[var(--apple-label-primary)]">
                      Crease Memory (`creases`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.creases}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-creases`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={config.creases}
                    onChange={(e) => updateField('creases', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-light`} className="font-semibold text-[var(--apple-label-primary)]">
                      Raking Light (`light`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.light}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-light`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={config.light}
                    onChange={(e) => updateField('light', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-ball`} className="font-semibold text-[var(--apple-label-primary)]">
                      Crumpled Ball Scale (`ballSize`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.ballSize}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-ball`}
                    type="range"
                    min={60}
                    max={200}
                    step={5}
                    value={config.ballSize}
                    onChange={(e) => updateField('ballSize', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-border`} className="font-semibold text-[var(--apple-label-primary)]">
                      Paper Margin (`border`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.borderPx}px
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-border`}
                    type="range"
                    min={0}
                    max={28}
                    step={2}
                    value={config.borderPx}
                    onChange={(e) => updateField('borderPx', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-radius`} className="font-semibold text-[var(--apple-label-primary)]">
                      Corner Radius (`radius`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.radiusPx}px
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-radius`}
                    type="range"
                    min={0}
                    max={28}
                    step={2}
                    value={config.radiusPx}
                    onChange={(e) => updateField('radiusPx', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-width`} className="font-semibold text-[var(--apple-label-primary)]">
                      Sheet Width (`style.width`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.width}px
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-width`}
                    type="range"
                    min={200}
                    max={360}
                    step={10}
                    value={config.width}
                    onChange={(e) => updateField('width', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <p className="mb-1 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Transition Physics (`transition.type`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Transition physics type"
                    value={config.transitionType}
                    options={[
                      { id: 'tween', label: 'Tween' },
                      { id: 'spring', label: 'Spring' },
                    ]}
                    onChange={(next) => updateField('transitionType', next)}
                  />
                </div>

                {config.transitionType === 'tween' ? (
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11.5px]">
                      <label htmlFor={`${accordionId}-dur`} className="font-semibold text-[var(--apple-label-primary)]">
                        Duration (`duration`)
                      </label>
                      <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                        {config.duration.toFixed(2)}s
                      </span>
                    </div>
                    <input
                      id={`${accordionId}-dur`}
                      type="range"
                      min={0.4}
                      max={2.4}
                      step={0.1}
                      value={config.duration}
                      onChange={(e) => updateField('duration', Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <label htmlFor={`${accordionId}-stiff`} className="font-semibold text-[var(--apple-label-primary)]">
                          Stiffness
                        </label>
                        <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                          {config.stiffness}
                        </span>
                      </div>
                      <input
                        id={`${accordionId}-stiff`}
                        type="range"
                        min={60}
                        max={400}
                        step={10}
                        value={config.stiffness}
                        onChange={(e) => updateField('stiffness', Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <label htmlFor={`${accordionId}-damp`} className="font-semibold text-[var(--apple-label-primary)]">
                          Damping
                        </label>
                        <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                          {config.damping}
                        </span>
                      </div>
                      <input
                        id={`${accordionId}-damp`}
                        type="range"
                        min={8}
                        max={48}
                        step={1}
                        value={config.damping}
                        onChange={(e) => updateField('damping', Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Footer: Reset & Copy JSON */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
                <p className="text-[11.5px] text-[var(--apple-label-tertiary)]">
                  Copy props JSON to reuse this exact WebGL2 CrumpledPaper preset anywhere.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 py-1.5 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)] active:scale-[0.97]"
                  >
                    <RotateCcw size={12.5} strokeWidth={1.8} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--apple-blue-fill)] px-3.5 py-1.5 text-[12px] font-medium text-white transition-[opacity,transform] hover:opacity-92 active:scale-[0.97]"
                  >
                    {copiedJson ? (
                      <>
                        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                        <span>Copied JSON</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12.5} strokeWidth={1.85} aria-hidden="true" />
                        <span>Copy Config</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CrumpledPaperSpecimen;
