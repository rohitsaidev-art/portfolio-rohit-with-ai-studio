import { useId, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { SITE_CONFIG } from '../../data/site';
import {
  DEFAULT_WARP_TEXT_CONFIG,
  WARP_TEXT_PRESETS,
  WarpText,
  WarpTextHeading,
  type WarpTextConfig,
  type WarpTextLensMode,
} from '../WarpText';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type PlaygroundStageMode = 'heading-hover' | 'standalone';

interface HeadlineSample {
  id: string;
  label: string;
  eyebrow: string;
  text: string;
  lead: string;
  headingClass: string;
}

const HEADLINE_SAMPLES: readonly HeadlineSample[] = [
  {
    id: 'home',
    label: 'Home H1',
    eyebrow: 'Selected Practice',
    text: SITE_CONFIG.hero.headline,
    lead: SITE_CONFIG.hero.intro,
    headingClass: 'type-display max-w-[26ch] text-balance',
  },
  {
    id: 'work',
    label: 'Work H1',
    eyebrow: 'Work Archive',
    text: 'Selected product design & systems',
    lead: 'Case studies spanning enterprise software, spatial tools, mobile utilities, and brand craft.',
    headingClass: 'type-title-1 max-w-[24ch] text-balance',
  },
  {
    id: 'case-study',
    label: 'Case Study H1',
    eyebrow: 'SaaS · Spatial Operations',
    text: 'StallSync: Spatial floor allocation',
    lead: 'Replacing fragmented spreadsheets with a live map and structured four-state approval workflow.',
    headingClass: 'type-title-1 max-w-[24ch] text-balance',
  },
  {
    id: 'notes',
    label: 'Design Log H1',
    eyebrow: 'Design Log',
    text: 'Calm density in operational software',
    lead: 'Notes on typography, spatial rhythm, and keeping high-stakes interfaces legible under pressure.',
    headingClass: 'type-title-1 max-w-[24ch] text-balance',
  },
];

const LENS_OPTIONS: readonly { id: WarpTextLensMode; label: string }[] = [
  { id: 'bulge', label: 'Bulge' },
  { id: 'pinch', label: 'Pinch' },
  { id: 'swirl', label: 'Swirl' },
];

export function WarpTextSpecimen() {
  const [config, setConfig] = useState<WarpTextConfig>(() => ({
    ...DEFAULT_WARP_TEXT_CONFIG,
  }));
  const [stageMode, setStageMode] = useState<PlaygroundStageMode>('heading-hover');
  const [sampleId, setSampleId] = useState<string>('home');
  const [customHeadline, setCustomHeadline] = useState<string>('');
  const [replayKey, setReplayKey] = useState<number>(0);
  const [headingPhase, setHeadingPhase] = useState<'appearing' | 'ready' | 'warping'>('appearing');
  const [settingsOpen, setSettingsOpen] = useState<boolean>(true);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  const accordionId = useId();
  const triggerId = `${accordionId}-trigger`;
  const panelId = `${accordionId}-panel`;

  const activeSample =
    HEADLINE_SAMPLES.find((sample) => sample.id === sampleId) ?? HEADLINE_SAMPLES[0];

  const activeHeadline = customHeadline.trim() || activeSample.text;

  const serializedJson = useMemo(() => JSON.stringify(config, null, 2), [config]);

  const updateField = <K extends keyof WarpTextConfig>(
    key: K,
    value: WarpTextConfig[K],
  ) => {
    setConfig((prev) => ({
      ...prev,
      presetId: key === 'presetId' ? (value as string) : 'custom',
      [key]: value,
    }));
  };

  const applyPreset = (presetId: string) => {
    const found = WARP_TEXT_PRESETS.find((preset) => preset.id === presetId);
    if (!found) return;
    playTick();
    setConfig({ ...found.config });
  };

  const handleReplayAppear = () => {
    playTick();
    setHeadingPhase('appearing');
    setReplayKey((k) => k + 1);
  };

  const handleReset = () => {
    playTick();
    setConfig({ ...DEFAULT_WARP_TEXT_CONFIG });
    setCustomHeadline('');
    setSampleId('home');
    showToast({
      message: 'Warp Text settings reset to Optical Glass',
      tone: 'info',
    });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializedJson);
      playSuccessChime();
      setCopiedJson(true);
      showToast({
        message: 'Copied Warp Text settings JSON',
        tone: 'success',
      });
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
      showToast({
        message: 'Clipboard copy unavailable',
        tone: 'info',
      });
    }
  };

  const activePreset = WARP_TEXT_PRESETS.find((p) => p.id === config.presetId);

  const phaseCaption =
    headingPhase === 'appearing'
      ? 'Running TechText appear animation...'
      : headingPhase === 'warping'
        ? 'Warp lens active (move cursor across letters or click for ripple)'
        : 'Appear complete. Hover over the headline to test Warp Text.';

  return (
    <div className="space-y-4">
      {/* Top Bar: Presets + Stage Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Warp Text optical presets"
          className="flex flex-wrap items-center gap-1.5"
        >
          {WARP_TEXT_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
                  active
                    ? 'border-[var(--apple-label-primary)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                    : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/65 text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="radiogroup"
          aria-label="Warp Text preview stage"
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/85 p-0.5"
        >
          {(
            [
              { id: 'heading-hover', label: 'Portfolio H1 (Appear + Hover)' },
              { id: 'standalone', label: 'Standalone Display' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={stageMode === mode.id}
              onClick={() => {
                playTick();
                setStageMode(mode.id);
              }}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                stageMode === mode.id
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                  : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Interactive Preview Stage */}
      <div className="relative overflow-hidden rounded-[22px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] transition-colors duration-200">
        {stageMode === 'heading-hover' ? (
          <div className="px-6 py-8 sm:px-9 sm:py-10">
            {/* Sample Headline Switcher + Replay Appear */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--apple-separator-subtle)] pb-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {HEADLINE_SAMPLES.map((sample) => {
                  const selected = sample.id === sampleId && !customHeadline.trim();
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        playTick();
                        setSampleId(sample.id);
                        setCustomHeadline('');
                        setHeadingPhase('appearing');
                        setReplayKey((k) => k + 1);
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                        selected
                          ? 'bg-[var(--apple-control-tonal)] text-[var(--apple-label-primary)]'
                          : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                      }`}
                    >
                      {sample.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleReplayAppear}
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 text-[11.5px] font-medium text-[var(--apple-label-primary)] whitespace-nowrap transition-[background-color,transform] duration-150 hover:bg-[var(--apple-bg-secondary)] active:scale-[0.97]"
              >
                <RotateCcw size={12} strokeWidth={1.9} aria-hidden="true" />
                <span>Replay Appear</span>
              </button>
            </div>

            {/* Authentic Portfolio Header Context */}
            <div className="max-w-[780px] py-3">
              <p className="type-eyebrow mb-3 text-[var(--apple-label-tertiary)]">
                {activeSample.eyebrow}
              </p>

              <WarpTextHeading
                key={`${sampleId}-${replayKey}`}
                text={activeHeadline}
                className={`${activeSample.headingClass} cursor-default`}
                warpConfig={config}
                delayMs={40}
                onPhaseChange={setHeadingPhase}
              />

              <p className="type-lead mt-4 max-w-[58ch] text-[var(--apple-label-secondary)]">
                {activeSample.lead}
              </p>
            </div>

            {/* Quiet Lifecycle Caption & Custom Headline Input */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
              <p className="text-[12px] text-[var(--apple-label-tertiary)]">
                {phaseCaption}
              </p>
              <input
                type="text"
                value={customHeadline}
                onChange={(e) => setCustomHeadline(e.target.value)}
                placeholder="Type a custom headline to test..."
                aria-label="Custom headline preview text"
                className="w-full max-w-[260px] rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-1.5 text-[12px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--apple-blue)]"
              />
            </div>
          </div>
        ) : (
          <div className="px-6 py-6 sm:px-8">
            <WarpText
              text={customHeadline.trim() || 'Optical\nTypography'}
              config={config}
              align="center"
              fontSize="clamp(2.8rem, 7vw, 5.5rem)"
              fontWeight={700}
              letterSpacing="-0.045em"
              lineHeight={0.95}
              className="min-h-[280px] w-full text-[var(--apple-label-primary)]"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
              <p className="text-[12px] text-[var(--apple-label-tertiary)]">
                Move cursor across the canvas to warp typography. Click anywhere for a shockwave ripple.
              </p>
              <input
                type="text"
                value={customHeadline}
                onChange={(e) => setCustomHeadline(e.target.value)}
                placeholder="Type display text..."
                aria-label="Custom standalone display text"
                className="w-full max-w-[240px] rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 py-1.5 text-[12px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--apple-blue)]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Settings & Copyable JSON Panel */}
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
                Warp Distortion Controls &amp; Settings JSON
              </p>
              <p className="truncate text-[12px] text-[var(--apple-label-tertiary)]">
                {activePreset
                  ? activePreset.note
                  : 'Custom lens mode, pointer strength, radius, refraction, chromatic split, and fluid drift'}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 text-[12px] font-medium text-[var(--apple-label-secondary)]">
            <span className="hidden sm:inline">{settingsOpen ? 'Hide' : 'Configure'}</span>
            <ChevronDown
              size={15}
              strokeWidth={1.9}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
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
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            settingsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-5 border-t border-[var(--apple-separator-subtle)] p-5">
              {/* Row 1: Lens Mode + Interaction Toggles */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Lens Mode
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Optical lens mode"
                    className="inline-flex rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] p-0.5"
                  >
                    {LENS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={config.lens === opt.id}
                        onClick={() => {
                          playTick();
                          updateField('lens', opt.id);
                        }}
                        className={`cursor-pointer rounded-[8px] px-3 py-1 text-[12px] font-medium transition-colors ${
                          config.lens === opt.id
                            ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                            : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={config.hoverOnly}
                    onClick={() => {
                      playTick();
                      updateField('hoverOnly', !config.hoverOnly);
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                      config.hoverOnly
                        ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                        : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    Hover-Only: {config.hoverOnly ? 'On' : 'Off'}
                  </button>

                  <button
                    type="button"
                    aria-pressed={config.ripple}
                    onClick={() => {
                      playTick();
                      updateField('ripple', !config.ripple);
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                      config.ripple
                        ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                        : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    Hover Ripple: {config.ripple ? 'On' : 'Off'}
                  </button>

                  <button
                    type="button"
                    aria-pressed={config.clickRipple}
                    onClick={() => {
                      playTick();
                      updateField('clickRipple', !config.clickRipple);
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                      config.clickRipple
                        ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                        : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    Click Shockwave: {config.clickRipple ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Row 2: 8 Precision Optical & Fluid Sliders */}
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-pointerStrength`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Hover Distortion
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.pointerStrength.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-pointerStrength`}
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.01}
                    value={config.pointerStrength}
                    onChange={(e) => updateField('pointerStrength', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-pointerInfluence`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Lens Radius
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.pointerInfluence.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-pointerInfluence`}
                    type="range"
                    min={0.12}
                    max={1.2}
                    step={0.02}
                    value={config.pointerInfluence}
                    onChange={(e) => updateField('pointerInfluence', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-refraction`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Refraction Split
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.refraction.toFixed(3)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-refraction`}
                    type="range"
                    min={0}
                    max={0.08}
                    step={0.002}
                    value={config.refraction}
                    onChange={(e) => updateField('refraction', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-chromatic`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Chromatic RGB
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {Math.round(config.chromatic * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-chromatic`}
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={config.chromatic}
                    onChange={(e) => updateField('chromatic', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-warpStrength`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Fluid Warp
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.warpStrength.toFixed(3)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-warpStrength`}
                    type="range"
                    min={0}
                    max={0.25}
                    step={0.005}
                    value={config.warpStrength}
                    onChange={(e) => updateField('warpStrength', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-warpScale`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Noise Scale
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.warpScale.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-warpScale`}
                    type="range"
                    min={0.5}
                    max={4}
                    step={0.05}
                    value={config.warpScale}
                    onChange={(e) => updateField('warpScale', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-speed`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Fluid Speed
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.speed.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-speed`}
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={config.speed}
                    onChange={(e) => updateField('speed', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div className={config.hoverOnly ? 'opacity-50' : ''}>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-idleDrift`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Idle Drift
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.hoverOnly ? 'Off' : config.idleDrift.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-idleDrift`}
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.02}
                    disabled={config.hoverOnly}
                    value={config.idleDrift}
                    onChange={(e) => updateField('idleDrift', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)] disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Row 3: Live Copyable Settings JSON */}
              <div className="rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/50 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Settings JSON (Paste back in chat to apply across all H1 headers)
                  </span>
                  <span className="font-mono text-[10.5px] text-[var(--apple-label-tertiary)]">
                    WarpTextConfig
                  </span>
                </div>
                <pre className="max-h-[184px] overflow-auto rounded-[10px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] p-3 font-mono text-[11.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
                  {serializedJson}
                </pre>
              </div>

              {/* Footer: Reset & Copy JSON */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
                <p className="text-[11.5px] text-[var(--apple-label-tertiary)]">
                  Dial in the distortion feel here, then copy and paste the JSON to wire it into every portfolio H1.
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
                        <span>Copy Settings JSON</span>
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

export default WarpTextSpecimen;
