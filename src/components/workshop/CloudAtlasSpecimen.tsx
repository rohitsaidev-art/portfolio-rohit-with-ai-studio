import { useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Wind,
} from 'lucide-react';
import { CloudAtlas } from '../CloudAtlas';
import {
  CLOUD_ATLAS_PRESETS,
  DEFAULT_CLOUD_ATLAS_CONFIG,
  getCloudAtlasPresetConfig,
  normalizeCloudAtlasConfig,
  type CloudAtlasAnchor,
  type CloudAtlasConfig,
  type CloudAtlasPresetId,
} from '../../utils/cloudAtlasConfig';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type PreviewContentMode = 'background' | 'landing' | 'card' | 'mobile';

function isLightHex(hex: string): boolean {
  if (!hex || hex === 'transparent') return false;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.58;
}

function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format?: (val: number) => string;
  onChange: (next: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11.5px]">
        <label
          htmlFor={id}
          className="font-medium text-[var(--apple-label-primary)]"
        >
          {label}
        </label>
        <span className="font-mono tabular-nums text-[var(--apple-link)]">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
      />
    </div>
  );
}

export function CloudAtlasSpecimen() {
  const [config, setConfig] = useState<CloudAtlasConfig>(() => ({
    ...DEFAULT_CLOUD_ATLAS_CONFIG,
    colors: [...DEFAULT_CLOUD_ATLAS_CONFIG.colors],
  }));
  const [previewMode, setPreviewMode] = useState<PreviewContentMode>('background');
  const [copiedMode, setCopiedMode] = useState<'json' | 'jsx' | null>(null);

  const updateField = <K extends keyof CloudAtlasConfig>(
    key: K,
    value: CloudAtlasConfig[K],
  ) => {
    setConfig((prev) =>
      normalizeCloudAtlasConfig({
        ...prev,
        presetId: key === 'presetId' ? (value as CloudAtlasPresetId) : 'custom',
        [key]: value,
      }),
    );
  };

  const updateCloudColor = (idx: 0 | 1, hex: string) => {
    setConfig((prev) => {
      const nextColors: [string, string] = [...prev.colors] as [string, string];
      nextColors[idx] = hex.toUpperCase();
      return normalizeCloudAtlasConfig({
        ...prev,
        presetId: 'custom',
        colors: nextColors,
      });
    });
  };

  const applyPreset = (presetId: Exclude<CloudAtlasPresetId, 'custom'>) => {
    playTick();
    setConfig(getCloudAtlasPresetConfig(presetId));
  };

  const handleReset = () => {
    playTick();
    setConfig({
      ...DEFAULT_CLOUD_ATLAS_CONFIG,
      colors: [...DEFAULT_CLOUD_ATLAS_CONFIG.colors],
    });
  };

  const jsxSnippet = useMemo(() => {
    return `<CloudAtlas
  colors={['${config.colors[0]}', '${config.colors[1]}']}
  backgroundColor="${config.backgroundColor}"
  skyTopColor="${config.skyTopColor}"
  skyBottomColor="${config.skyBottomColor}"
  skyStrength={${config.skyStrength}}
  fadeToPage={${config.fadeToPage}}
  fadeStrength={${config.fadeStrength}}
  anchor="${config.anchor}"
  height={${config.height}}
  coverage={${config.coverage}}
  density={${config.density}}
  scale={${config.scale}}
  towers={${config.towers}}
  opacity={${config.opacity}}
  wind={${config.wind}}
  billow={${config.billow}}
  speed={${config.speed}}
  resolution={${config.resolution}}
  interactive={${config.interactive}}
  cursorStrength={${config.cursorStrength}}
  cursorRadius={${config.cursorRadius}}
  seed={${config.seed}}
  paused={${config.paused}}
  className="h-[520px] w-full"
/>`;
  }, [config]);

  const handleCopy = async (kind: 'json' | 'jsx') => {
    const payload = kind === 'json' ? JSON.stringify(config, null, 2) : jsxSnippet;
    try {
      await navigator.clipboard.writeText(payload);
      playSuccessChime();
      setCopiedMode(kind);
      showToast({
        message:
          kind === 'json'
            ? 'Copied Cloud Atlas preset JSON'
            : 'Copied Cloud Atlas JSX component snippet',
        tone: 'success',
      });
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      setCopiedMode(null);
    }
  };

  const skyIsLight = isLightHex(config.backgroundColor);
  const overlayInk = skyIsLight ? 'text-[#181715]' : 'text-[#FAF8F6]';
  const overlayMutedInk = skyIsLight ? 'text-[#181715]/70' : 'text-[#FAF8F6]/72';

  return (
    <div className="space-y-5">
      {/* 1. Toolbar: Presets + Preview Frame Mode + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="radiogroup"
          aria-label="Cloud Atlas color presets"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CLOUD_ATLAS_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors duration-200 ${
                  active
                    ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                    : 'border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                  style={{
                    background: `linear-gradient(135deg, ${preset.config.backgroundColor} 35%, ${preset.config.colors[0]} 65%, ${preset.config.colors[1]} 100%)`,
                  }}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview overlay mode"
            className="apple-segmented !p-0.5"
          >
            {(
              [
                { id: 'background', label: 'Background' },
                { id: 'landing', label: 'Landing Hero' },
                { id: 'card', label: 'Card' },
                { id: 'mobile', label: 'Mobile' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={previewMode === mode.id}
                onClick={() => {
                  playTick();
                  setPreviewMode(mode.id);
                }}
                className={`apple-segmented-item !min-h-[28px] px-2.5 text-[11.5px] ${
                  previewMode === mode.id
                    ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playTick();
              updateField('paused', !config.paused);
            }}
            className="apple-btn-tonal !min-h-[32px] !px-3 !py-1 !text-[12px]"
          >
            {config.paused ? (
              <>
                <Play size={12} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause size={12} strokeWidth={2.2} aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset Cloud Atlas controls"
            className="apple-btn-icon h-8 w-8 bg-[var(--apple-bg-secondary)] text-[var(--apple-label-secondary)]"
          >
            <RotateCcw size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 2. Live Three.js WebGL Stage */}
      <div className="relative overflow-hidden rounded-[22px] border border-[var(--apple-separator)] shadow-[var(--shadow-apple-subtle)]">
        {/* Transparent checkerboard underneath when backgroundColor === 'transparent' */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgba(128,128,128,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.08) 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          }}
        />

        <CloudAtlas
          presetId={config.presetId}
          colors={config.colors}
          backgroundColor={config.backgroundColor}
          skyTopColor={config.skyTopColor}
          skyBottomColor={config.skyBottomColor}
          skyStrength={config.skyStrength}
          fadeToPage={config.fadeToPage}
          fadeStrength={config.fadeStrength}
          anchor={config.anchor}
          height={config.height}
          coverage={config.coverage}
          density={config.density}
          scale={config.scale}
          towers={config.towers}
          opacity={config.opacity}
          wind={config.wind}
          billow={config.billow}
          speed={config.speed}
          resolution={config.resolution}
          interactive={config.interactive}
          cursorStrength={config.cursorStrength}
          cursorRadius={config.cursorRadius}
          seed={config.seed}
          paused={config.paused}
          className="h-[380px] w-full cursor-crosshair sm:h-[440px]"
        >
          {/* Optional Preview Content Overlays matching React Bits stage modes */}
          {previewMode === 'landing' && (
            <div className="pointer-events-none flex h-full flex-col justify-between p-6 sm:p-8">
              <div className={`flex items-center justify-between text-[12px] ${overlayMutedInk}`}>
                <span className="font-semibold tracking-[-0.01em]">Rohit Sai · Studio</span>
                <div className="flex items-center gap-4">
                  <span>Work</span>
                  <span>About</span>
                  <span>Play</span>
                </div>
              </div>
              <div className="max-w-[460px]">
                <p className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${overlayMutedInk}`}>
                  Atmosphere Layer
                </p>
                <h3 className={`mt-2 font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[34px] ${overlayInk}`}>
                  Billowing clouds you can push around like wind.
                </h3>
                <p className={`mt-2.5 text-[13.5px] leading-[1.5] ${overlayMutedInk}`}>
                  Tuned volumetric horizon depth that moves gently beneath foreground portfolio typography.
                </p>
              </div>
              <div className="h-4" />
            </div>
          )}

          {previewMode === 'card' && (
            <div className="pointer-events-none flex h-full items-center justify-center p-6">
              <div className="max-w-[360px] rounded-[22px] border border-white/15 bg-black/32 p-6 text-center text-[#FAF8F6] shadow-lg backdrop-blur-md">
                <span className="mx-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/12">
                  <Cloud size={17} strokeWidth={1.8} />
                </span>
                <h4 className="mt-3 text-[18px] font-semibold tracking-[-0.02em]">
                  Push ideas skyward
                </h4>
                <p className="mt-1.5 text-[12.5px] leading-[1.45] text-white/75">
                  GPU-driven cloud banks anchored smoothly inside dark or bright card surfaces.
                </p>
              </div>
            </div>
          )}

          {previewMode === 'mobile' && (
            <div className="pointer-events-none flex h-full items-center justify-center p-4">
              <div className="flex h-[320px] w-[184px] flex-col justify-between rounded-[28px] border-[4px] border-white/20 bg-black/28 p-4 text-[#FAF8F6] shadow-2xl backdrop-blur-xs">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span>9:41</span>
                  <span className="h-1.5 w-8 rounded-full bg-white/30" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold leading-[1.18] tracking-[-0.02em]">
                    Rohit Sai
                  </p>
                  <p className="mt-1 text-[10.5px] text-white/75">
                    Design Engineering &amp; Tactile Craft
                  </p>
                </div>
                <div className="rounded-full bg-white/16 py-1 text-center text-[10px] font-medium">
                  Explore Work
                </div>
              </div>
            </div>
          )}

          {/* Subtle stage HUD */}
          <div className="pointer-events-none absolute right-3.5 bottom-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10.5px] font-mono text-white/85 backdrop-blur-md">
            <Wind size={11} strokeWidth={2} aria-hidden="true" />
            <span>
              {config.interactive ? 'Move pointer to push clouds' : 'Pointer wind off'} · res{' '}
              {config.resolution.toFixed(2)}×
            </span>
          </div>
        </CloudAtlas>
      </div>

      {/* 3. Complete 19-Control Customize Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Card A: Palette, Anchor & Exposure */}
        <div className="space-y-3.5 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-4">
          <p className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
            1. Sky Palette &amp; Horizon Anchor
          </p>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Sky
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 px-2 py-1 text-[11px] font-mono">
                <input
                  type="color"
                  aria-label="Sky background hex color"
                  value={
                    config.backgroundColor === 'transparent'
                      ? '#0a0a0a'
                      : config.backgroundColor
                  }
                  onChange={(e) => updateField('backgroundColor', e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate">
                  {config.backgroundColor === 'transparent'
                    ? 'Clear'
                    : config.backgroundColor}
                </span>
              </label>
            </div>

            <div>
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Light
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 px-2 py-1 text-[11px] font-mono">
                <input
                  type="color"
                  aria-label="Cloud lit edge color"
                  value={config.colors[0]}
                  onChange={(e) => updateCloudColor(0, e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate">{config.colors[0]}</span>
              </label>
            </div>

            <div>
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Shade
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 px-2 py-1 text-[11px] font-mono">
                <input
                  type="color"
                  aria-label="Cloud shaded core color"
                  value={config.colors[1]}
                  onChange={(e) => updateCloudColor(1, e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate">{config.colors[1]}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Sky Top
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 px-2 py-1 text-[11px] font-mono">
                <input
                  type="color"
                  aria-label="Sky gradient top color"
                  value={
                    config.skyTopColor === 'transparent'
                      ? '#B8D4EE'
                      : config.skyTopColor
                  }
                  onChange={(e) => updateField('skyTopColor', e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate">{config.skyTopColor}</span>
              </label>
            </div>

            <div>
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Sky Bottom
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/60 px-2 py-1 text-[11px] font-mono">
                <input
                  type="color"
                  aria-label="Sky gradient bottom color"
                  value={
                    config.skyBottomColor === 'transparent'
                      ? '#FAF8F6'
                      : config.skyBottomColor
                  }
                  onChange={(e) => updateField('skyBottomColor', e.target.value)}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate">{config.skyBottomColor}</span>
              </label>
            </div>
          </div>

          <SliderControl
            id="ca-sky-strength"
            label="Sky Gradient Strength"
            value={config.skyStrength}
            min={0}
            max={1}
            step={0.02}
            format={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => updateField('skyStrength', v)}
          />

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-pressed={config.fadeToPage}
              onClick={() => {
                playTick();
                updateField('fadeToPage', !config.fadeToPage);
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                config.fadeToPage
                  ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                  : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
              }`}
            >
              {config.fadeToPage ? 'Fade Into UI: On' : 'Fade Into UI: Off'}
            </button>

            <span className="font-mono text-[10.5px] tabular-nums text-[var(--apple-label-tertiary)]">
              Feather {Math.round(config.fadeStrength * 100)}%
            </span>
          </div>

          {config.fadeToPage && (
            <SliderControl
              id="ca-fade-strength"
              label="UI Fade Feather"
              value={config.fadeStrength}
              min={0}
              max={1}
              step={0.02}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => updateField('fadeStrength', v)}
            />
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex-1">
              <span className="mb-1 block text-[11px] text-[var(--apple-label-secondary)]">
                Anchor Edge
              </span>
              <div
                role="group"
                aria-label="Cloud bank anchor edge"
                className="apple-segmented w-full !p-0.5"
              >
                {(['bottom', 'top'] as const).map((edge) => (
                  <button
                    key={edge}
                    type="button"
                    aria-pressed={config.anchor === edge}
                    onClick={() => {
                      playTick();
                      updateField('anchor', edge as CloudAtlasAnchor);
                    }}
                    className={`apple-segmented-item flex-1 !min-h-[26px] capitalize text-[11.5px] ${
                      config.anchor === edge
                        ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    {edge}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              aria-pressed={config.backgroundColor === 'transparent'}
              onClick={() => {
                playTick();
                updateField(
                  'backgroundColor',
                  config.backgroundColor === 'transparent' ? '#0a0a0a' : 'transparent',
                );
              }}
              className={`mt-4 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                config.backgroundColor === 'transparent'
                  ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                  : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
              }`}
            >
              Transparent Sky
            </button>
          </div>

          <SliderControl
            id="ca-height"
            label="Height"
            value={config.height}
            min={0.2}
            max={1.4}
            step={0.05}
            onChange={(v) => updateField('height', v)}
          />
          <SliderControl
            id="ca-coverage"
            label="Coverage"
            value={config.coverage}
            min={0}
            max={1.2}
            step={0.02}
            onChange={(v) => updateField('coverage', v)}
          />
          <SliderControl
            id="ca-opacity"
            label="Opacity"
            value={config.opacity}
            min={0.1}
            max={1}
            step={0.02}
            onChange={(v) => updateField('opacity', v)}
          />
        </div>

        {/* Card B: Cloud Structure & Kinetic Drift */}
        <div className="space-y-3 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-4">
          <p className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
            2. Volumetric Form &amp; Drift
          </p>
          <SliderControl
            id="ca-density"
            label="Density"
            value={config.density}
            min={0.3}
            max={0.9}
            step={0.02}
            onChange={(v) => updateField('density', v)}
          />
          <SliderControl
            id="ca-scale"
            label="Scale"
            value={config.scale}
            min={0.4}
            max={2.5}
            step={0.05}
            onChange={(v) => updateField('scale', v)}
          />
          <SliderControl
            id="ca-towers"
            label="Towers"
            value={config.towers}
            min={0}
            max={2.5}
            step={0.05}
            onChange={(v) => updateField('towers', v)}
          />
          <SliderControl
            id="ca-wind"
            label="Wind"
            value={config.wind}
            min={-2}
            max={2}
            step={0.05}
            onChange={(v) => updateField('wind', v)}
          />
          <SliderControl
            id="ca-billow"
            label="Billow"
            value={config.billow}
            min={0}
            max={3}
            step={0.05}
            onChange={(v) => updateField('billow', v)}
          />
          <SliderControl
            id="ca-speed"
            label="Speed"
            value={config.speed}
            min={0}
            max={3}
            step={0.05}
            onChange={(v) => updateField('speed', v)}
          />
        </div>

        {/* Card C: Pointer Wind & Render Scale + Export */}
        <div className="flex flex-col justify-between space-y-3 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-4">
          <div className="space-y-3">
            <p className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
              3. Pointer Wind &amp; Shader Fidelity
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={config.interactive}
                onClick={() => {
                  playTick();
                  updateField('interactive', !config.interactive);
                }}
                className={`flex-1 cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                  config.interactive
                    ? 'border-[var(--apple-blue)]/50 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                    : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                }`}
              >
                {config.interactive ? 'Interactive: On' : 'Interactive: Off'}
              </button>

              <button
                type="button"
                aria-pressed={config.paused}
                onClick={() => {
                  playTick();
                  updateField('paused', !config.paused);
                }}
                className={`flex-1 cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                  config.paused
                    ? 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                    : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                }`}
              >
                {config.paused ? 'Paused' : 'Running'}
              </button>
            </div>

            <SliderControl
              id="ca-cursor-strength"
              label="Cursor Strength"
              value={config.cursorStrength}
              min={0}
              max={3}
              step={0.05}
              onChange={(v) => updateField('cursorStrength', v)}
            />
            <SliderControl
              id="ca-cursor-radius"
              label="Cursor Radius"
              value={config.cursorRadius}
              min={0.04}
              max={0.4}
              step={0.01}
              onChange={(v) => updateField('cursorRadius', v)}
            />
            <SliderControl
              id="ca-resolution"
              label="Resolution"
              value={config.resolution}
              min={0.15}
              max={1}
              step={0.01}
              format={(v) => `${v.toFixed(2)}×`}
              onChange={(v) => updateField('resolution', v)}
            />
            <SliderControl
              id="ca-seed"
              label="Seed"
              value={config.seed}
              min={0}
              max={20}
              step={0.5}
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateField('seed', v)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--apple-separator-subtle)] pt-3">
            <button
              type="button"
              onClick={() => void handleCopy('jsx')}
              className="apple-btn-primary flex-1 !min-h-[34px] !px-3 !py-1 !text-[12px]"
            >
              {copiedMode === 'jsx' ? (
                <>
                  <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                  <span>Copied JSX</span>
                </>
              ) : (
                <>
                  <Copy size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Copy JSX</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy('json')}
              className="apple-btn-tonal flex-1 !min-h-[34px] !px-3 !py-1 !text-[12px]"
            >
              {copiedMode === 'json' ? (
                <>
                  <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
