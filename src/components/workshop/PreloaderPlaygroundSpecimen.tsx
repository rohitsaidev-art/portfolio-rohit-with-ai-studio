import { useCallback, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Maximize2,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wifi,
  Check,
} from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { ApplePreloader } from '../ApplePreloader';
import {
  DEFAULT_PRELOADER_CONFIG,
  getPreloaderEasingMeta,
  getPreloaderVariantMeta,
  normalizePreloaderConfig,
  PRELOADER_EASINGS,
  PRELOADER_VARIANTS,
  type PreloaderAppearanceMode,
  type PreloaderConfig,
  type PreloaderEasingId,
  type PreloaderNetworkSim,
  type PreloaderVariantId,
  type PreloaderWarmupSnapshot,
} from '../../utils/preloaderCoordinator';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type StageContextId = 'home' | 'work';
type StageBackdropId = 'ascii' | 'aurora' | 'clean';

function renderVariantMotif(id: PreloaderVariantId, isActive: boolean) {
  const stroke = isActive ? 'var(--apple-blue)' : 'var(--apple-label-tertiary)';
  switch (id) {
    case 'optical-focus':
      return (
        <div className="relative flex h-9 w-12 items-center justify-center rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)]/80">
          <span
            className="h-5 w-5 rounded-full border"
            style={{
              borderColor: stroke,
              background:
                'radial-gradient(circle, rgba(0,113,227,0.18), transparent 70%)',
            }}
          />
          <span
            className="absolute h-2 w-2 rounded-full"
            style={{ backgroundColor: stroke }}
          />
        </div>
      );
    case 'typographic-aperture':
      return (
        <div className="flex h-9 w-12 flex-col items-center justify-center gap-1 rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)]/80 px-2">
          <span className="h-[2.5px] w-7 rounded-full" style={{ backgroundColor: stroke }} />
          <span className="h-px w-8 bg-[var(--apple-separator-strong)]" />
        </div>
      );
    case 'horizon-silk':
      return (
        <div className="relative flex h-9 w-12 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)]/80">
          <span className="h-px w-full bg-[var(--apple-separator-strong)]" />
          <span
            className="absolute h-[2px] w-6 rounded-full"
            style={{ backgroundColor: stroke }}
          />
        </div>
      );
    case 'squircle-morph':
      return (
        <div className="flex h-9 w-12 items-center justify-center rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)]/80">
          <span
            className="h-5 w-7 rounded-[7px] border"
            style={{ borderColor: stroke }}
          />
        </div>
      );
    case 'atmospheric-wash':
      return (
        <div
          className="flex h-9 w-12 items-center justify-center rounded-[10px] border border-[var(--apple-separator)]"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(79,143,247,0.28), rgba(247,247,247,0.06) 72%)',
          }}
        >
          <span className="h-1.5 w-5 rounded-full" style={{ backgroundColor: stroke }} />
        </div>
      );
    case 'greeting-wheel':
      return (
        <div
          className="relative flex h-9 w-12 flex-col items-center justify-center gap-[1.5px] overflow-hidden rounded-[10px] border border-[var(--apple-separator)]"
          style={{
            background:
              'linear-gradient(135deg, #FAF8F6 0%, #FAF8F6 46%, #14080A 54%, #000000 100%)',
          }}
        >
          <span className="h-[2px] w-4 rounded-full bg-[var(--apple-label-tertiary)]/30 blur-[0.4px]" />
          <span
            className="rounded-[3px] px-1 text-[7.5px] font-medium leading-tight tracking-[-0.02em]"
            style={{ color: isActive ? 'var(--apple-blue)' : 'var(--apple-label-primary)' }}
          >
            नमस्ते
          </span>
          <span className="h-[2px] w-4 rounded-full bg-[#FFEDEB]/35 blur-[0.4px]" />
        </div>
      );
  }
}

export function PreloaderPlaygroundSpecimen() {
  const [config, setConfig] = useState<PreloaderConfig>({ ...DEFAULT_PRELOADER_CONFIG });
  const [stageActive, setStageActive] = useState(true);
  const [stageRunKey, setStageRunKey] = useState(1);
  const [portalActive, setPortalActive] = useState(false);
  const [portalRunKey, setPortalRunKey] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 0.5 | 0.25>(1);
  const [networkSim, setNetworkSim] = useState<PreloaderNetworkSim>('typical');
  const [scrubRatio, setScrubRatio] = useState<number | null>(null);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [stageContext, setStageContext] = useState<StageContextId>('home');
  const [stageBackdrop, setStageBackdrop] = useState<StageBackdropId>('ascii');
  const [syncPresetTiming, setSyncPresetTiming] = useState(true);
  const [copiedPreset, setCopiedPreset] = useState(false);

  const [warmupSnapshot, setWarmupSnapshot] = useState<PreloaderWarmupSnapshot>({
    progress: 0,
    settled: false,
    timedOut: false,
    elapsedMs: 0,
    tasks: [
      {
        id: 'fonts',
        label: 'Webfonts & optical metrics',
        detail: 'document.fonts.ready (Inter / Newsreader / Mono)',
        state: 'done',
        durationMs: 24,
      },
      {
        id: 'hero-media',
        label: 'Hero video & above-fold covers',
        detail: 'hero-intro.mp4 metadata + top 3 project plates',
        state: 'done',
        durationMs: 185,
      },
      {
        id: 'routes',
        label: 'Primary route bundles',
        detail: 'Work, About, Play & Case Study chunks',
        state: 'done',
        durationMs: 142,
      },
      {
        id: 'compositor',
        label: 'GPU & atmospheric shader settle',
        detail: 'Dual rAF frame lock (GradientASCII / SoftAurora)',
        state: 'done',
        durationMs: 210,
      },
    ],
  });

  const activeMeta = useMemo(
    () => getPreloaderVariantMeta(config.variant),
    [config.variant],
  );
  const activeEasing = useMemo(
    () => getPreloaderEasingMeta(config.easing),
    [config.easing],
  );

  const totalMs = config.minDurationMs + config.exitDurationMs;
  const elapsedScrubMs =
    scrubRatio !== null ? Math.round(scrubRatio * totalMs) : null;

  const triggerReplay = useCallback(() => {
    playTick();
    setScrubRatio(null);
    setStageActive(true);
    setStageRunKey((k) => k + 1);
  }, []);

  const handleSelectVariant = (id: PreloaderVariantId) => {
    playTick();
    const meta = getPreloaderVariantMeta(id);
    setScrubRatio(null);
    setConfig((prev) =>
      normalizePreloaderConfig({
        ...prev,
        variant: id,
        ...(syncPresetTiming
          ? {
              minDurationMs: meta.recommendedFloorMs,
              exitDurationMs: meta.recommendedExitMs,
              easing: meta.recommendedEasing,
            }
          : {}),
      }),
    );
    setStageActive(true);
    setStageRunKey((k) => k + 1);
  };

  const handleTestFullscreen = () => {
    playTick();
    setScrubRatio(null);
    setStageActive(false);
    setPortalRunKey((k) => k + 1);
    setPortalActive(true);
  };

  const handleReset = () => {
    playTick();
    setConfig({ ...DEFAULT_PRELOADER_CONFIG });
    setPlaybackSpeed(1);
    setNetworkSim('typical');
    setReducedPreview(false);
    setScrubRatio(null);
    setStageActive(true);
    setStageRunKey((k) => k + 1);
    showToast('Preloader playground reset to baseline');
  };

  const handleCopyPreset = async () => {
    const payload = {
      selectedVariant: config.variant,
      variantName: activeMeta.name,
      config,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      playSuccessChime();
      setCopiedPreset(true);
      showToast(`Copied "${activeMeta.name}" preloader config`);
      window.setTimeout(() => setCopiedPreset(false), 1800);
    } catch {
      showToast('Clipboard copy unavailable');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Six Apple-Esque Preloader Variation Cards */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
              6 Iterations &amp; Variations · Click any card to replay
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[var(--apple-label-secondary)]">
            <input
              type="checkbox"
              checked={syncPresetTiming}
              onChange={(e) => {
                playTick();
                setSyncPresetTiming(e.target.checked);
              }}
              className="accent-[var(--apple-blue)]"
            />
            <span>Apply each variation&apos;s signature curve &amp; timing</span>
          </label>
        </div>

        <div
          role="radiogroup"
          aria-label="Preloader animation variations"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PRELOADER_VARIANTS.map((variant) => {
            const selected = config.variant === variant.id;
            return (
              <button
                key={variant.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectVariant(variant.id)}
                className={`group flex cursor-pointer flex-col justify-between rounded-[16px] border p-3.5 text-left transition-[transform,border-color,background-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)] ${
                  selected
                    ? 'border-[var(--apple-blue)] bg-[var(--apple-surface-elevated)] ring-1 ring-[var(--apple-blue)]/25'
                    : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  {renderVariantMotif(variant.id, selected)}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                      selected
                        ? 'bg-[var(--apple-blue)]/12 text-[var(--apple-link)]'
                        : 'bg-[var(--apple-bg)]/80 text-[var(--apple-label-tertiary)]'
                    }`}
                  >
                    {variant.tagline}
                  </span>
                </div>
                <div className="mt-3">
                  <p
                    className={`text-[13px] font-semibold leading-snug tracking-[-0.01em] ${
                      selected
                        ? 'text-[var(--apple-link)]'
                        : 'text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {variant.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-[1.42] text-[var(--apple-label-tertiary)]">
                    {variant.philosophy}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Playback Bar & Contained Hero Viewport Stage */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerReplay}
              className="apple-btn-primary !min-h-[34px] !px-4 !py-1 !text-[12.5px]"
            >
              <Play size={12} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={handleTestFullscreen}
              className="apple-btn-tonal !min-h-[34px] !px-3.5 !py-1 !text-[12.5px]"
            >
              <Maximize2 size={13} strokeWidth={2} aria-hidden="true" />
              <span>Test Fullscreen</span>
            </button>

            <div
              role="group"
              aria-label="Playback speed"
              className="apple-segmented !p-0.5"
            >
              {([1, 0.5, 0.25] as const).map((spd) => {
                const active = playbackSpeed === spd && scrubRatio === null;
                return (
                  <button
                    key={spd}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      playTick();
                      setPlaybackSpeed(spd);
                      setScrubRatio(null);
                      setStageActive(true);
                      setStageRunKey((k) => k + 1);
                    }}
                    className={`apple-segmented-item !min-h-[28px] px-2.5 text-[11.5px] tabular-nums ${
                      active
                        ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    {spd}×
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Preview page context"
              className="apple-segmented !p-0.5"
            >
              {(
                [
                  { id: 'home', label: 'Home Hero' },
                  { id: 'work', label: 'Work Grid' },
                ] as const
              ).map((ctx) => (
                <button
                  key={ctx.id}
                  type="button"
                  aria-pressed={stageContext === ctx.id}
                  onClick={() => {
                    playTick();
                    setStageContext(ctx.id);
                  }}
                  className={`apple-segmented-item !min-h-[28px] px-2.5 text-[11.5px] ${
                    stageContext === ctx.id
                      ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {ctx.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Preview background atmosphere"
              className="apple-segmented !p-0.5"
            >
              {(
                [
                  { id: 'ascii', label: 'ASCII' },
                  { id: 'aurora', label: 'Aurora' },
                  { id: 'clean', label: 'Clean' },
                ] as const
              ).map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  aria-pressed={stageBackdrop === bg.id}
                  onClick={() => {
                    playTick();
                    setStageBackdrop(bg.id);
                  }}
                  className={`apple-segmented-item !min-h-[28px] px-2.5 text-[11.5px] ${
                    stageBackdrop === bg.id
                      ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>

            {config.variant === 'greeting-wheel' && (
              <div
                role="group"
                aria-label="Greeting wheel studio surface"
                className="apple-segmented !p-0.5"
              >
                {(
                  [
                    { id: 'auto', label: 'Auto' },
                    { id: 'light', label: 'Light' },
                    { id: 'dark', label: 'Dark' },
                  ] as const
                ).map((modeOption) => (
                  <button
                    key={modeOption.id}
                    type="button"
                    aria-pressed={config.appearance === modeOption.id}
                    onClick={() => {
                      playTick();
                      setConfig((prev) =>
                        normalizePreloaderConfig({
                          ...prev,
                          appearance: modeOption.id as PreloaderAppearanceMode,
                        }),
                      );
                      if (!stageActive && scrubRatio === null) {
                        setStageActive(true);
                        setStageRunKey((k) => k + 1);
                      }
                    }}
                    className={`apple-segmented-item !min-h-[28px] px-2.5 text-[11.5px] ${
                      config.appearance === modeOption.id
                        ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    {modeOption.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              aria-pressed={reducedPreview}
              onClick={() => {
                playTick();
                setReducedPreview((v) => !v);
                setStageActive(true);
                setStageRunKey((k) => k + 1);
              }}
              className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors duration-[220ms] ${
                reducedPreview
                  ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                  : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {reducedPreview ? 'Reduced Motion: On' : 'Reduced Motion'}
            </button>
          </div>
        </div>

        {/* Simulated Viewport Frame */}
        <div className="overflow-hidden rounded-[22px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] shadow-[var(--shadow-apple-subtle)]">
          {/* Mini browser chrome */}
          <div className="flex items-center justify-between border-b border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-4 py-2 text-[11px] text-[var(--apple-label-tertiary)]">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--apple-separator-strong)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--apple-separator-strong)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--apple-separator-strong)]" />
            </div>
            <span className="font-mono tracking-[0.02em]">
              rohitsai.design{stageContext === 'work' ? '/work' : '/'}
            </span>
            <span className="font-mono tabular-nums">
              {scrubRatio !== null
                ? `Scrub · ${elapsedScrubMs}ms`
                : stageActive
                  ? warmupSnapshot.settled
                    ? 'Revealing'
                    : 'Warming'
                  : 'Settled'}
            </span>
          </div>

          <div className="relative h-[340px] w-full sm:h-[380px]">
            <ApplePreloader
              active={stageActive}
              runKey={stageRunKey}
              config={config}
              mode="contained"
              playbackSpeed={playbackSpeed}
              networkSim={networkSim}
              scrubRatio={scrubRatio}
              forceReducedMotion={reducedPreview}
              onWarmupUpdate={setWarmupSnapshot}
              onComplete={() => setStageActive(false)}
            >
              <SimulatedPortfolioCanvas
                context={stageContext}
                backdrop={stageBackdrop}
              />
            </ApplePreloader>
          </div>
        </div>

        {/* Interactive Frame-by-Frame Timeline Scrubber */}
        <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--apple-label-secondary)]">
            <Clock size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Timeline Scrubber</span>
          </div>
          <input
            type="range"
            aria-label="Scrub preloader timeline"
            min={0}
            max={1}
            step={0.01}
            value={scrubRatio ?? (stageActive ? warmupSnapshot.progress : 1)}
            onChange={(e) => {
              setStageActive(true);
              setScrubRatio(Number(e.target.value));
            }}
            className="min-w-[160px] flex-1 accent-[var(--apple-blue)]"
          />
          <span className="font-mono text-[11.5px] tabular-nums text-[var(--apple-label-primary)]">
            {scrubRatio !== null
              ? `${elapsedScrubMs}ms / ${totalMs}ms`
              : `${totalMs}ms total`}
          </span>
          {scrubRatio !== null && (
            <button
              type="button"
              onClick={triggerReplay}
              className="rounded-full border border-[var(--apple-separator)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--apple-link)] hover:border-[var(--apple-blue)]"
            >
              Resume Live
            </button>
          )}
        </div>
      </div>

      {/* 3. Live Warmup Telemetry & Parameter Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Real Warmup & Network Readiness Monitor */}
        <div className="space-y-4 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-[var(--apple-label-primary)]">
                <ShieldCheck
                  size={15}
                  strokeWidth={1.9}
                  className="text-[var(--apple-blue)]"
                  aria-hidden="true"
                />
                <span>Backend Warmup &amp; Readiness</span>
              </h3>
              <p className="mt-1 text-[12.5px] leading-[1.45] text-[var(--apple-label-secondary)]">
                Runs while the preloader plays so the live site unveils with fonts, hero media, and lazy routes settled.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
              <Wifi size={12.5} strokeWidth={1.9} aria-hidden="true" />
              <span>Network Simulation</span>
            </span>
            <div className="apple-segmented !p-0.5" role="group" aria-label="Network simulation">
              {(
                [
                  { id: 'cached', label: 'Cached' },
                  { id: 'typical', label: 'Typical' },
                  { id: 'slow-3g', label: 'Slow 3G' },
                ] as const
              ).map((net) => (
                <button
                  key={net.id}
                  type="button"
                  aria-pressed={networkSim === net.id}
                  onClick={() => {
                    playTick();
                    setNetworkSim(net.id);
                    setScrubRatio(null);
                    setStageActive(true);
                    setStageRunKey((k) => k + 1);
                  }}
                  className={`apple-segmented-item !min-h-[26px] px-2 text-[11px] ${
                    networkSim === net.id
                      ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {net.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="space-y-2.5">
            {warmupSnapshot.tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[var(--apple-label-primary)]">
                    {task.label}
                  </p>
                  <p className="truncate text-[11px] text-[var(--apple-label-tertiary)]">
                    {task.detail}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10.5px] tabular-nums ${
                    task.state === 'done'
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : task.state === 'timeout'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : task.state === 'skipped'
                          ? 'bg-[var(--apple-bg-secondary)] text-[var(--apple-label-tertiary)]'
                          : 'bg-[var(--apple-blue)]/12 text-[var(--apple-link)]'
                  }`}
                >
                  {task.state === 'done'
                    ? `Ready · ${task.durationMs ?? 0}ms`
                    : task.state === 'timeout'
                      ? 'Ceiling'
                      : task.state === 'skipped'
                        ? 'Off'
                        : 'Warming…'}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-[var(--apple-separator-subtle)] pt-3 text-[11.5px] text-[var(--apple-label-tertiary)]">
            <span>Fail-safe unlock guarantee</span>
            <span className="font-mono tabular-nums text-[var(--apple-label-primary)]">
              ≤ {config.maxTimeoutMs}ms hard cap
            </span>
          </div>
        </div>

        {/* Right: Easing, Timing & Copy Tuning */}
        <div className="space-y-4 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-[var(--apple-label-primary)]">
                <Sparkles
                  size={15}
                  strokeWidth={1.9}
                  className="text-[var(--apple-blue)]"
                  aria-hidden="true"
                />
                <span>Motion &amp; Choreography Controls</span>
              </h3>
              <p className="mt-1 text-[12.5px] text-[var(--apple-label-secondary)]">
                {activeEasing.note}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset preloader controls"
              className="apple-btn-icon h-8 w-8 bg-[var(--apple-bg-secondary)] text-[var(--apple-label-secondary)]"
            >
              <RotateCcw size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="preloader-easing-select"
                className="block text-[12px] font-medium text-[var(--apple-label-primary)]"
              >
                Deceleration Curve
              </label>
              <select
                id="preloader-easing-select"
                value={config.easing}
                onChange={(e) => {
                  playTick();
                  setConfig((prev) =>
                    normalizePreloaderConfig({
                      ...prev,
                      easing: e.target.value as PreloaderEasingId,
                    }),
                  );
                }}
                className="apple-input mt-1.5 w-full rounded-[10px] px-3 py-1.5 text-[12.5px]"
              >
                {PRELOADER_EASINGS.map((ease) => (
                  <option key={ease.id} value={ease.id}>
                    {ease.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[12px]">
                <label htmlFor="preloader-floor-range" className="font-medium text-[var(--apple-label-primary)]">
                  Choreography Floor
                </label>
                <span className="font-mono tabular-nums text-[var(--apple-link)]">
                  {config.minDurationMs}ms
                </span>
              </div>
              <input
                id="preloader-floor-range"
                type="range"
                min={450}
                max={3400}
                step={20}
                value={config.minDurationMs}
                onChange={(e) =>
                  setConfig((prev) =>
                    normalizePreloaderConfig({
                      ...prev,
                      minDurationMs: Number(e.target.value),
                    }),
                  )
                }
                className="mt-2.5 w-full accent-[var(--apple-blue)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-[12px]">
                <label htmlFor="preloader-exit-range" className="font-medium text-[var(--apple-label-primary)]">
                  Exit Reveal Veil
                </label>
                <span className="font-mono tabular-nums text-[var(--apple-link)]">
                  {config.exitDurationMs}ms
                </span>
              </div>
              <input
                id="preloader-exit-range"
                type="range"
                min={240}
                max={1300}
                step={20}
                value={config.exitDurationMs}
                onChange={(e) =>
                  setConfig((prev) =>
                    normalizePreloaderConfig({
                      ...prev,
                      exitDurationMs: Number(e.target.value),
                    }),
                  )
                }
                className="mt-2.5 w-full accent-[var(--apple-blue)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-[12px]">
                <label htmlFor="preloader-timeout-range" className="font-medium text-[var(--apple-label-primary)]">
                  Fail-Safe Ceiling
                </label>
                <span className="font-mono tabular-nums text-[var(--apple-link)]">
                  {config.maxTimeoutMs}ms
                </span>
              </div>
              <input
                id="preloader-timeout-range"
                type="range"
                min={1400}
                max={6000}
                step={100}
                value={config.maxTimeoutMs}
                onChange={(e) =>
                  setConfig((prev) =>
                    normalizePreloaderConfig({
                      ...prev,
                      maxTimeoutMs: Number(e.target.value),
                    }),
                  )
                }
                className="mt-2.5 w-full accent-[var(--apple-blue)]"
              />
            </div>

            {config.variant === 'greeting-wheel' ? (
              <>
                <div>
                  <label
                    htmlFor="preloader-greeting-subtext-input"
                    className="block text-[12px] font-medium text-[var(--apple-label-primary)]"
                  >
                    Bilingual Subtext (under Shubhodayam)
                  </label>
                  <input
                    id="preloader-greeting-subtext-input"
                    type="text"
                    value={config.greetingSubtext}
                    maxLength={48}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        greetingSubtext: e.target.value,
                      }))
                    }
                    className="apple-input mt-1.5 w-full rounded-[10px] px-3 py-1.5 text-[12.5px]"
                  />
                </div>

                <div>
                  <span className="block text-[12px] font-medium text-[var(--apple-label-primary)]">
                    Greeting Studio Surface
                  </span>
                  <div
                    role="group"
                    aria-label="Greeting studio surface selector"
                    className="apple-segmented mt-1.5 w-full !p-0.5"
                  >
                    {(
                      [
                        { id: 'auto', label: 'Auto (Site)' },
                        { id: 'light', label: 'Light Studio' },
                        { id: 'dark', label: 'Dark Obsidian' },
                      ] as const
                    ).map((modeOption) => (
                      <button
                        key={modeOption.id}
                        type="button"
                        aria-pressed={config.appearance === modeOption.id}
                        onClick={() => {
                          playTick();
                          setConfig((prev) =>
                            normalizePreloaderConfig({
                              ...prev,
                              appearance: modeOption.id as PreloaderAppearanceMode,
                            }),
                          );
                        }}
                        className={`apple-segmented-item flex-1 !min-h-[28px] px-2 text-[11.5px] ${
                          config.appearance === modeOption.id
                            ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                            : 'text-[var(--apple-label-secondary)]'
                        }`}
                      >
                        {modeOption.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="preloader-wordmark-input"
                    className="block text-[12px] font-medium text-[var(--apple-label-primary)]"
                  >
                    Wordmark Text
                  </label>
                  <input
                    id="preloader-wordmark-input"
                    type="text"
                    value={config.wordmarkText}
                    maxLength={32}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        wordmarkText: e.target.value || 'Rohit Sai',
                      }))
                    }
                    className="apple-input mt-1.5 w-full rounded-[10px] px-3 py-1.5 text-[12.5px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preloader-subtitle-input"
                    className="block text-[12px] font-medium text-[var(--apple-label-primary)]"
                  >
                    Subtitle Caption
                  </label>
                  <input
                    id="preloader-subtitle-input"
                    type="text"
                    value={config.subtitleText}
                    maxLength={44}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        subtitleText: e.target.value,
                      }))
                    }
                    className="apple-input mt-1.5 w-full rounded-[10px] px-3 py-1.5 text-[12.5px]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--apple-separator-subtle)] pt-3.5">
            {(
              [
                { key: 'showProgressReadout', label: 'Progress Readout' },
                { key: 'warmupHeroMedia', label: 'Warmup Hero Media' },
                { key: 'warmupRoutes', label: 'Preload Route Chunks' },
              ] as const
            ).map((toggle) => {
              const on = config[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    playTick();
                    setConfig((prev) => ({
                      ...prev,
                      [toggle.key]: !prev[toggle.key],
                    }));
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors duration-[220ms] ${
                    on
                      ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                      : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                  }`}
                >
                  <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />
                  <span>{toggle.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-4 py-3">
            <div className="flex items-center gap-2 text-[12px] text-[var(--apple-label-secondary)]">
              <Eye size={13.5} strokeWidth={1.9} aria-hidden="true" />
              <span>
                Active preset: <strong className="font-semibold text-[var(--apple-label-primary)]">{activeMeta.name}</strong> ({config.variant})
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyPreset}
              className="apple-btn-primary !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
            >
              {copiedPreset ? (
                <Check size={12} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Copy size={12} strokeWidth={2} aria-hidden="true" />
              )}
              <span>{copiedPreset ? 'Copied Preset JSON' : 'Copy Choice for Deployment'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Portal Test Runner (only active when user clicks "Test Fullscreen") */}
      <ApplePreloader
        active={portalActive}
        runKey={portalRunKey}
        config={config}
        mode="portal"
        playbackSpeed={playbackSpeed}
        networkSim={networkSim}
        forceReducedMotion={reducedPreview}
        onWarmupUpdate={setWarmupSnapshot}
        onComplete={() => {
          setPortalActive(false);
          playSuccessChime();
          showToast(`"${activeMeta.name}" reveal complete`);
        }}
        onDismissPortal={() => setPortalActive(false)}
      />
    </div>
  );
}

/**
 * Miniature faithful preview of Rohit's homepage hero & work grid inside
 * the contained preloader stage so veil dissolution & scale settle are authentic.
 */
function SimulatedPortfolioCanvas({
  context,
  backdrop,
}: {
  context: StageContextId;
  backdrop: StageBackdropId;
}) {
  const featured = PROJECTS.slice(0, 3);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--apple-bg)] text-[var(--apple-label-primary)]">
      {/* Subtle atmospheric header hint matching GradientASCII / SoftAurora */}
      {backdrop !== 'clean' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[190px]"
          style={{
            backgroundImage:
              backdrop === 'ascii'
                ? 'radial-gradient(75% 85% at 50% 10%, rgba(79,143,247,0.16), rgba(180,208,255,0.06) 55%, transparent 100%)'
                : 'radial-gradient(72% 88% at 58% 0%, rgba(225,0,255,0.14), rgba(247,247,247,0.04) 56%, transparent 100%)',
          }}
        />
      )}

      {/* Simulated Top Navigation */}
      <div className="relative z-10 mx-auto flex max-w-[820px] items-center justify-between px-6 py-4 text-[12px]">
        <span className="font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]">
          Rohit Sai
        </span>
        <div className="flex items-center gap-4 text-[var(--apple-label-secondary)]">
          <span className={context === 'work' ? 'font-medium text-[var(--apple-label-primary)]' : ''}>
            Work
          </span>
          <span>About</span>
          <span>Play</span>
        </div>
      </div>

      {context === 'home' ? (
        <div className="relative z-10 mx-auto max-w-[820px] px-6 pt-6">
          <div className="max-w-[540px]">
            <h4 className="font-display text-[28px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--apple-label-primary)] sm:text-[34px]">
              Designing thoughtful{' '}
              <span className="inline-flex h-[24px] w-[48px] items-center justify-center rounded-full bg-gradient-to-br from-slate-200 to-slate-400 align-middle text-[9px] font-medium text-slate-800 shadow-xs sm:h-[28px] sm:w-[56px]">
                reel
              </span>
              <br />
              digital products, end to end.
            </h4>
            <p className="mt-2.5 text-[12.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
              Partnering with founders and teams on clear interfaces, systems, and web craft.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {featured.map((proj) => (
              <div
                key={proj.slug}
                className="overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-2xs"
              >
                <div className="h-[88px] w-full overflow-hidden bg-[var(--apple-bg-secondary)]">
                  <img
                    src={proj.coverImage}
                    alt={proj.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-3 py-2">
                  <p className="truncate text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    {proj.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto max-w-[820px] px-6 pt-4">
          <p className="font-display text-[26px] font-semibold tracking-[-0.03em] text-[var(--apple-label-primary)]">
            Work
          </p>
          <div className="mt-2.5 flex items-center gap-1.5">
            {['All Work', 'SaaS', 'Mobile', 'Web', 'Brand'].map((pill, idx) => (
              <span
                key={pill}
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                  idx === 0
                    ? 'border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)]'
                }`}
              >
                {pill}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {featured.map((proj) => (
              <div
                key={proj.slug}
                className="relative h-[155px] overflow-hidden rounded-[14px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]"
              >
                <img
                  src={proj.coverImage}
                  alt={proj.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/30 p-3">
                  <p className="text-[11.5px] font-semibold text-white">
                    {proj.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
