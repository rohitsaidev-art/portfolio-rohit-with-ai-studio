import { useId, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DEFAULT_TOP_MESH_CONFIG,
  TOP_MESH_PRESETS,
  TopMeshGradient,
  type TopMeshGradientConfig,
} from '../TopMeshGradient';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type LightCanvasSurface = 'white' | 'warm-paper' | 'cool-porcelain';

const COLOR_STOP_LABELS = [
  'Left Prism Stop',
  'Center-Left Stop',
  'Center-Right Stop',
  'Right Edge Stop',
] as const;

export function TopMeshGradientSpecimen() {
  const [config, setConfig] = useState<TopMeshGradientConfig>(() => ({
    ...DEFAULT_TOP_MESH_CONFIG,
    colors: [...DEFAULT_TOP_MESH_CONFIG.colors],
  }));
  const [paused, setPaused] = useState(false);
  const [surface, setSurface] = useState<LightCanvasSurface>('white');
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);

  const accordionId = useId();
  const triggerId = `${accordionId}-trigger`;
  const panelId = `${accordionId}-panel`;

  const serializedJson = useMemo(() => JSON.stringify(config, null, 2), [config]);

  const updateField = <K extends keyof TopMeshGradientConfig>(
    key: K,
    value: TopMeshGradientConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updateColorStop = (index: 0 | 1 | 2 | 3, hex: string) => {
    setConfig((prev) => {
      const nextColors: [string, string, string, string] = [...prev.colors] as [
        string,
        string,
        string,
        string,
      ];
      nextColors[index] = hex.toUpperCase();
      return {
        ...prev,
        presetId: 'custom',
        colors: nextColors,
      };
    });
  };

  const applyPreset = (presetId: string) => {
    const found = TOP_MESH_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    playTick();
    setConfig({
      ...found.config,
      colors: [...found.config.colors],
    });
  };

  const handleReset = () => {
    playTick();
    setPaused(false);
    setConfig({
      ...DEFAULT_TOP_MESH_CONFIG,
      colors: [...DEFAULT_TOP_MESH_CONFIG.colors],
    });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializedJson);
      playSuccessChime();
      setCopiedJson(true);
      showToast({
        message: 'Copied Top Mesh Gradient settings JSON',
        tone: 'success',
      });
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  const activePreset = TOP_MESH_PRESETS.find((p) => p.id === config.presetId);

  const surfaceStyles =
    surface === 'warm-paper'
      ? {
          bg: 'bg-[#faf8f6]',
          border: 'border-black/[0.08]',
          cardBg: 'bg-white/90 border-black/[0.08]',
        }
      : surface === 'cool-porcelain'
        ? {
            bg: 'bg-[#f6f8fc]',
            border: 'border-black/[0.08]',
            cardBg: 'bg-white/90 border-black/[0.08]',
          }
        : {
            bg: 'bg-[#ffffff]',
            border: 'border-black/[0.08]',
            cardBg: 'bg-[#faf8f6]/70 border-black/[0.07]',
          };

  return (
    <div className="space-y-4">
      {/* Top Bar: Chromatic Presets + Motion & White Surface Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Chromatic prism mood presets"
          className="flex flex-wrap items-center gap-1.5"
        >
          {TOP_MESH_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
                  active
                    ? 'border-[var(--apple-label-primary)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                    : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/65 text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{
                    background: `linear-gradient(135deg, ${preset.config.colors[0]}, ${preset.config.colors[2]}, ${preset.config.colors[3]})`,
                  }}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => {
              playTick();
              setPaused((p) => !p);
            }}
            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 text-[11.5px] font-medium text-[var(--apple-label-primary)] transition-[background-color,transform] duration-150 hover:bg-[var(--apple-bg-secondary)] active:scale-[0.97]"
          >
            {paused ? (
              <>
                <Play size={11.5} strokeWidth={2} aria-hidden="true" />
                <span>Resume Drift</span>
              </>
            ) : (
              <>
                <Pause size={11.5} strokeWidth={2} aria-hidden="true" />
                <span>Pause Drift</span>
              </>
            )}
          </button>

          <div
            role="radiogroup"
            aria-label="Light surface canvas backdrop"
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/85 p-0.5"
          >
            {(
              [
                { id: 'white', label: 'Pure White' },
                { id: 'warm-paper', label: 'Warm Paper' },
                { id: 'cool-porcelain', label: 'Cool Mist' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={surface === mode.id}
                onClick={() => {
                  playTick();
                  setSurface(mode.id);
                }}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  surface === mode.id
                    ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                    : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Scaled White/Light Page Preview Stage */}
      <div
        className={`relative overflow-hidden rounded-[22px] border !text-[#181715] transition-colors duration-200 ${surfaceStyles.bg} ${surfaceStyles.border}`}
      >
        {/* Top-Only Luminous Chromatic Mesh Gradient */}
        <TopMeshGradient config={config} paused={paused} />

        {/* Realistic Top Navigation & Editorial Hero Sitting Over the Chromatic Wash */}
        <div className="relative z-10 px-6 pb-8 pt-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
            <span className="text-[13.5px] font-semibold tracking-[-0.015em] !text-[#181715]">
              Rohit Sai
            </span>
            <div className="flex items-center gap-4 text-[12px] font-medium text-[#54504a]">
              <span>Work</span>
              <span>About</span>
              <span>Contact</span>
              <span className="opacity-70">Studio</span>
            </div>
          </div>

          <div className="max-w-[56ch]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#67625b]">
              Product &amp; Interaction Design
            </p>
            <h4 className="mt-2 font-display text-[26px] font-semibold leading-[1.12] tracking-[-0.03em] !text-[#181715] sm:text-[32px]">
              Calm, human-centered systems built with precision.
            </h4>
            <p className="mt-3 text-[14.5px] leading-[1.58] text-[#54504a]">
              Luminous optical prism color lives exclusively along the top header and hero fold, dissolving smoothly into crisp white paper before body sections begin.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex min-h-[34px] items-center rounded-full bg-[#181715] px-4 text-[12.5px] font-medium text-[#faf8f6]">
                Explore Selected Work
              </span>
              <span className="inline-flex min-h-[34px] items-center rounded-full bg-[#eae4dc] px-4 text-[12.5px] font-medium text-[#181715]">
                About Practice
              </span>
            </div>
          </div>

          <div className="mt-12 border-t border-black/[0.08] pt-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#67625b]">
                Below Fade Boundary (Crisp White Canvas)
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[#67625b]">
                Band: {config.heightPx}px · Intensity: {Math.round(config.intensity * 100)}% · Chroma: {Math.round(config.chroma * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={`rounded-[14px] border p-4 ${surfaceStyles.cardBg}`}>
                <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#181715]">
                  StallSync Spatial Floor
                </p>
                <p className="mt-1 text-[12px] text-[#54504a]">
                  Zero tint bleed below the fade point preserves crisp card contrast.
                </p>
              </div>
              <div className={`rounded-[14px] border p-4 ${surfaceStyles.cardBg}`}>
                <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#181715]">
                  Precognition Signal Ledger
                </p>
                <p className="mt-1 text-[12px] text-[#54504a]">
                  Spectral hues align with the Leica prism and optical halo transitions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Settings & JSON Export Panel */}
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
                Chromatic Controls &amp; Settings JSON
              </p>
              <p className="truncate text-[12px] text-[var(--apple-label-tertiary)]">
                {activePreset
                  ? activePreset.note
                  : 'Custom 4-color prism blend, intensity, chroma purity, height, spread, fade, and speed'}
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
              {/* Row 1: 4 Editable Spectral Color Stops */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Chromatic Color Stops (`colors`)
                  </p>
                  <span className="text-[11px] text-[var(--apple-label-tertiary)]">
                    Click any swatch to adjust hue
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {config.colors.map((hex, index) => {
                    const stopIndex = index as 0 | 1 | 2 | 3;
                    return (
                      <label
                        key={COLOR_STOP_LABELS[stopIndex]}
                        className="flex cursor-pointer items-center gap-2.5 rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 px-3 py-2 transition-colors hover:border-[var(--apple-separator-strong)]"
                      >
                        <input
                          type="color"
                          aria-label={`Color stop ${index + 1}: ${COLOR_STOP_LABELS[stopIndex]}`}
                          value={hex}
                          onChange={(e) => updateColorStop(stopIndex, e.target.value)}
                          className="h-5 w-5 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium text-[var(--apple-label-primary)]">
                            {COLOR_STOP_LABELS[stopIndex]}
                          </p>
                          <p className="font-mono text-[10.5px] uppercase text-[var(--apple-label-tertiary)]">
                            {hex}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: 6 Meaningful Sliders */}
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-intensity`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Held-Back Intensity (`intensity`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {Math.round(config.intensity * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-intensity`}
                    type="range"
                    min={0.06}
                    max={0.48}
                    step={0.01}
                    value={config.intensity}
                    onChange={(e) => updateField('intensity', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-chroma`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Chroma / Color Purity (`chroma`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {Math.round(config.chroma * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-chroma`}
                    type="range"
                    min={0.6}
                    max={1.4}
                    step={0.02}
                    value={config.chroma}
                    onChange={(e) => updateField('chroma', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-height`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Top Band Height (`heightPx`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.heightPx}px
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-height`}
                    type="range"
                    min={180}
                    max={540}
                    step={10}
                    value={config.heightPx}
                    onChange={(e) => updateField('heightPx', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-spread`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Lobe Spread (`spread`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.spread.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-spread`}
                    type="range"
                    min={0.7}
                    max={1.4}
                    step={0.05}
                    value={config.spread}
                    onChange={(e) => updateField('spread', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-fade`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Bottom Fade Dissolve (`fadePoint`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {Math.round(config.fadePoint * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-fade`}
                    type="range"
                    min={0.45}
                    max={0.95}
                    step={0.01}
                    value={config.fadePoint}
                    onChange={(e) => updateField('fadePoint', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label
                      htmlFor={`${accordionId}-speed`}
                      className="font-semibold text-[var(--apple-label-primary)]"
                    >
                      Motion Speed (`speed`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.speed === 0 ? 'Static' : `${config.speed.toFixed(2)}×`}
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
              </div>

              {/* Row 3: Live Copyable Settings JSON */}
              <div className="rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/50 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Settings JSON (Paste back in chat when ready to apply site-wide)
                  </span>
                  <span className="font-mono text-[10.5px] text-[var(--apple-label-tertiary)]">
                    TopMeshGradientConfig
                  </span>
                </div>
                <pre className="max-h-[168px] overflow-auto rounded-[10px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] p-3 font-mono text-[11.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
                  {serializedJson}
                </pre>
              </div>

              {/* Footer: Reset & Copy JSON */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
                <p className="text-[11.5px] text-[var(--apple-label-tertiary)]">
                  Copy this JSON once dialed in so we can apply it cleanly across the top of every page.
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

export default TopMeshGradientSpecimen;
