import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Ban,
  ChevronDown,
  Circle,
  Diamond,
  Leaf,
  SlidersHorizontal,
  Sprout,
  X,
  Zap,
} from 'lucide-react';
import {
  V2_COLOR_PRESETS,
  V2_TEMPLATES,
  type V2CenterStyle,
  type V2ColorMode,
  type V2FlowerConfig,
  type V2FlowerTemplateId,
  type V2HeadSize,
  type V2LeafCount,
  type V2LeafShape,
  type V2PetalShape,
} from '../../utils/gardenV2Store';
import { EASE_APPLE, EASE_EXIT } from '../../utils/motion';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { FlowerSvgV2 } from './FlowerSvgV2';

export type V2CreationMode = 'quick' | 'custom';

interface FlowerModalV2Props {
  open: boolean;
  onClose: () => void;
  onPlant: (payload: {
    config: V2FlowerConfig;
    authorName: string;
    message?: string;
  }) => void;
}

const DEFAULT_PRESET = V2_COLOR_PRESETS[2]; // Lavender matching reference modal

export function FlowerModalV2({ open, onClose, onPlant }: FlowerModalV2Props) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<V2CreationMode>('custom');
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [config, setConfig] = useState<V2FlowerConfig>({
    template: 'daisy',
    petalCount: 6,
    petalShape: 'rounded',
    colorMode: 'solid',
    primaryColor: DEFAULT_PRESET.primary,
    secondaryColor: DEFAULT_PRESET.secondary,
    centerColor: DEFAULT_PRESET.center,
    stemLevel: 4,
    leafCount: 2,
    centerStyle: 'classic',
    headSize: 'medium',
    leafShape: 'oval',
  });

  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handleSelectTemplate = (templateId: V2FlowerTemplateId) => {
    playTick();
    const meta = V2_TEMPLATES.find((t) => t.id === templateId);
    setConfig((prev) => ({
      ...prev,
      template: templateId,
      ...(meta
        ? {
            petalCount: meta.defaultPetals,
            petalShape: meta.defaultShape,
            centerStyle: meta.defaultCenterStyle,
          }
        : {}),
    }));
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = V2_COLOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    playTick();
    setConfig((prev) => ({
      ...prev,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      centerColor: preset.center,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = authorName.trim();
    if (!cleanName) {
      setNameError(true);
      return;
    }
    setNameError(false);
    playSuccessChime();
    onPlant({
      config,
      authorName: cleanName,
      message: message.trim() || undefined,
    });
    setAuthorName('');
    setMessage('');
    setAdvancedOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="v2-modal-title"
        >
          {/* Blurred Dimmed Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.24, ease: EASE_EXIT } }}
            transition={{ duration: 0.28, ease: EASE_APPLE }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-[7px] dark:bg-black/55"
          />

          {/* Focused Centered Modal (Near-Full-Screen on Mobile) */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 8,
                    scale: 0.99,
                    transition: { duration: 0.22, ease: EASE_EXIT },
                  }
            }
            transition={{ duration: 0.32, ease: EASE_APPLE }}
            className="relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[24px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-[var(--shadow-apple-modal)] sm:max-h-[88dvh] sm:max-w-[680px] sm:rounded-[24px]"
          >
            {/* Title + Close Row */}
            <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-3 sm:px-6">
              <h2
                id="v2-modal-title"
                className="font-display text-[17.5px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]"
              >
                Plant your flower
              </h2>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  onClose();
                }}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--apple-label-secondary)] transition-colors duration-200 hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]"
              >
                <X size={16} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Full-Width Two-Mode Segmented Bar */}
            <div className="shrink-0 border-b border-[var(--apple-separator-subtle)] px-5 pb-3.5 sm:px-6">
              <div
                role="tablist"
                aria-label="Flower creation path"
                className="grid grid-cols-2 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/85 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'quick'}
                  onClick={() => {
                    if (mode !== 'quick') {
                      playTick();
                      setMode('quick');
                    }
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'quick'
                      ? 'bg-[#E9EFE5] text-[#263527] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                      : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  <Zap size={13.5} strokeWidth={1.85} aria-hidden="true" />
                  <span>Quick plant</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'custom'}
                  onClick={() => {
                    if (mode !== 'custom') {
                      playTick();
                      setMode('custom');
                    }
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'custom'
                      ? 'bg-[#E9EFE5] text-[#263527] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                      : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  <SlidersHorizontal size={13.5} strokeWidth={1.85} aria-hidden="true" />
                  <span>Customise</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto"
            >
              <div className="grid flex-1 grid-cols-1 gap-5 px-5 pt-5 pb-4 sm:grid-cols-12 sm:gap-6 sm:px-6">
                {/* Left: Clean Live SVG Preview Card */}
                <div className="relative flex min-h-[220px] flex-col items-center justify-end overflow-hidden rounded-[18px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-4 pt-5 sm:col-span-5 sm:min-h-[290px]">
                  <div className="relative z-10 flex w-full flex-1 items-end justify-center pb-2">
                    <FlowerSvgV2
                      config={config}
                      size={116}
                      showStem
                      stemCurve={-3}
                    />
                  </div>
                  {/* Soft botanical ground arc in preview */}
                  <svg
                    viewBox="0 0 260 36"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-8 w-full"
                  >
                    <path
                      d="M0 18 Q 130 2 260 16 L 260 36 L 0 36 Z"
                      className="fill-[#B5CEAE]/45 dark:fill-[#2D4330]/55"
                    />
                  </svg>
                </div>

                {/* Right: Mode Controls */}
                <div className="flex flex-col justify-start space-y-4 sm:col-span-7">
                  <AnimatePresence mode="wait" initial={false}>
                    {mode === 'quick' ? (
                      <motion.div
                        key="v2-quick"
                        initial={
                          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: -4,
                                transition: { duration: 0.16, ease: EASE_EXIT },
                              }
                        }
                        transition={{ duration: 0.24, ease: EASE_APPLE }}
                        className="space-y-5"
                      >
                        <div>
                          <label className="block text-[12px] font-medium text-[var(--apple-label-secondary)]">
                            Flower template
                          </label>
                          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {V2_TEMPLATES.map((tpl) => {
                              const selected = config.template === tpl.id;
                              return (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  onClick={() => handleSelectTemplate(tpl.id)}
                                  aria-pressed={selected}
                                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-[12px] border px-1.5 py-2 transition-[border-color,background-color] duration-200 ${
                                    selected
                                      ? 'border-[#5B7D5E] bg-[#E9EFE5]/80 dark:border-[#9EC49A] dark:bg-[#2B332A]'
                                      : 'border-[var(--apple-separator-subtle)] bg-transparent hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  <FlowerSvgV2
                                    config={{
                                      ...config,
                                      template: tpl.id,
                                      petalCount: tpl.defaultPetals,
                                      petalShape: tpl.defaultShape,
                                      centerStyle: tpl.defaultCenterStyle,
                                    }}
                                    size={32}
                                  />
                                  <span className="text-[11px] font-medium text-[var(--apple-label-primary)]">
                                    {tpl.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[var(--apple-label-secondary)]">
                            Colour
                          </label>
                          <div className="mt-2.5 flex flex-wrap items-center gap-3">
                            {V2_COLOR_PRESETS.map((preset) => {
                              const active =
                                config.primaryColor.toLowerCase() ===
                                preset.primary.toLowerCase();
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => handleSelectPreset(preset.id)}
                                  aria-label={`Select ${preset.label}`}
                                  aria-pressed={active}
                                  title={preset.label}
                                  className={`h-7 w-7 cursor-pointer rounded-full ring-offset-2 ring-offset-[var(--apple-surface-elevated)] transition-transform duration-200 hover:scale-105 ${
                                    active
                                      ? 'ring-2 ring-[var(--apple-label-primary)]'
                                      : 'ring-1 ring-black/10 dark:ring-white/15'
                                  }`}
                                  style={{ backgroundColor: preset.primary }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="v2-custom"
                        initial={
                          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: -4,
                                transition: { duration: 0.16, ease: EASE_EXIT },
                              }
                        }
                        transition={{ duration: 0.24, ease: EASE_APPLE }}
                        className="space-y-3.5"
                      >
                        {/* 1. Petal count (3–12) */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="v2-petal-count"
                              className="text-[12px] font-medium text-[var(--apple-label-secondary)]"
                            >
                              Petal count
                            </label>
                            <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--apple-label-primary)]">
                              {config.petalCount}
                            </span>
                          </div>
                          <input
                            id="v2-petal-count"
                            type="range"
                            min={3}
                            max={12}
                            step={1}
                            value={config.petalCount}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                petalCount: Number(e.target.value),
                              }))
                            }
                            className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#2E382F] dark:accent-[#CBD8C7]"
                          />
                        </div>

                        {/* 2. Petal shape */}
                        <div>
                          <span className="block text-[12px] font-medium text-[var(--apple-label-secondary)]">
                            Petal shape
                          </span>
                          <div className="mt-1.5 grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: 'rounded', label: 'Rounded', Icon: Circle },
                                { id: 'pointed', label: 'Pointed', Icon: Diamond },
                              ] as const
                            ).map(({ id, label, Icon }) => {
                              const active = config.petalShape === id;
                              return (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() => {
                                    playTick();
                                    setConfig((prev) => ({
                                      ...prev,
                                      petalShape: id as V2PetalShape,
                                    }));
                                  }}
                                  aria-pressed={active}
                                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border py-1.5 text-[12px] font-medium transition-[border-color,background-color,color] duration-200 ${
                                    active
                                      ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                      : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  <Icon size={12.5} strokeWidth={1.8} aria-hidden="true" />
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Colour: 5 presets + rainbow custom picker + Solid/Gradient toggle inline */}
                        <div className="space-y-2">
                          <span className="block text-[12px] font-medium text-[var(--apple-label-secondary)]">
                            Colour
                          </span>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {V2_COLOR_PRESETS.map((preset) => {
                                const active =
                                  config.primaryColor.toLowerCase() ===
                                  preset.primary.toLowerCase();
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => handleSelectPreset(preset.id)}
                                    aria-label={`Preset ${preset.label}`}
                                    title={preset.label}
                                    className={`h-6 w-6 cursor-pointer rounded-full ring-offset-2 ring-offset-[var(--apple-surface-elevated)] transition-transform duration-200 hover:scale-105 ${
                                      active
                                        ? 'ring-2 ring-[var(--apple-label-primary)]'
                                        : 'ring-1 ring-black/10 dark:ring-white/15'
                                    }`}
                                    style={{ backgroundColor: preset.primary }}
                                  />
                                );
                              })}

                              <label
                                title="Custom colour"
                                className="relative inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full ring-1 ring-black/15 transition-transform duration-200 hover:scale-105 dark:ring-white/20"
                                style={{
                                  background:
                                    'conic-gradient(#f0716c, #f2cc66, #a8d19d, #97b8f0, #c39df4, #f0716c)',
                                }}
                              >
                                <input
                                  type="color"
                                  aria-label="Custom petal colour"
                                  value={config.primaryColor}
                                  onChange={(e) =>
                                    setConfig((prev) => ({
                                      ...prev,
                                      primaryColor: e.target.value,
                                    }))
                                  }
                                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                />
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white"
                                  style={{ backgroundColor: config.primaryColor }}
                                />
                              </label>
                            </div>

                            <div className="inline-flex rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] p-0.5">
                              {(['solid', 'gradient'] as const satisfies readonly V2ColorMode[]).map(
                                (cMode) => {
                                  const active = config.colorMode === cMode;
                                  return (
                                    <button
                                      key={cMode}
                                      type="button"
                                      onClick={() => {
                                        playTick();
                                        setConfig((prev) => ({
                                          ...prev,
                                          colorMode: cMode,
                                        }));
                                      }}
                                      className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize transition-colors duration-200 ${
                                        active
                                          ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                                          : 'text-[var(--apple-label-secondary)]'
                                      }`}
                                    >
                                      {cMode}
                                    </button>
                                  );
                                },
                              )}
                            </div>
                          </div>

                          {config.colorMode === 'gradient' && (
                            <div className="flex items-center gap-2 pt-0.5">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/70 px-2.5 py-1 text-[11px] font-medium text-[var(--apple-label-secondary)]">
                                <input
                                  type="color"
                                  aria-label="Gradient tip colour"
                                  value={config.secondaryColor}
                                  onChange={(e) =>
                                    setConfig((prev) => ({
                                      ...prev,
                                      secondaryColor: e.target.value,
                                    }))
                                  }
                                  className="h-3.5 w-3.5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                                />
                                <span>Tip gradient colour</span>
                              </label>
                            </div>
                          )}
                        </div>

                        {/* 4. Stem height (1–5) */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="v2-stem-height"
                              className="text-[12px] font-medium text-[var(--apple-label-secondary)]"
                            >
                              Stem height
                            </label>
                            <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--apple-label-primary)]">
                              {config.stemLevel}
                            </span>
                          </div>
                          <input
                            id="v2-stem-height"
                            type="range"
                            min={1}
                            max={5}
                            step={1}
                            value={config.stemLevel}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                stemLevel: Number(e.target.value),
                              }))
                            }
                            className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#2E382F] dark:accent-[#CBD8C7]"
                          />
                        </div>

                        {/* 5. Leaves (None | One | Two) */}
                        <div>
                          <span className="block text-[12px] font-medium text-[var(--apple-label-secondary)]">
                            Leaves
                          </span>
                          <div className="mt-1.5 grid grid-cols-3 gap-2">
                            {(
                              [
                                { count: 0, label: 'None' },
                                { count: 1, label: 'One' },
                                { count: 2, label: 'Two' },
                              ] as const
                            ).map(({ count, label }) => {
                              const active = config.leafCount === count;
                              return (
                                <button
                                  key={count}
                                  type="button"
                                  onClick={() => {
                                    playTick();
                                    setConfig((prev) => ({
                                      ...prev,
                                      leafCount: count as V2LeafCount,
                                    }));
                                  }}
                                  aria-pressed={active}
                                  className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[12px] border py-1.5 text-[11px] font-medium transition-[border-color,background-color,color] duration-200 ${
                                    active
                                      ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                      : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  {count === 0 ? (
                                    <Ban size={12} strokeWidth={1.8} aria-hidden="true" />
                                  ) : count === 1 ? (
                                    <Leaf size={12} strokeWidth={1.8} aria-hidden="true" />
                                  ) : (
                                    <span className="inline-flex items-center -space-x-1">
                                      <Leaf
                                        size={11}
                                        strokeWidth={1.8}
                                        className="-scale-x-100"
                                        aria-hidden="true"
                                      />
                                      <Leaf size={11} strokeWidth={1.8} aria-hidden="true" />
                                    </span>
                                  )}
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 6. Collapsed Expandable Advanced Options */}
                        <div className="rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/45">
                          <button
                            type="button"
                            onClick={() => {
                              playTick();
                              setAdvancedOpen((prev) => !prev);
                            }}
                            aria-expanded={advancedOpen}
                            className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-[12px] font-medium text-[var(--apple-label-primary)]"
                          >
                            <span>Advanced options</span>
                            <ChevronDown
                              size={14.5}
                              strokeWidth={1.85}
                              className={`text-[var(--apple-label-secondary)] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                advancedOpen ? 'rotate-180' : 'rotate-0'
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {advancedOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{
                                  height: 0,
                                  opacity: 0,
                                  transition: { duration: 0.2, ease: EASE_EXIT },
                                }}
                                transition={{ duration: 0.28, ease: EASE_APPLE }}
                                className="overflow-hidden border-t border-[var(--apple-separator-subtle)]"
                              >
                                <div className="space-y-3 p-3">
                                  <div>
                                    <span className="block text-[11px] font-medium text-[var(--apple-label-secondary)]">
                                      Silhouette template
                                    </span>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                      {V2_TEMPLATES.map((tpl) => {
                                        const active = config.template === tpl.id;
                                        return (
                                          <button
                                            key={tpl.id}
                                            type="button"
                                            onClick={() => {
                                              playTick();
                                              setConfig((prev) => ({
                                                ...prev,
                                                template: tpl.id,
                                              }));
                                            }}
                                            className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {tpl.name}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div>
                                    <span className="block text-[11px] font-medium text-[var(--apple-label-secondary)]">
                                      Flower centre style
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['classic', 'ringed', 'stamen'] as const satisfies readonly V2CenterStyle[]
                                      ).map((styleId) => {
                                        const active = config.centerStyle === styleId;
                                        return (
                                          <button
                                            key={styleId}
                                            type="button"
                                            onClick={() => {
                                              playTick();
                                              setConfig((prev) => ({
                                                ...prev,
                                                centerStyle: styleId,
                                              }));
                                            }}
                                            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {styleId}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div>
                                    <span className="block text-[11px] font-medium text-[var(--apple-label-secondary)]">
                                      Flower-head size
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['compact', 'medium', 'large'] as const satisfies readonly V2HeadSize[]
                                      ).map((sizeId) => {
                                        const active = config.headSize === sizeId;
                                        return (
                                          <button
                                            key={sizeId}
                                            type="button"
                                            onClick={() => {
                                              playTick();
                                              setConfig((prev) => ({
                                                ...prev,
                                                headSize: sizeId,
                                              }));
                                            }}
                                            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {sizeId}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div>
                                    <span className="block text-[11px] font-medium text-[var(--apple-label-secondary)]">
                                      Leaf shape
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['oval', 'lance', 'heart'] as const satisfies readonly V2LeafShape[]
                                      ).map((lShape) => {
                                        const active = config.leafShape === lShape;
                                        return (
                                          <button
                                            key={lShape}
                                            type="button"
                                            onClick={() => {
                                              playTick();
                                              setConfig((prev) => ({
                                                ...prev,
                                                leafShape: lShape,
                                              }));
                                            }}
                                            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E9EFE5]/85 text-[#263527] dark:border-[#8DAE8C] dark:bg-[#2B332A] dark:text-[#DDE6D8]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {lShape}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Signature Inputs + Full-Width Editorial Plant CTA */}
              <div className="shrink-0 space-y-3.5 border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] px-5 py-4 sm:px-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="v2-author-name"
                      className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]"
                    >
                      Your name *
                    </label>
                    <input
                      id="v2-author-name"
                      type="text"
                      maxLength={36}
                      placeholder="e.g. Priya"
                      value={authorName}
                      onChange={(e) => {
                        setAuthorName(e.target.value);
                        if (nameError) setNameError(false);
                      }}
                      className={`mt-1 w-full rounded-[10px] border bg-[var(--apple-bg)] px-3 py-1.5 text-[13.5px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--apple-focus-ring)] ${
                        nameError
                          ? 'border-rose-400/80'
                          : 'border-[var(--apple-separator)]'
                      }`}
                    />
                    {nameError && (
                      <p className="mt-1 text-[11px] text-rose-500">
                        Please enter your name.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="v2-author-message"
                      className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]"
                    >
                      Message (optional)
                    </label>
                    <input
                      id="v2-author-message"
                      type="text"
                      maxLength={120}
                      placeholder="A short note..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-1 w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-3 py-1.5 text-[13.5px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--apple-focus-ring)]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="apple-btn-primary w-full !py-2.5 !text-[14px] !font-semibold"
                >
                  <Sprout size={15.5} strokeWidth={1.85} aria-hidden="true" />
                  <span>Plant flower</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
