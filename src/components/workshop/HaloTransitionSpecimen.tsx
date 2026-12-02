import { useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Check, Copy, Play, RotateCcw, Sparkles } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import {
  CHROMATIC_LENS_PRESET,
  DEFAULT_HALO_CONFIG,
  PRISM_BURST_PRESET,
  runFullPageHaloTransition,
  YELLOW_FLARE_PRESET,
  type HaloConfig,
  type HaloFlareMode,
} from '../../transition/haloTransition';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type PreviewPageId = 'home' | 'work' | 'stallsync';

const PRESETS: readonly {
  id: string;
  label: string;
  tagline: string;
  config: HaloConfig;
}[] = [
  {
    id: 'live-default',
    label: 'Live Site Default',
    tagline: 'Current Production',
    config: DEFAULT_HALO_CONFIG,
  },
  {
    id: 'chromatic-lens',
    label: 'Chromatic Lens',
    tagline: 'Higher Split & Tint',
    config: CHROMATIC_LENS_PRESET,
  },
  {
    id: 'prism-burst',
    label: 'Prism Burst',
    tagline: 'Expressive Dispersion',
    config: PRISM_BURST_PRESET,
  },
  {
    id: 'yellow-flare',
    label: 'Yellow Flare',
    tagline: 'Warm Editorial',
    config: YELLOW_FLARE_PRESET,
  },
];

function cloneHaloConfig(cfg: HaloConfig): HaloConfig {
  return {
    ...cfg,
    bend: { ...cfg.bend },
    focus: { ...cfg.focus },
  };
}

export function HaloTransitionSpecimen() {
  const [config, setConfig] = useState<HaloConfig>(() =>
    cloneHaloConfig(DEFAULT_HALO_CONFIG),
  );
  const [activePresetId, setActivePresetId] = useState<string>('live-default');
  const [pageId, setPageId] = useState<PreviewPageId>('home');
  const [copied, setCopied] = useState(false);

  const triggerFromEvent = (
    event: MouseEvent<HTMLElement>,
    nextPage?: PreviewPageId,
  ) => {
    playTick();
    const rect = event.currentTarget.getBoundingClientRect();
    const ox =
      event.clientX !== 0 ? event.clientX : rect.left + rect.width / 2;
    const oy =
      event.clientY !== 0 ? event.clientY : rect.top + rect.height / 2;

    const targetPage: PreviewPageId =
      nextPage ??
      (pageId === 'home' ? 'work' : pageId === 'work' ? 'stallsync' : 'home');

    runFullPageHaloTransition(
      { x: ox, y: oy },
      () => {
        flushSync(() => {
          setPageId(targetPage);
        });
      },
      config,
    );
  };

  const applyPreset = (presetId: string, presetConfig: HaloConfig) => {
    playTick();
    setActivePresetId(presetId);
    setConfig(cloneHaloConfig(presetConfig));
  };

  const handleReset = () => {
    playTick();
    setActivePresetId('live-default');
    setConfig(cloneHaloConfig(DEFAULT_HALO_CONFIG));
    showToast('Reset to live DEFAULT_HALO_CONFIG');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      playSuccessChime();
      setCopied(true);
      showToast('Copied HaloConfig JSON');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Clipboard copy unavailable');
    }
  };

  const featured = PROJECTS[0];

  return (
    <div className="space-y-6">
      {/* Preset Quick Picks */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id, preset.config)}
              className={`flex cursor-pointer flex-col justify-between rounded-[14px] border p-3 text-left transition-[border-color,background-color] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                active
                  ? 'border-[var(--apple-blue)] bg-[var(--apple-surface-elevated)] ring-1 ring-[var(--apple-blue)]/25'
                  : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 hover:border-[var(--apple-separator-strong)]'
              }`}
            >
              <span
                className={`text-[12.5px] font-semibold ${
                  active
                    ? 'text-[var(--apple-link)]'
                    : 'text-[var(--apple-label-primary)]'
                }`}
              >
                {preset.label}
              </span>
              <span className="mt-1 text-[11px] text-[var(--apple-label-tertiary)]">
                {preset.tagline}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Trigger Stage */}
      <div className="overflow-hidden rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] shadow-[var(--shadow-apple-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-4 py-2.5">
          <div className="flex items-center gap-1.5" role="group" aria-label="Test route swap">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'work', label: 'Work' },
                { id: 'stallsync', label: 'StallSync' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => triggerFromEvent(e, item.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-[200ms] ${
                  pageId === item.id
                    ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                    : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => triggerFromEvent(e)}
            className="apple-btn-primary !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
          >
            <Play size={11.5} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
            <span>Trigger Halo Transition</span>
          </button>
        </div>

        <div className="flex min-h-[210px] flex-col justify-between p-6 sm:p-8">
          {pageId === 'home' && (
            <div className="space-y-3">
              <span className="inline-block rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--apple-label-secondary)]">
                Route · /
              </span>
              <h4 className="font-display text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--apple-label-primary)]">
                Designing thoughtful digital products, end to end.
              </h4>
              <p className="max-w-[52ch] text-[13.5px] leading-[1.55] text-[var(--apple-label-secondary)]">
                Click any route pill above or the Trigger button to fire the live full-viewport chromatic &amp; liquid lens View Transition from your cursor origin.
              </p>
            </div>
          )}

          {pageId === 'work' && (
            <div className="space-y-3">
              <span className="inline-block rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--apple-label-secondary)]">
                Route · /work
              </span>
              <h4 className="font-display text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--apple-label-primary)]">
                Selected Work &amp; Case Studies
              </h4>
              <p className="max-w-[52ch] text-[13.5px] leading-[1.55] text-[var(--apple-label-secondary)]">
                Comparing SaaS, Mobile, Web, and Brand systems across shipped product engagements.
              </p>
            </div>
          )}

          {pageId === 'stallsync' && (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-2">
                <span className="inline-block rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--apple-label-secondary)]">
                  Route · /work/stallsync
                </span>
                <h4 className="font-display text-[24px] font-semibold leading-[1.1] tracking-[-0.025em] text-[var(--apple-label-primary)]">
                  {featured.title}
                </h4>
                <p className="max-w-[46ch] text-[13px] leading-[1.5] text-[var(--apple-label-secondary)]">
                  {featured.shortDescription}
                </p>
              </div>
              <img
                src={featured.coverImage}
                alt={featured.title}
                className="h-[112px] w-[168px] shrink-0 rounded-[14px] border border-[var(--apple-separator)] object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Live Parameter Controls */}
      <div className="space-y-5 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={15} strokeWidth={1.9} className="text-[var(--apple-blue)]" aria-hidden="true" />
            <h3 className="text-[14.5px] font-semibold text-[var(--apple-label-primary)]">
              Halo &amp; Optical Bend Parameters
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] px-3 py-1.5 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)]"
            >
              <RotateCcw size={12.5} strokeWidth={1.9} aria-hidden="true" />
              <span>Reset Live Default</span>
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="apple-btn-primary !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
            >
              {copied ? (
                <Check size={12.5} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Copy size={12.5} strokeWidth={1.9} aria-hidden="true" />
              )}
              <span>{copied ? 'Copied JSON' : 'Copy Config JSON'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Duration */}
          <label className="space-y-1.5">
            <div className="flex justify-between text-[12px]">
              <span className="font-medium text-[var(--apple-label-primary)]">Duration</span>
              <span className="font-mono tabular-nums text-[var(--apple-link)]">{config.duration}ms</span>
            </div>
            <input
              type="range"
              min={450}
              max={3000}
              step={50}
              value={config.duration}
              onChange={(e) => {
                setActivePresetId('custom');
                setConfig((prev) => ({ ...prev, duration: Number(e.target.value) }));
              }}
              className="w-full accent-[var(--apple-blue)]"
            />
          </label>

          {/* Ring Width */}
          <label className="space-y-1.5">
            <div className="flex justify-between text-[12px]">
              <span className="font-medium text-[var(--apple-label-primary)]">Wavefront Width</span>
              <span className="font-mono tabular-nums text-[var(--apple-link)]">{config.width}px</span>
            </div>
            <input
              type="range"
              min={40}
              max={360}
              step={10}
              value={config.width}
              onChange={(e) => {
                setActivePresetId('custom');
                setConfig((prev) => ({ ...prev, width: Number(e.target.value) }));
              }}
              className="w-full accent-[var(--apple-blue)]"
            />
          </label>

          {/* Tint */}
          <label className="space-y-1.5">
            <div className="flex justify-between text-[12px]">
              <span className="font-medium text-[var(--apple-label-primary)]">Flare Tint</span>
              <span className="font-mono tabular-nums text-[var(--apple-link)]">{config.tint.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={config.tint}
              onChange={(e) => {
                setActivePresetId('custom');
                setConfig((prev) => ({ ...prev, tint: Number(e.target.value) }));
              }}
              className="w-full accent-[var(--apple-blue)]"
            />
          </label>

          {/* Flare Mode */}
          <div className="space-y-1.5">
            <label htmlFor="halo-flare-mode" className="block text-[12px] font-medium text-[var(--apple-label-primary)]">
              Flare Mode
            </label>
            <div className="flex items-center gap-2">
              <select
                id="halo-flare-mode"
                value={config.flareMode}
                onChange={(e) => {
                  playTick();
                  setActivePresetId('custom');
                  setConfig((prev) => ({
                    ...prev,
                    flareMode: e.target.value as HaloFlareMode,
                  }));
                }}
                className="apple-input w-full rounded-[10px] px-3 py-1.5 text-[12.5px]"
              >
                <option value="chromatic">Chromatic (Violet / Cyan / Gold)</option>
                <option value="prism">Prism Dispersion</option>
                <option value="yellow">Warm Yellow Flare</option>
                <option value="custom">Custom Hex</option>
              </select>
              {config.flareMode === 'custom' && (
                <input
                  type="color"
                  aria-label="Custom flare color"
                  value={config.flareColor}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setConfig((prev) => ({ ...prev, flareColor: e.target.value }));
                  }}
                  className="h-8 w-9 shrink-0 cursor-pointer rounded-[8px] border border-[var(--apple-separator)] bg-transparent p-0.5"
                />
              )}
            </div>
          </div>

          {/* Focus Blur In */}
          <label className="space-y-1.5">
            <div className="flex justify-between text-[12px]">
              <span className="font-medium text-[var(--apple-label-primary)]">Entry Blur (focus.in)</span>
              <span className="font-mono tabular-nums text-[var(--apple-link)]">{config.focus.in.toFixed(1)}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={config.focus.in}
              onChange={(e) => {
                setActivePresetId('custom');
                setConfig((prev) => ({
                  ...prev,
                  focus: { ...prev.focus, in: Number(e.target.value) },
                }));
              }}
              className="w-full accent-[var(--apple-blue)]"
            />
          </label>

          {/* Mask Feather */}
          <label className="space-y-1.5">
            <div className="flex justify-between text-[12px]">
              <span className="font-medium text-[var(--apple-label-primary)]">Mask Feather</span>
              <span className="font-mono tabular-nums text-[var(--apple-link)]">{config.focus.feather}px</span>
            </div>
            <input
              type="range"
              min={20}
              max={240}
              step={5}
              value={config.focus.feather}
              onChange={(e) => {
                setActivePresetId('custom');
                setConfig((prev) => ({
                  ...prev,
                  focus: { ...prev.focus, feather: Number(e.target.value) },
                }));
              }}
              className="w-full accent-[var(--apple-blue)]"
            />
          </label>
        </div>

        {/* Lens Bend Section */}
        <div className="border-t border-[var(--apple-separator-subtle)] pt-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[var(--apple-label-primary)]">
              Optical Lens Refraction &amp; Bevel
            </span>
            <button
              type="button"
              aria-pressed={config.bend.on}
              onClick={() => {
                playTick();
                setActivePresetId('custom');
                setConfig((prev) => ({
                  ...prev,
                  bend: { ...prev.bend, on: !prev.bend.on },
                }));
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                config.bend.on
                  ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                  : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
              }`}
            >
              Lens Bend: {config.bend.on ? 'On' : 'Off'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--apple-label-secondary)]">Radial Push</span>
                <span className="font-mono tabular-nums text-[var(--apple-label-primary)]">{config.bend.push}</span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                step={1}
                disabled={!config.bend.on}
                value={config.bend.push}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setConfig((prev) => ({
                    ...prev,
                    bend: { ...prev.bend, push: Number(e.target.value) },
                  }));
                }}
                className="w-full accent-[var(--apple-blue)]"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--apple-label-secondary)]">RGB Split</span>
                <span className="font-mono tabular-nums text-[var(--apple-label-primary)]">{config.bend.split.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.02}
                disabled={!config.bend.on}
                value={config.bend.split}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setConfig((prev) => ({
                    ...prev,
                    bend: { ...prev.bend, split: Number(e.target.value) },
                  }));
                }}
                className="w-full accent-[var(--apple-blue)]"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--apple-label-secondary)]">Bevel Depth</span>
                <span className="font-mono tabular-nums text-[var(--apple-label-primary)]">{config.bend.bevel}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                disabled={!config.bend.on}
                value={config.bend.bevel}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setConfig((prev) => ({
                    ...prev,
                    bend: { ...prev.bend, bevel: Number(e.target.value) },
                  }));
                }}
                className="w-full accent-[var(--apple-blue)]"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--apple-label-secondary)]">Edge Shimmer</span>
                <span className="font-mono tabular-nums text-[var(--apple-label-primary)]">{config.bend.edgeLight.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                disabled={!config.bend.on}
                value={config.bend.edgeLight}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setConfig((prev) => ({
                    ...prev,
                    bend: { ...prev.bend, edgeLight: Number(e.target.value) },
                  }));
                }}
                className="w-full accent-[var(--apple-blue)]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
