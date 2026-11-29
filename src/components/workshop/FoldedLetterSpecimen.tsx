import { useId, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  MailOpen,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DEFAULT_LETTER_BODY,
  FoldedLetter,
  type FoldedLetterFont,
  type FoldedLetterProps,
} from '../../letter/FoldedLetter';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

type StageBackdrop = 'auto' | 'light' | 'dark';

interface LetterConfig {
  ink: NonNullable<FoldedLetterProps['ink']>;
  fontFace: FoldedLetterFont;
  width: number;
  paperColor: string;
  fontScale: number;
  body: string;
}

const PAPER_SWATCHES = [
  { id: 'warm-ivory', label: 'Warm Ivory', hex: '#f5f1e6' },
  { id: 'aged-vellum', label: 'Aged Vellum', hex: '#efe5ce' },
  { id: 'crisp-cotton', label: 'Crisp Cotton', hex: '#faf8f4' },
  { id: 'pale-sage', label: 'Pale Sage', hex: '#edf1ea' },
  { id: 'mist-blue', label: 'Mist Blue', hex: '#ebeff4' },
] as const;

const LETTER_PRESETS = [
  {
    id: 'default',
    label: 'San Jose (Default)',
    body: DEFAULT_LETTER_BODY,
  },
  {
    id: 'studio-note',
    label: 'Studio Note',
    body: `Hyderabad, 2026

Every interface carries a tactile rhythm: the weight of a fold, the pause before a motion settles, the quiet ink on warm cotton paper.

We built this studio component to test how three hinged A4 panels catch directional light without a single WebGL shader.

Warmly,
Rohit`,
  },
  {
    id: 'multi-sheet',
    label: 'Multi-Sheet Essay',
    body: `San Jose, 2026

I could have gone to New York for grad school,
but Savannah offered a bigger scholarship, so I went south.
Life slowed down there. For two years, my mind was quiet.

I still kept my old promise to Dasha.
Ever since Hamburg, I had told her I would take her to New York.
In December 2024, freezing wind and all, we finally went.

Then California called.
Five big boxes packed into the car, the car shipped west,
Georgia plate still on the back.

When you write long enough on an A4 sheet, the prose naturally overflows onto a second page tucked subtly beneath the first.

Press the Left and Right arrow keys, or click Next sheet below, to step cleanly between sheets while the letter stays open on your desk.

Best,
Rohit`,
  },
] as const;

const DEFAULT_CONFIG: LetterConfig = {
  ink: 'pen',
  fontFace: 'patrick',
  width: 380,
  paperColor: '#f5f1e6',
  fontScale: 1,
  body: DEFAULT_LETTER_BODY,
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
            className={`flex-1 cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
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
 * Interactive Tri-Fold 3D Letter Specimen for the Component Library &
 * Custom Interactive Components tab. Displays the live tactile letter prominently
 * and progressively discloses all component variable controls inside a clean
 * collapsed-by-default accordion.
 */
export function FoldedLetterSpecimen() {
  const [config, setConfig] = useState<LetterConfig>(() => ({ ...DEFAULT_CONFIG }));
  const [letterOpen, setLetterOpen] = useState(false);
  const [stageBackdrop, setStageBackdrop] = useState<StageBackdrop>('auto');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const accordionId = useId();
  const triggerId = `${accordionId}-trigger`;
  const panelId = `${accordionId}-panel`;

  const updateField = <K extends keyof LetterConfig>(key: K, value: LetterConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    playTick();
    setConfig({ ...DEFAULT_CONFIG });
    setLetterOpen(false);
  };

  const handleCopyJson = async () => {
    const payload = JSON.stringify(
      {
        open: letterOpen,
        ink: config.ink,
        fontFace: config.fontFace,
        width: config.width,
        paperColor: config.paperColor,
        fontScale: config.fontScale,
        body: config.body,
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
      playSuccessChime();
      setCopiedJson(true);
      showToast({
        message: 'Copied Tri-Fold Letter settings JSON',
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

  return (
    <div className="space-y-4">
      {/* Live Interactive Stage */}
      <div
        className={`relative flex min-h-[340px] flex-col items-center justify-between overflow-x-auto rounded-[22px] border border-[var(--apple-separator-subtle)] p-5 transition-colors duration-200 sm:p-7 ${stageBgClass}`}
      >
        {/* Minimal Stage Top Bar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              playTick();
              setLetterOpen((o) => !o);
            }}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white/85 px-3.5 text-[12px] font-medium text-[#1c1917] shadow-2xs transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
          >
            <MailOpen size={13} strokeWidth={1.85} aria-hidden="true" />
            <span>{letterOpen ? 'Fold Letter Back' : 'Unfold Letter'}</span>
          </button>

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

        {/* Interactive Tri-Fold Letter */}
        <div className="my-6 flex w-full flex-1 items-center justify-center">
          <FoldedLetter
            width={config.width}
            ink={config.ink}
            fontFace={config.fontFace}
            paperColor={config.paperColor}
            fontScale={config.fontScale}
            body={config.body}
            open={letterOpen}
            onOpenChange={(next) => {
              playTick();
              setLetterOpen(next);
            }}
          />
        </div>

        <p className="text-center text-[11.5px] opacity-65">
          Click paper to unfold or refold · Hover to tilt · Press Esc to close · Arrow keys for multi-sheet letters
        </p>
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
                Ink, handwritten face, paper tone, sheet width, font scale &amp; letter body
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
              {/* Row 1: Ink + Handwritten Font Face */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Ink Medium (`ink`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Letter ink preset"
                    value={config.ink}
                    options={[
                      { id: 'pen', label: 'Pen' },
                      { id: 'pencil', label: 'Pencil' },
                      { id: 'marker', label: 'Marker' },
                    ]}
                    onChange={(next) => updateField('ink', next)}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Handwritten Face (`fontFace`)
                  </p>
                  <SegmentedRow
                    ariaLabel="Handwritten font face"
                    value={config.fontFace}
                    options={[
                      { id: 'patrick', label: 'Patrick Hand' },
                      { id: 'gochi', label: 'Gochi Hand' },
                      { id: 'caveat', label: 'Caveat' },
                    ]}
                    onChange={(next) => updateField('fontFace', next)}
                  />
                </div>
              </div>

              {/* Row 2: Paper Color Swatches + Custom Hex */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Stationery Stock (`paperColor`)
                  </p>
                  <span className="font-mono text-[11px] uppercase text-[var(--apple-label-tertiary)]">
                    {config.paperColor}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-6">
                  {PAPER_SWATCHES.map((swatch) => {
                    const active = config.paperColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          playTick();
                          updateField('paperColor', swatch.hex);
                        }}
                        className={`flex cursor-pointer items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] ${
                          active
                            ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/[0.08]'
                            : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 hover:border-[var(--apple-separator-strong)]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="truncate text-[11.5px] font-medium text-[var(--apple-label-primary)]">
                          {swatch.label.split(' ')[1] ?? swatch.label}
                        </span>
                      </button>
                    );
                  })}

                  <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 px-2.5 py-1.5 transition-colors hover:border-[var(--apple-separator-strong)]">
                    <input
                      type="color"
                      aria-label="Pick custom stationery color"
                      value={config.paperColor}
                      onChange={(e) => updateField('paperColor', e.target.value)}
                      className="h-3.5 w-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="truncate text-[11.5px] font-medium text-[var(--apple-label-primary)]">
                      Custom
                    </span>
                  </label>
                </div>
              </div>

              {/* Row 3: Width & Font Scale Sliders */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-width`} className="font-semibold text-[var(--apple-label-primary)]">
                      Sheet Width (`width`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.width}px
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-width`}
                    type="range"
                    min={280}
                    max={480}
                    step={10}
                    value={config.width}
                    onChange={(e) => updateField('width', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                    <label htmlFor={`${accordionId}-scale`} className="font-semibold text-[var(--apple-label-primary)]">
                      Font Scale (`fontScale`)
                    </label>
                    <span className="font-mono tabular-nums text-[var(--apple-label-tertiary)]">
                      {config.fontScale.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    id={`${accordionId}-scale`}
                    type="range"
                    min={0.75}
                    max={1.35}
                    step={0.05}
                    value={config.fontScale}
                    onChange={(e) => updateField('fontScale', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                  />
                </div>
              </div>

              {/* Row 4: Body Presets + Editable Letter Text */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`${accordionId}-body`} className="text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Letter Body (`body`)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {LETTER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          playTick();
                          updateField('body', preset.body);
                        }}
                        className="cursor-pointer rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  id={`${accordionId}-body`}
                  rows={5}
                  value={config.body}
                  onChange={(e) => updateField('body', e.target.value)}
                  className="w-full rounded-[12px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/45 p-3 font-mono text-[12px] leading-[1.55] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                />
              </div>

              {/* Footer: Reset & Copy JSON */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
                <p className="text-[11.5px] text-[var(--apple-label-tertiary)]">
                  Copy props JSON to reuse this exact letter setup anywhere in the portfolio.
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

export default FoldedLetterSpecimen;
