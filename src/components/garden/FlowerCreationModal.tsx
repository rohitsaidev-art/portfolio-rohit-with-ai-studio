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
  FLOWER_COLOR_PRESETS,
  FLOWER_TEMPLATES,
  type ColorMode,
  type FlowerCenterStyle,
  type FlowerConfig,
  type FlowerHeadSize,
  type FlowerTemplateId,
  type LeafCount,
  type LeafShape,
  type PetalShape,
} from '../../utils/flowerGardenStore';
import { EASE_APPLE, EASE_EXIT } from '../../utils/motion';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { FlowerSvg } from './FlowerSvg';

export type CreationMode = 'quick' | 'custom';

interface FlowerCreationModalProps {
  open: boolean;
  onClose: () => void;
  onPlant: (payload: {
    config: FlowerConfig;
    authorName: string;
    message?: string;
  }) => void;
}

const DEFAULT_PRESET = FLOWER_COLOR_PRESETS[4]; // Soft Meadow Lavender matching reference preview

export function FlowerCreationModal({
  open,
  onClose,
  onPlant,
}: FlowerCreationModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<CreationMode>('quick');
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [config, setConfig] = useState<FlowerConfig>({
    template: 'daisy',
    petalCount: 6,
    petalShape: 'rounded',
    colorMode: 'solid',
    primaryColor: DEFAULT_PRESET.primary,
    secondaryColor: DEFAULT_PRESET.secondary,
    centerColor: DEFAULT_PRESET.center,
    stemLevel: 3,
    leafCount: 2,
    centerStyle: 'classic',
    headSize: 'medium',
    leafShape: 'oval',
  });

  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [nameError, setNameError] = useState(false);

  // Escape key & scroll lock while modal is open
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

  const handleSelectTemplate = (templateId: FlowerTemplateId) => {
    playTick();
    const meta = FLOWER_TEMPLATES.find((t) => t.id === templateId);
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
    const preset = FLOWER_COLOR_PRESETS.find((p) => p.id === presetId);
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
          aria-labelledby="flower-modal-title"
        >
          {/* Dimmed Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.24, ease: EASE_EXIT } }}
            transition={{ duration: 0.28, ease: EASE_APPLE }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-[6px] dark:bg-black/55"
          />

          {/* Focused Centered Modal (Near-Full-Screen on Mobile) */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 10,
                    scale: 0.985,
                    transition: { duration: 0.24, ease: EASE_EXIT },
                  }
            }
            transition={{ duration: 0.34, ease: EASE_APPLE }}
            className="relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[26px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-[var(--shadow-apple-modal)] sm:max-h-[88dvh] sm:max-w-[700px] sm:rounded-[26px]"
          >
            <h2 id="flower-modal-title" className="sr-only">
              Create and plant a flower
            </h2>

            {/* Modal Top Header: Segmented Switcher + Close */}
            <div className="relative flex shrink-0 items-center justify-center border-b border-[var(--apple-separator-subtle)] px-5 py-3.5 sm:px-6">
              <div
                role="tablist"
                aria-label="Flower creation mode"
                className="inline-flex items-center rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] p-1"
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
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'quick'
                      ? 'bg-[#E3EDE1] text-[#28422B] dark:bg-[#2B3D2D] dark:text-[#D5EAD2]'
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
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'custom'
                      ? 'bg-[#E3EDE1] text-[#28422B] dark:bg-[#2B3D2D] dark:text-[#D5EAD2]'
                      : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  <SlidersHorizontal size={13.5} strokeWidth={1.85} aria-hidden="true" />
                  <span>Customise</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playTick();
                  onClose();
                }}
                aria-label="Close modal"
                className="absolute right-4 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--apple-label-secondary)] transition-colors duration-200 hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]"
              >
                <X size={16} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto"
            >
              <div className="grid flex-1 grid-cols-1 gap-6 p-5 sm:grid-cols-12 sm:gap-7 sm:p-6">
                {/* Left Column: Live SVG Preview */}
                <div className="flex flex-col items-center justify-between rounded-[20px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-5 py-6 sm:col-span-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--apple-label-tertiary)]">
                    Live preview
                  </span>

                  <div className="my-2 flex min-h-[215px] w-full items-end justify-center overflow-hidden">
                    <FlowerSvg
                      config={config}
                      size={128}
                      showStem
                      stemCurve={-3}
                    />
                  </div>

                  {/* Subtle Meadow Horizon Ground Bar in Preview */}
                  <div className="w-full space-y-2">
                    <div className="h-1.5 w-full rounded-full bg-[#688A6B]/20" />
                    <p className="text-center text-[11.5px] text-[var(--apple-label-tertiary)]">
                      {FLOWER_TEMPLATES.find((t) => t.id === config.template)?.name ??
                        'Flower'}{' '}
                      · {config.petalCount} petals ·{' '}
                      {config.colorMode === 'gradient' ? 'Gradient' : 'Solid'}
                    </p>
                  </div>
                </div>

                {/* Right Column: Mode-Specific Controls */}
                <div className="flex flex-col justify-between space-y-5 sm:col-span-7">
                  <AnimatePresence mode="wait" initial={false}>
                    {mode === 'quick' ? (
                      <motion.div
                        key="quick-mode"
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
                        transition={{ duration: 0.26, ease: EASE_APPLE }}
                        className="space-y-5"
                      >
                        {/* Template Picker */}
                        <div>
                          <label className="block text-[12.5px] font-medium text-[var(--apple-label-secondary)]">
                            Flower template
                          </label>
                          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {FLOWER_TEMPLATES.map((tpl) => {
                              const selected = config.template === tpl.id;
                              return (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  onClick={() => handleSelectTemplate(tpl.id)}
                                  aria-pressed={selected}
                                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-[12px] border px-1.5 py-2 transition-[border-color,background-color] duration-200 ${
                                    selected
                                      ? 'border-[#5B7D5E] bg-[#E3EDE1]/60 dark:border-[#9EC49A] dark:bg-[#2B3D2D]/70'
                                      : 'border-[var(--apple-separator-subtle)] bg-transparent hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  <FlowerSvg
                                    config={{
                                      ...config,
                                      template: tpl.id,
                                      petalCount: tpl.defaultPetals,
                                      petalShape: tpl.defaultShape,
                                      centerStyle: tpl.defaultCenterStyle,
                                    }}
                                    size={34}
                                  />
                                  <span className="text-[11px] font-medium text-[var(--apple-label-primary)]">
                                    {tpl.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 5 Preset Swatches */}
                        <div>
                          <label className="block text-[12.5px] font-medium text-[var(--apple-label-secondary)]">
                            Colour
                          </label>
                          <div className="mt-2.5 flex flex-wrap items-center gap-3">
                            {FLOWER_COLOR_PRESETS.map((preset) => {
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
                                  className={`h-8 w-8 cursor-pointer rounded-full ring-offset-2 ring-offset-[var(--apple-surface-elevated)] transition-transform duration-200 hover:scale-105 ${
                                    active
                                      ? 'ring-2 ring-[#4B6B4D] dark:ring-[#B7D5AE]'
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
                        key="custom-mode"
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
                        transition={{ duration: 0.26, ease: EASE_APPLE }}
                        className="space-y-4"
                      >
                        {/* 1. Petal Count (3–12) */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="garden-petal-count"
                              className="text-[12.5px] font-medium text-[var(--apple-label-secondary)]"
                            >
                              Petal count
                            </label>
                            <span className="font-mono text-[12.5px] font-medium tabular-nums text-[var(--apple-label-primary)]">
                              {config.petalCount}
                            </span>
                          </div>
                          <input
                            id="garden-petal-count"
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
                            className="mt-2 h-1.5 w-full cursor-pointer accent-[#577A59] dark:accent-[#9EC49A]"
                          />
                        </div>

                        {/* 2. Petal Shape (Rounded | Pointed) */}
                        <div>
                          <span className="block text-[12.5px] font-medium text-[var(--apple-label-secondary)]">
                            Petal shape
                          </span>
                          <div className="mt-2 grid grid-cols-2 gap-2">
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
                                      petalShape: id as PetalShape,
                                    }));
                                  }}
                                  aria-pressed={active}
                                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border py-1.5 text-[12.5px] font-medium transition-[border-color,background-color,color] duration-200 ${
                                    active
                                      ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                                      : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  <Icon size={13} strokeWidth={1.85} aria-hidden="true" />
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Colour: 5 presets + custom picker + solid/gradient mode */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[12.5px] font-medium text-[var(--apple-label-secondary)]">
                              Colour
                            </span>
                            <div className="inline-flex rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] p-0.5">
                              {(['solid', 'gradient'] as const satisfies readonly ColorMode[]).map(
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

                          <div className="flex flex-wrap items-center gap-2.5">
                            {FLOWER_COLOR_PRESETS.map((preset) => {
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
                                  className={`h-7 w-7 cursor-pointer rounded-full ring-offset-2 ring-offset-[var(--apple-surface-elevated)] transition-transform duration-200 hover:scale-105 ${
                                    active
                                      ? 'ring-2 ring-[#4B6B4D] dark:ring-[#B7D5AE]'
                                      : 'ring-1 ring-black/10 dark:ring-white/15'
                                  }`}
                                  style={{
                                    background:
                                      config.colorMode === 'gradient'
                                        ? `linear-gradient(135deg, ${preset.secondary}, ${preset.primary})`
                                        : preset.primary,
                                  }}
                                />
                              );
                            })}

                            <span
                              aria-hidden="true"
                              className="mx-0.5 h-5 w-px bg-[var(--apple-separator-subtle)]"
                            />

                            {/* Custom Color Wheel Picker */}
                            <label
                              title="Pick custom petal colour"
                              className="relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full ring-1 ring-black/15 transition-transform duration-200 hover:scale-105 dark:ring-white/20"
                              style={{
                                background:
                                  'conic-gradient(#f27e85, #f2cc66, #8ac98e, #97b8f0, #bc96e6, #f27e85)',
                              }}
                            >
                              <input
                                type="color"
                                aria-label="Custom primary petal colour"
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
                                className="h-3 w-3 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: config.primaryColor }}
                              />
                            </label>

                            {config.colorMode === 'gradient' && (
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
                                <span>Tip</span>
                              </label>
                            )}
                          </div>
                        </div>

                        {/* 4. Stem Height (1–5) */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="garden-stem-height"
                              className="text-[12.5px] font-medium text-[var(--apple-label-secondary)]"
                            >
                              Stem height
                            </label>
                            <span className="font-mono text-[12.5px] font-medium tabular-nums text-[var(--apple-label-primary)]">
                              {config.stemLevel}
                            </span>
                          </div>
                          <input
                            id="garden-stem-height"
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
                            className="mt-2 h-1.5 w-full cursor-pointer accent-[#577A59] dark:accent-[#9EC49A]"
                          />
                        </div>

                        {/* 5. Leaves (None | One | Two) */}
                        <div>
                          <span className="block text-[12.5px] font-medium text-[var(--apple-label-secondary)]">
                            Leaves
                          </span>
                          <div className="mt-2 grid grid-cols-3 gap-2">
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
                                      leafCount: count as LeafCount,
                                    }));
                                  }}
                                  aria-pressed={active}
                                  className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[12px] border py-2 text-[11.5px] font-medium transition-[border-color,background-color,color] duration-200 ${
                                    active
                                      ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                                      : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)]'
                                  }`}
                                >
                                  {count === 0 ? (
                                    <Ban size={13} strokeWidth={1.8} aria-hidden="true" />
                                  ) : count === 1 ? (
                                    <Leaf size={13} strokeWidth={1.8} aria-hidden="true" />
                                  ) : (
                                    <span className="inline-flex items-center -space-x-1">
                                      <Leaf
                                        size={12}
                                        strokeWidth={1.8}
                                        className="-scale-x-100"
                                        aria-hidden="true"
                                      />
                                      <Leaf size={12} strokeWidth={1.8} aria-hidden="true" />
                                    </span>
                                  )}
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 6. Collapsed Expandable Advanced Options */}
                        <div className="rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/40">
                          <button
                            type="button"
                            onClick={() => {
                              playTick();
                              setAdvancedOpen((prev) => !prev);
                            }}
                            aria-expanded={advancedOpen}
                            className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-[12.5px] font-medium text-[var(--apple-label-primary)]"
                          >
                            <span>Advanced options</span>
                            <ChevronDown
                              size={15}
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
                                <div className="space-y-3.5 p-3.5">
                                  {/* Flower Template (also accessible inside Advanced if they want to switch base geometry) */}
                                  <div>
                                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                                      Silhouette template
                                    </span>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                      {FLOWER_TEMPLATES.map((tpl) => {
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
                                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {tpl.name}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Flower centre style */}
                                  <div>
                                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                                      Flower centre style
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['classic', 'ringed', 'stamen'] as const satisfies readonly FlowerCenterStyle[]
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
                                            className={`cursor-pointer rounded-lg border py-1 text-[11.5px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {styleId}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Flower-head size */}
                                  <div>
                                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                                      Flower-head size
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['compact', 'medium', 'large'] as const satisfies readonly FlowerHeadSize[]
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
                                            className={`cursor-pointer rounded-lg border py-1 text-[11.5px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                                                : 'border-[var(--apple-separator-subtle)] text-[var(--apple-label-secondary)]'
                                            }`}
                                          >
                                            {sizeId}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Leaf shape */}
                                  <div>
                                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                                      Leaf shape
                                    </span>
                                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                                      {(
                                        ['oval', 'lance', 'heart'] as const satisfies readonly LeafShape[]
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
                                            className={`cursor-pointer rounded-lg border py-1 text-[11.5px] font-medium capitalize transition-colors ${
                                              active
                                                ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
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

                  {/* Signature Inputs (Name Required + Optional Message) */}
                  <div className="grid grid-cols-1 gap-3 border-t border-[var(--apple-separator-subtle)] pt-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="garden-modal-name"
                        className="block text-[12px] font-medium text-[var(--apple-label-secondary)]"
                      >
                        Your name *
                      </label>
                      <input
                        id="garden-modal-name"
                        type="text"
                        maxLength={36}
                        placeholder="e.g. Priya"
                        value={authorName}
                        onChange={(e) => {
                          setAuthorName(e.target.value);
                          if (nameError) setNameError(false);
                        }}
                        className={`mt-1.5 w-full rounded-[11px] border bg-[var(--apple-bg)] px-3 py-2 text-[13.5px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[#5B7D5E]/40 ${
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
                        htmlFor="garden-modal-message"
                        className="block text-[12px] font-medium text-[var(--apple-label-secondary)]"
                      >
                        Message (optional)
                      </label>
                      <input
                        id="garden-modal-message"
                        type="text"
                        maxLength={120}
                        placeholder="A short note..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1.5 w-full rounded-[11px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-3 py-2 text-[13.5px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[#5B7D5E]/40"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Plant CTA */}
              <div className="shrink-0 border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] px-5 py-4 sm:px-6">
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4F6D4F] px-6 py-3 text-[14.5px] font-semibold tracking-[-0.01em] text-white transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#435E43] active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6D4F] dark:bg-[#B8D6AE] dark:text-[#172118] dark:hover:bg-[#A6C99B]"
                >
                  <Sprout size={16} strokeWidth={1.9} aria-hidden="true" />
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
