import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, SlidersHorizontal, ZoomIn } from 'lucide-react';
import type { ProjectGalleryItem } from '../data/projects';
import { playTap, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { LikeButton } from './LikeButton';

type BentoSlotKey =
  | 'topLeft'
  | 'topMid'
  | 'topRight'
  | 'topFarRight'
  | 'midLeft'
  | 'bottomLeft'
  | 'bottomMid'
  | 'rightTall';

type TileFit = 'cover' | 'contain';
type TileFocus = 'center' | 'top' | 'bottom' | 'left' | 'right';

interface BentoTileConfig {
  itemId: string;
  fit: TileFit;
  focus: TileFocus;
}

interface BentoLayoutConfig {
  gap: 4 | 8 | 12 | 16 | 20;
  maxWidth: number; // 560..1040, or 0 for 100%
  topRowHeight: number; // 0 = auto, or 140..340
  bottomRowHeight: number; // 0 = auto, or 280..560
  topSplit: number; // 1.0..3.5
  bottomSplit: number; // 1.0..2.5
  subRowSplit: number; // 0.6..2.5
  slots: Record<BentoSlotKey, BentoTileConfig>;
}

const STORAGE_KEY = 'stallsync-brand-bento-v5';

const SLOT_LABELS: Record<BentoSlotKey, string> = {
  topLeft: 'Top Left',
  topMid: 'Top Mid',
  topRight: 'Top Right',
  topFarRight: 'Top Far Right',
  midLeft: 'Mid Left',
  bottomLeft: 'Bottom Left',
  bottomMid: 'Bottom Mid',
  rightTall: 'Right Tall',
};

const DEFAULT_CONFIG: BentoLayoutConfig = {
  gap: 8,
  maxWidth: 0,
  topRowHeight: 0,
  bottomRowHeight: 0,
  topSplit: 0.86,
  bottomSplit: 1.52,
  subRowSplit: 1.12,
  slots: {
    topLeft: { itemId: 'stallsync-cap-in-use', fit: 'cover', focus: 'center' },
    topMid: { itemId: 'stallsync-logo-grid', fit: 'cover', focus: 'center' },
    topRight: { itemId: 'stallsync-cap-merch', fit: 'cover', focus: 'center' },
    topFarRight: { itemId: 'stallsync-cap-merch-2', fit: 'cover', focus: 'center' },
    midLeft: { itemId: 'stallsync-favicon-mockup', fit: 'cover', focus: 'center' },
    bottomLeft: { itemId: 'stallsync-icon-mockup-mobile', fit: 'cover', focus: 'center' },
    bottomMid: { itemId: 'stallsync-logo-bento-tagline', fit: 'cover', focus: 'center' },
    rightTall: { itemId: 'stallsync-notification-iphone-mockup', fit: 'cover', focus: 'center' },
  },
};

function loadInitialConfig(): BentoLayoutConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BentoLayoutConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      slots: {
        ...DEFAULT_CONFIG.slots,
        ...(parsed.slots ?? {}),
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

interface BrandBentoPlaygroundProps {
  items: ProjectGalleryItem[];
  brandImageRadius: number;
  getLightboxIndexForSrc: (src: string) => number;
  onOpenLightbox: (index: number) => void;
  projectSlug: string;
  coverWidth: number;
  coverHeight: number;
}

export const BrandBentoPlayground: React.FC<BrandBentoPlaygroundProps> = ({
  items,
  brandImageRadius,
  getLightboxIndexForSrc,
  onOpenLightbox,
  projectSlug,
  coverWidth,
  coverHeight,
}) => {
  const [config, setConfig] = useState<BentoLayoutConfig>(loadInitialConfig);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<BentoSlotKey>('topLeft');
  const [draggedSlot, setDraggedSlot] = useState<BentoSlotKey | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const itemById = useMemo(() => {
    const map = new Map<string, ProjectGalleryItem>();
    items.forEach((item) => map.set(item.id, item));
    return map;
  }, [items]);

  const swapSlots = (a: BentoSlotKey, b: BentoSlotKey) => {
    if (a === b) return;
    playTick();
    setConfig((prev) => ({
      ...prev,
      slots: {
        ...prev.slots,
        [a]: prev.slots[b],
        [b]: prev.slots[a],
      },
    }));
    setSelectedSlot(b);
  };

  const handleReset = () => {
    playTap();
    setConfig(DEFAULT_CONFIG);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Bento layout reset to default');
  };

  const handleCopyConfig = async () => {
    playTap();
    const payload = JSON.stringify(config, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      showToast('Bento layout config copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not copy config');
    }
  };

  const renderSlotTile = (
    slotKey: BentoSlotKey,
    extraClassName = '',
    forceFullHeight = false,
  ) => {
    const slotCfg = config.slots[slotKey];
    const item = itemById.get(slotCfg.itemId) ?? items[0];
    if (!item) return null;

    const lbIdx = getLightboxIndexForSrc(item.src);
    const isSelected = isCustomizing && selectedSlot === slotKey;
    const isDragged = draggedSlot === slotKey;
    const objectPosClass =
      slotCfg.focus === 'top'
        ? 'object-top'
        : slotCfg.focus === 'bottom'
          ? 'object-bottom'
          : slotCfg.focus === 'left'
            ? 'object-left'
            : slotCfg.focus === 'right'
              ? 'object-right'
              : 'object-center';

    const imgFitClass =
      slotCfg.fit === 'contain'
        ? `object-contain ${objectPosClass}`
        : `object-cover ${objectPosClass}`;

    return (
      <figure
        key={slotKey}
        draggable={isCustomizing}
        onDragStart={() => setDraggedSlot(slotKey)}
        onDragOver={(e) => {
          if (isCustomizing) e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (draggedSlot && draggedSlot !== slotKey) {
            swapSlots(draggedSlot, slotKey);
          }
          setDraggedSlot(null);
        }}
        onDragEnd={() => setDraggedSlot(null)}
        className={`${extraClassName} ${isDragged ? 'opacity-60' : ''}`}
      >
        <div className={`group relative ${forceFullHeight ? 'h-full' : ''}`}>
          <button
            type="button"
            onClick={() => {
              if (isCustomizing) {
                playTick();
                setSelectedSlot(slotKey);
              } else {
                playTap();
                onOpenLightbox(lbIdx);
              }
            }}
            aria-label={
              isCustomizing
                ? `Select ${SLOT_LABELS[slotKey]} slot`
                : `Inspect ${item.alt} full screen`
            }
            style={{ borderRadius: `${brandImageRadius}px` }}
            className={`group relative block w-full overflow-hidden bg-[var(--apple-bg-secondary)] text-left ring-1 ring-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] ${
              isCustomizing ? 'cursor-grab active:cursor-grabbing' : 'cursor-magnifier'
            } ${
              isSelected
                ? 'ring-2 ring-[var(--apple-link)]'
                : 'ring-black/[0.06] dark:ring-white/[0.07]'
            } ${forceFullHeight ? 'h-full' : ''}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`block w-full ${forceFullHeight ? 'h-full' : 'h-auto'} ${imgFitClass}`}
            />
            {isCustomizing ? (
              <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                {SLOT_LABELS[slotKey]}
              </span>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 opacity-75 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-95 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100 print:hidden"
                >
                  <ZoomIn size={13} strokeWidth={1.75} />
                </span>
                <span
                  style={{ backgroundColor: 'rgba(18, 18, 20, 0.66)' }}
                  className="pointer-events-none absolute bottom-3 left-3 inline-flex h-9 max-w-[calc(100%-6.5rem)] items-center truncate rounded-full px-3.5 text-[12px] font-medium leading-none text-white opacity-0 backdrop-blur-md transition-opacity duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden"
                >
                  {item.caption}
                </span>
              </>
            )}
          </button>
          {!isCustomizing && (
            <LikeButton
              id={`media:${projectSlug}:gallery:${item.id}`}
              variant="overlay"
              ariaLabel={`Like ${item.alt}`}
              className="absolute bottom-3 right-3 z-10 print:hidden"
            />
          )}
        </div>
      </figure>
    );
  };

  const activeSlotConfig = config.slots[selectedSlot];

  return (
    <section aria-label="Brand mark and icon bento grid">
      <p className="type-caption mb-3 text-[var(--apple-label-tertiary)]">
        Identity System · {items.length} plates
      </p>

      <div
        style={{
          gap: `${config.gap}px`,
          ...(config.maxWidth > 0 ? { maxWidth: `${config.maxWidth}px`, marginInline: 'auto' } : {}),
        }}
        className="flex flex-col transition-[max-width] duration-200"
      >
        {/* Top Row */}
        <div
          style={{
            gap: `${config.gap}px`,
            gridTemplateColumns: undefined,
            ...(config.topRowHeight > 0 ? { height: `${config.topRowHeight}px` } : {}),
          }}
          className="grid grid-cols-1 sm:grid-cols-[var(--bento-top-cols)]"
        >
          <style>{`
            @media (min-width: 640px) {
              [aria-label="Brand mark and icon bento grid"] {
                --bento-top-cols: ${config.topSplit}fr 1fr 1.25fr 0.93fr;
                --bento-bottom-cols: ${config.bottomSplit}fr 1fr;
                --bento-sub-cols: ${config.subRowSplit}fr 1fr;
              }
            }
          `}</style>
          {renderSlotTile('topLeft', config.topRowHeight > 0 ? 'h-full' : '', config.topRowHeight > 0)}
          {renderSlotTile('topMid', config.topRowHeight > 0 ? 'h-full' : '', config.topRowHeight > 0)}
          {renderSlotTile('topRight', config.topRowHeight > 0 ? 'h-full' : '', config.topRowHeight > 0)}
          {renderSlotTile('topFarRight', config.topRowHeight > 0 ? 'h-full' : '', config.topRowHeight > 0)}
        </div>

        {/* Bottom Bento */}
        <div
          style={{
            gap: `${config.gap}px`,
            ...(config.bottomRowHeight > 0 ? { height: `${config.bottomRowHeight}px` } : {}),
          }}
          className="grid grid-cols-1 sm:grid-cols-[var(--bento-bottom-cols)]"
        >
          <div
            style={{ gap: `${config.gap}px` }}
            className={`flex flex-col ${config.bottomRowHeight > 0 ? 'h-full min-h-0' : ''}`}
          >
            {renderSlotTile(
              'midLeft',
              config.bottomRowHeight > 0 ? 'flex-1 min-h-0' : '',
              config.bottomRowHeight > 0,
            )}
            <div
              style={{ gap: `${config.gap}px` }}
              className={`grid grid-cols-1 sm:grid-cols-[var(--bento-sub-cols)] ${
                config.bottomRowHeight > 0 ? 'flex-1 min-h-0' : ''
              }`}
            >
              {renderSlotTile(
                'bottomLeft',
                config.bottomRowHeight > 0 ? 'h-full min-h-0' : '',
                config.bottomRowHeight > 0,
              )}
              {renderSlotTile(
                'bottomMid',
                config.bottomRowHeight > 0 ? 'h-full min-h-0' : '',
                config.bottomRowHeight > 0,
              )}
            </div>
          </div>

          {renderSlotTile('rightTall', 'h-full min-h-0', true)}
        </div>
      </div>

      {/* Controls Bar below the Bento */}
      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2 print:hidden">
        <div
          role="group"
          aria-label="Bento grid spacing"
          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 p-0.5"
        >
          <span className="pl-2 pr-1 text-[10.5px] font-medium text-[var(--apple-label-tertiary)]">
            Gap
          </span>
          {([4, 8, 12, 16, 20] as const).map((gap) => (
            <button
              key={gap}
              type="button"
              onClick={() => {
                playTick();
                setConfig((prev) => ({ ...prev, gap }));
              }}
              aria-pressed={config.gap === gap}
              className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                config.gap === gap
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {gap}px
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            setIsCustomizing((prev) => !prev);
          }}
          aria-expanded={isCustomizing}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            isCustomizing
              ? 'border-[var(--apple-link)] bg-[var(--apple-link)]/10 text-[var(--apple-link)]'
              : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
          }`}
        >
          <SlidersHorizontal size={12} strokeWidth={1.8} />
          <span>{isCustomizing ? 'Done editing' : 'Customize Bento'}</span>
        </button>
      </div>

      {/* Interactive Bento Layout Studio Drawer */}
      {isCustomizing && (
        <div className="mt-3 rounded-[14px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/70 p-4 text-[12px] print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--apple-separator-subtle)] pb-3">
            <div>
              <p className="font-medium text-[var(--apple-label-primary)]">
                Bento Layout Studio
              </p>
              <p className="text-[11px] text-[var(--apple-label-tertiary)]">
                Drag tiles to swap positions, or click any tile to edit its image, fit, and focal point.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]"
              >
                <RotateCcw size={11.5} />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--apple-label-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--apple-bg)] transition-opacity hover:opacity-90"
              >
                {copied ? <Check size={11.5} /> : <Copy size={11.5} />}
                <span>{copied ? 'Copied' : 'Copy Spec'}</span>
              </button>
            </div>
          </div>

          {/* Grid Size & Proportions */}
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Container Width</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.maxWidth === 0 ? 'Full (100%)' : `${config.maxWidth}px`}
                </span>
              </span>
              <input
                type="range"
                min={560}
                max={1040}
                step={20}
                value={config.maxWidth === 0 ? 1040 : config.maxWidth}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setConfig((prev) => ({ ...prev, maxWidth: v >= 1040 ? 0 : v }));
                }}
                className="accent-[var(--apple-link)]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Top Row Height</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.topRowHeight === 0 ? 'Auto' : `${config.topRowHeight}px`}
                </span>
              </span>
              <input
                type="range"
                min={140}
                max={340}
                step={10}
                value={config.topRowHeight === 0 ? 140 : config.topRowHeight}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setConfig((prev) => ({ ...prev, topRowHeight: v <= 140 ? 0 : v }));
                }}
                className="accent-[var(--apple-link)]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Bottom Area Height</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.bottomRowHeight === 0 ? 'Auto' : `${config.bottomRowHeight}px`}
                </span>
              </span>
              <input
                type="range"
                min={280}
                max={560}
                step={10}
                value={config.bottomRowHeight === 0 ? 280 : config.bottomRowHeight}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setConfig((prev) => ({ ...prev, bottomRowHeight: v <= 280 ? 0 : v }));
                }}
                className="accent-[var(--apple-link)]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Top Row Split</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.topSplit.toFixed(2)} : 1
                </span>
              </span>
              <input
                type="range"
                min={0.6}
                max={3.5}
                step={0.05}
                value={config.topSplit}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, topSplit: Number(e.target.value) }))
                }
                className="accent-[var(--apple-link)]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Bottom Left vs Right</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.bottomSplit.toFixed(2)} : 1
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.05}
                value={config.bottomSplit}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, bottomSplit: Number(e.target.value) }))
                }
                className="accent-[var(--apple-link)]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-[var(--apple-label-secondary)]">
                <span>Sub-Row Split</span>
                <span className="tabular-nums text-[var(--apple-label-tertiary)]">
                  {config.subRowSplit.toFixed(2)} : 1
                </span>
              </span>
              <input
                type="range"
                min={0.6}
                max={2.5}
                step={0.05}
                value={config.subRowSplit}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, subRowSplit: Number(e.target.value) }))
                }
                className="accent-[var(--apple-link)]"
              />
            </label>
          </div>

          {/* Selected Tile Controls */}
          <div className="mt-3.5 border-t border-[var(--apple-separator-subtle)] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[11px] font-medium text-[var(--apple-label-secondary)]">
                  Slot:
                </span>
                {(Object.keys(SLOT_LABELS) as BentoSlotKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      playTick();
                      setSelectedSlot(key);
                    }}
                    className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                      selectedSlot === key
                        ? 'bg-[var(--apple-link)] text-white'
                        : 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {SLOT_LABELS[key]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Assign image to selected slot"
                  value={activeSlotConfig.itemId}
                  onChange={(e) => {
                    const itemId = e.target.value;
                    setConfig((prev) => ({
                      ...prev,
                      slots: {
                        ...prev.slots,
                        [selectedSlot]: { ...prev.slots[selectedSlot], itemId },
                      },
                    }));
                  }}
                  className="rounded-lg border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] px-2 py-1 text-[11px] text-[var(--apple-label-primary)]"
                >
                  {items.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.caption}
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-0.5">
                  {(['cover', 'contain'] as const).map((fit) => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => {
                        playTick();
                        setConfig((prev) => ({
                          ...prev,
                          slots: {
                            ...prev.slots,
                            [selectedSlot]: { ...prev.slots[selectedSlot], fit },
                          },
                        }));
                      }}
                      className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium capitalize ${
                        activeSlotConfig.fit === fit
                          ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                          : 'text-[var(--apple-label-tertiary)]'
                      }`}
                    >
                      {fit}
                    </button>
                  ))}
                </div>

                <div className="inline-flex rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-0.5">
                  {(['center', 'top', 'bottom', 'left', 'right'] as const).map((focus) => (
                    <button
                      key={focus}
                      type="button"
                      onClick={() => {
                        playTick();
                        setConfig((prev) => ({
                          ...prev,
                          slots: {
                            ...prev.slots,
                            [selectedSlot]: { ...prev.slots[selectedSlot], focus },
                          },
                        }));
                      }}
                      className={`cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                        activeSlotConfig.focus === focus
                          ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                          : 'text-[var(--apple-label-tertiary)]'
                      }`}
                    >
                      {focus}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
