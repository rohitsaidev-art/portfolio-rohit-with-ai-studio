import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Select } from '@base-ui/react/select';
import { Slider } from '@base-ui/react/slider';
import { Switch } from '@base-ui/react/switch';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Crosshair,
  Download,
  EyeOff,
  GripVertical,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppleTooltip } from '../AppleTooltip';
import { encodeAnimatedGif } from '../../utils/gifEncoder';
import {
  checkFrameEdgeCoverage,
  computeCoverSize,
  DEFAULT_MATCH_CUT_FRAMES,
  getAspectRatioValue,
  pointerDeltaToFrameOffset,
  type AspectPreset,
  type MatchCutFrame,
} from '../../utils/matchCut';

const STORAGE_KEY = 'stallsync_match_cut_studio_v3';

type StudioMode = 'align' | 'preview';

function StudioSlider({
  label,
  value,
  min,
  max,
  step,
  disabled = false,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}) {
  return (
    <div className={disabled ? 'pointer-events-none opacity-45' : ''}>
      <Slider.Root
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(next) => {
          const val = Array.isArray(next) ? next[0] : next;
          if (typeof val === 'number') onChange(val);
        }}
        className="relative flex h-5 w-full touch-none select-none items-center"
      >
        <Slider.Control className="flex w-full cursor-pointer items-center py-1.5">
          <Slider.Track className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--apple-control-tonal)]">
            <Slider.Indicator className="h-full rounded-full bg-[var(--apple-label-primary)]" />
          </Slider.Track>
          <Slider.Thumb className="block h-4 w-4 rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-control-thumb)] shadow-[var(--shadow-apple-sm)] transition-transform duration-100 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] active:scale-95" />
        </Slider.Control>
      </Slider.Root>
    </div>
  );
}

function StudioStepper({
  label,
  value,
  min,
  max,
  step,
  formatValue,
  onChange,
  compact = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue: (val: number) => string;
  onChange: (next: number) => void;
  compact?: boolean;
}) {
  const clampRound = (n: number) => {
    const clamped = Math.min(max, Math.max(min, n));
    return Number(clamped.toFixed(2));
  };

  return (
    <div
      className={`inline-flex items-center rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] ${
        compact ? 'h-8 px-1' : 'h-9 w-full justify-between px-1.5'
      }`}
    >
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(clampRound(value - step))}
        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--apple-label-secondary)] transition-colors hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] disabled:pointer-events-none disabled:opacity-30"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={`select-none text-center font-mono text-[12px] font-medium tabular-nums text-[var(--apple-label-primary)] ${
          compact ? 'min-w-[46px] px-1' : 'flex-1 px-2'
        }`}
      >
        {formatValue(value)}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(clampRound(value + step))}
        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--apple-label-secondary)] transition-colors hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] disabled:pointer-events-none disabled:opacity-30"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function StudioSwitch({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[12.5px] font-medium text-[var(--apple-label-primary)]">
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
          checked
            ? 'border-transparent bg-[var(--apple-label-primary)]'
            : 'border-[var(--apple-separator)] bg-[var(--apple-control-tonal)]'
        }`}
      >
        <Switch.Thumb
          className={`block h-[16px] w-[16px] rounded-full bg-[var(--apple-control-thumb)] shadow-xs transition-transform duration-200 ${
            checked ? 'translate-x-[18px]' : 'translate-x-[2px]'
          }`}
        />
      </Switch.Root>
      <span>{label}</span>
    </label>
  );
}

function loadSavedState(): {
  frames: MatchCutFrame[];
  intervalMs: number;
  aspect: AspectPreset;
  radiusPx: number;
  anchorFrameId: string;
} {
  const fallback = {
    frames: DEFAULT_MATCH_CUT_FRAMES.map((f) => ({ ...f })),
    intervalMs: 300,
    aspect: '4:5' as AspectPreset,
    radiusPx: 8,
    anchorFrameId: DEFAULT_MATCH_CUT_FRAMES[0].id,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<typeof fallback>;
    return {
      frames:
        Array.isArray(parsed.frames) && parsed.frames.length > 0
          ? parsed.frames.map((f, i) => ({
              ...(DEFAULT_MATCH_CUT_FRAMES[i] ?? DEFAULT_MATCH_CUT_FRAMES[0]),
              ...f,
              naturalWidth: f.naturalWidth || 1000,
              naturalHeight: f.naturalHeight || 1000,
            }))
          : fallback.frames,
      intervalMs:
        typeof parsed.intervalMs === 'number'
          ? Math.min(1000, Math.max(100, parsed.intervalMs))
          : fallback.intervalMs,
      aspect:
        parsed.aspect === '1:1' || parsed.aspect === '16:9' || parsed.aspect === '4:5'
          ? parsed.aspect
          : fallback.aspect,
      radiusPx:
        typeof parsed.radiusPx === 'number'
          ? Math.min(24, Math.max(0, parsed.radiusPx))
          : fallback.radiusPx,
      anchorFrameId:
        typeof parsed.anchorFrameId === 'string'
          ? parsed.anchorFrameId
          : fallback.anchorFrameId,
    };
  } catch {
    return fallback;
  }
}

/**
 * Shared transform renderer used by the main Crop Stage, Ghost Onion Skin,
 * and every cropped miniature in the Sequence Grid.
 */
const MatchCutFrameLayer = memo(function MatchCutFrameLayer({
  frame,
  aspect,
  opacity = 1,
  className = '',
  visible = true,
  zIndex = 1,
}: {
  frame: MatchCutFrame;
  aspect: AspectPreset;
  opacity?: number;
  className?: string;
  visible?: boolean;
  zIndex?: number;
}) {
  const stageAspect = getAspectRatioValue(aspect);
  const { baseW, baseH } = computeCoverSize(
    frame.naturalWidth,
    frame.naturalHeight,
    100,
    100 / stageAspect,
  );
  const widthPct = `${baseW}%`;
  const heightPct = `${baseH * stageAspect}%`;

  return (
    <div
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`}
      style={{
        opacity: visible ? opacity : 0,
        visibility: visible ? 'visible' : 'hidden',
        zIndex,
        transform: `scale(${frame.scale}) rotate(${frame.rotate}deg)`,
        transformOrigin: 'center center',
      }}
    >
      <img
        src={frame.src}
        alt=""
        draggable={false}
        decoding="async"
        className="max-h-none max-w-none select-none"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: widthPct,
          height: heightPct,
          transform: `translate(calc(-50% + ${frame.x}%), calc(-50% + ${frame.y}%))`,
        }}
      />
    </div>
  );
});

const SequenceGridCard = memo(function SequenceGridCard({
  frame,
  enabledIndex,
  aspect,
  stageAspect,
  isSelected,
  isPlayingThis,
  isDropTarget,
  onSelect,
  onExclude,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  frame: MatchCutFrame;
  enabledIndex: number;
  aspect: AspectPreset;
  stageAspect: number;
  isSelected: boolean;
  isPlayingThis: boolean;
  isDropTarget: boolean;
  onSelect: (id: string) => void;
  onExclude: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (id: string) => void;
  onDragEnd: () => void;
}) {
  const isCustom = frame.id.startsWith('custom-') || frame.id.includes('-copy-');

  return (
    <div
      draggable
      onDragStart={() => onDragStart(frame.id)}
      onDragOver={(e) => onDragOver(e, frame.id)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(frame.id);
      }}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col rounded-xl border p-1.5 transition-all duration-150 ${
        isDropTarget
          ? 'scale-[1.03] border-[var(--apple-link)] bg-[var(--apple-surface-elevated)] ring-2 ring-[var(--apple-focus-ring)]'
          : isPlayingThis
            ? 'border-[var(--apple-link)] bg-[var(--apple-surface-elevated)] ring-2 ring-[var(--apple-focus-ring)]'
            : isSelected
              ? 'border-[var(--apple-label-primary)] bg-[var(--apple-surface-elevated)] ring-1 ring-[var(--apple-label-primary)]'
              : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] hover:border-[var(--apple-separator-strong)]'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(frame.id)}
        className="relative w-full cursor-pointer overflow-hidden rounded-lg border border-[var(--apple-separator-subtle)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
        style={{
          aspectRatio: `${stageAspect}`,
          backgroundColor: frame.bgTone,
        }}
      >
        <MatchCutFrameLayer frame={frame} aspect={aspect} />
        <span className="absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs">
          <GripVertical className="h-2.5 w-2.5 opacity-75" />
          {enabledIndex + 1}
        </span>
      </button>

      <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
        <p className="min-w-0 flex-1 truncate text-[11px] font-medium text-[var(--apple-label-primary)]">
          {frame.label}
        </p>

        <div className="flex shrink-0 items-center gap-0.5">
          <AppleTooltip label="Exclude from GIF (moves to Excluded tray)" placement="top">
            <button
              type="button"
              aria-label={`Exclude ${frame.label}`}
              onClick={() => onExclude(frame.id)}
              className="cursor-pointer rounded p-1 text-[var(--apple-label-tertiary)] transition-colors hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]"
            >
              <EyeOff className="h-3 w-3" />
            </button>
          </AppleTooltip>
          {isCustom && (
            <AppleTooltip label="Delete added image permanently" placement="top">
              <button
                type="button"
                aria-label={`Delete ${frame.label}`}
                onClick={() => onDelete(frame.id)}
                className="cursor-pointer rounded p-1 text-[var(--apple-error)] transition-colors hover:bg-[var(--apple-error-ring)]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </AppleTooltip>
          )}
        </div>
      </div>
    </div>
  );
});

export function MatchCutStudioSection() {
  const initial = useMemo(() => loadSavedState(), []);
  const [frames, setFrames] = useState<MatchCutFrame[]>(initial.frames);
  const [intervalMs, setIntervalMs] = useState<number>(initial.intervalMs);
  const [aspect, setAspect] = useState<AspectPreset>(initial.aspect);
  const [radiusPx, setRadiusPx] = useState<number>(initial.radiusPx);
  const [anchorFrameId, setAnchorFrameId] = useState<string>(initial.anchorFrameId);

  const [mode, setMode] = useState<StudioMode>('align');
  const [showCrosshair, setShowCrosshair] = useState<boolean>(true);
  const [showOnionSkin, setShowOnionSkin] = useState<boolean>(true);
  const [onionOpacity, setOnionOpacity] = useState<number>(32);

  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstActive = initial.frames.find((f) => f.enabled);
    return firstActive?.id ?? initial.frames[0]?.id ?? '';
  });
  const [playIndex, setPlayIndex] = useState<number>(0);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState<boolean>(false);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<string | null>(null);

  const cropBoxRef = useRef<HTMLDivElement | null>(null);
  const darkroomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragLastRef = useRef<{ x: number; y: number } | null>(null);

  const enabledFrames = useMemo(() => frames.filter((f) => f.enabled), [frames]);
  const excludedFrames = useMemo(() => frames.filter((f) => !f.enabled), [frames]);

  // Keep selectedFrame strictly within active/enabled frames so excluded frames never stay on canvas
  const selectedFrame = useMemo(() => {
    const found = enabledFrames.find((f) => f.id === selectedId);
    return found ?? enabledFrames[0] ?? null;
  }, [enabledFrames, selectedId]);

  const previewFrame =
    enabledFrames[playIndex % Math.max(1, enabledFrames.length)] ?? null;

  const activeStageFrame = mode === 'preview' ? previewFrame : selectedFrame;

  const anchorFrame = useMemo(
    () =>
      enabledFrames.find((f) => f.id === anchorFrameId) ??
      frames.find((f) => f.id === anchorFrameId) ??
      enabledFrames[0] ??
      frames[0],
    [enabledFrames, frames, anchorFrameId],
  );

  const coverage = useMemo(() => {
    if (!activeStageFrame) {
      return { isExposed: false, safeScale: 1, clampedX: 0, clampedY: 0 };
    }
    return checkFrameEdgeCoverage(activeStageFrame, aspect);
  }, [activeStageFrame, aspect]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ frames, intervalMs, aspect, radiusPx, anchorFrameId }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [frames, intervalMs, aspect, radiusPx, anchorFrameId]);

  useEffect(() => {
    if (mode !== 'preview' || enabledFrames.length <= 1) return;
    const timer = window.setInterval(() => {
      setPlayIndex((prev) => (prev + 1) % enabledFrames.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [mode, intervalMs, enabledFrames.length]);

  const updateFrame = useCallback((id: string, patch: Partial<MatchCutFrame>) => {
    setFrames((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }, []);

  const enterPreview = useCallback(() => {
    if (enabledFrames.length === 0) return;
    const idx = enabledFrames.findIndex((f) => f.id === selectedFrame?.id);
    if (idx >= 0) setPlayIndex(idx);
    setMode('preview');
  }, [enabledFrames, selectedFrame]);

  const enterAlign = useCallback(
    (targetId?: string) => {
      const idToSelect = targetId ?? previewFrame?.id ?? selectedFrame?.id;
      if (idToSelect) setSelectedId(idToSelect);
      setMode('align');
    },
    [previewFrame, selectedFrame],
  );

  const stepActiveFrame = useCallback(
    (delta: -1 | 1) => {
      if (enabledFrames.length === 0) return;
      const curIdx = Math.max(
        0,
        enabledFrames.findIndex(
          (f) => f.id === (mode === 'preview' ? previewFrame?.id : selectedFrame?.id),
        ),
      );
      const nextIdx = (curIdx + delta + enabledFrames.length) % enabledFrames.length;
      const nextFrame = enabledFrames[nextIdx];
      setSelectedId(nextFrame.id);
      if (mode === 'preview') {
        setPlayIndex(nextIdx);
        setMode('align');
      }
    },
    [enabledFrames, mode, previewFrame, selectedFrame],
  );

  // Pinch-only zoom on Darkroom (e.ctrlKey === true on Mac trackpad pinch / Ctrl+wheel).
  // Normal two-finger scroll passes straight through to scroll the page smoothly!
  useEffect(() => {
    const el = darkroomRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (mode !== 'align' || !selectedFrame || !e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();
      const step = -e.deltaY * 0.008;
      const nextScale = Number(
        Math.min(4.5, Math.max(0.5, selectedFrame.scale + step)).toFixed(2),
      );
      updateFrame(selectedFrame.id, { scale: nextScale });
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [mode, selectedFrame, updateFrame]);

  const handleDarkroomKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!selectedFrame) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (mode === 'preview') enterAlign();
      else enterPreview();
      return;
    }
    if (e.key === '[' || e.key === ',') {
      e.preventDefault();
      stepActiveFrame(-1);
      return;
    }
    if (e.key === ']' || e.key === '.') {
      e.preventDefault();
      stepActiveFrame(1);
      return;
    }
    if (mode !== 'align') return;

    const nudgeStep = e.shiftKey ? 2.5 : 0.5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        x: Number((selectedFrame.x - nudgeStep).toFixed(1)),
      });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        x: Number((selectedFrame.x + nudgeStep).toFixed(1)),
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        y: Number((selectedFrame.y - nudgeStep).toFixed(1)),
      });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        y: Number((selectedFrame.y + nudgeStep).toFixed(1)),
      });
    } else if (e.key === '=' || e.key === '+') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        scale: Number(Math.min(4.5, selectedFrame.scale + 0.05).toFixed(2)),
      });
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      updateFrame(selectedFrame.id, {
        scale: Number(Math.max(0.5, selectedFrame.scale - 0.05).toFixed(2)),
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'align' || !selectedFrame) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    dragLastRef.current = { x: e.clientX, y: e.clientY };
    setIsDraggingCanvas(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCanvas || !dragLastRef.current || !selectedFrame || !cropBoxRef.current) {
      return;
    }
    const dx = e.clientX - dragLastRef.current.x;
    const dy = e.clientY - dragLastRef.current.y;
    dragLastRef.current = { x: e.clientX, y: e.clientY };

    const rect = cropBoxRef.current.getBoundingClientRect();
    const { baseW, baseH } = computeCoverSize(
      selectedFrame.naturalWidth,
      selectedFrame.naturalHeight,
      rect.width,
      rect.height,
    );
    const { dxPct, dyPct } = pointerDeltaToFrameOffset(
      dx,
      dy,
      baseW,
      baseH,
      selectedFrame.scale,
      selectedFrame.rotate,
    );
    updateFrame(selectedFrame.id, {
      x: Number(Math.max(-95, Math.min(95, selectedFrame.x + dxPct)).toFixed(2)),
      y: Number(Math.max(-95, Math.min(95, selectedFrame.y + dyPct)).toFixed(2)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCanvas) return;
    dragLastRef.current = null;
    setIsDraggingCanvas(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
  };

  const handleSnapInsideBounds = () => {
    if (!selectedFrame) return;
    updateFrame(selectedFrame.id, {
      scale: coverage.safeScale,
      x: coverage.clampedX,
      y: coverage.clampedY,
    });
  };

  // Exclude frame & immediately switch Darkroom to the next active frame so hidden frames never linger on screen
  const handleExcludeFrame = useCallback(
    (id: string) => {
      const activeIdx = enabledFrames.findIndex((f) => f.id === id);
      const remaining = enabledFrames.filter((f) => f.id !== id);
      updateFrame(id, { enabled: false });
      if (selectedFrame?.id === id && remaining.length > 0) {
        const nextCandidate =
          remaining[Math.min(Math.max(0, activeIdx), remaining.length - 1)];
        setSelectedId(nextCandidate.id);
      }
    },
    [enabledFrames, selectedFrame, updateFrame],
  );

  const handleRestoreFrame = useCallback(
    (id: string) => {
      updateFrame(id, { enabled: true });
      setSelectedId(id);
      setMode('align');
    },
    [updateFrame],
  );

  const handleDeleteCustom = useCallback(
    (id: string) => {
      setFrames((prev) => {
        const next = prev.filter((f) => f.id !== id);
        if (selectedFrame?.id === id) {
          const nextActive = next.find((f) => f.enabled);
          setSelectedId(nextActive?.id ?? '');
        }
        return next;
      });
    },
    [selectedFrame],
  );

  // Drag-and-drop sequence reordering directly on the grid
  const handleCardDragStart = useCallback((id: string) => {
    setDraggedCardId(id);
  }, []);

  const handleCardDragOver = useCallback(
    (e: React.DragEvent, targetId: string) => {
      e.preventDefault();
      if (draggedCardId && draggedCardId !== targetId) {
        setDropTargetId(targetId);
      }
    },
    [draggedCardId],
  );

  const handleCardDrop = useCallback(
    (targetId: string) => {
      if (!draggedCardId || draggedCardId === targetId) {
        setDraggedCardId(null);
        setDropTargetId(null);
        return;
      }
      setFrames((prev) => {
        const fromIdx = prev.findIndex((f) => f.id === draggedCardId);
        const toIdx = prev.findIndex((f) => f.id === targetId);
        if (fromIdx < 0 || toIdx < 0) return prev;
        const next = [...prev];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
      });
      setDraggedCardId(null);
      setDropTargetId(null);
    },
    [draggedCardId],
  );

  const handleCardDragEnd = useCallback(() => {
    setDraggedCardId(null);
    setDropTargetId(null);
  }, []);

  const handleDuplicateFrame = (frame: MatchCutFrame) => {
    const copy: MatchCutFrame = {
      ...frame,
      id: `${frame.id}-copy-${Date.now().toString(36)}`,
      label: `${frame.label} (Copy)`,
      enabled: true,
    };
    setFrames((prev) => {
      const idx = prev.findIndex((f) => f.id === frame.id);
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    setSelectedId(copy.id);
    setMode('align');
  };

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: MatchCutFrame[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(file);
      });
      if (!dataUrl) continue;
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth || 1000, h: img.naturalHeight || 1000 });
        img.onerror = () => resolve({ w: 1000, h: 1000 });
        img.src = dataUrl;
      });
      added.push({
        id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: file.name.replace(/\.[^.]+$/, ''),
        src: dataUrl,
        naturalWidth: dims.w,
        naturalHeight: dims.h,
        bgTone: '#0F3D2E',
        enabled: true,
        x: 0,
        y: 0,
        scale: 1.2,
        rotate: 0,
      });
    }
    if (added.length > 0) {
      setFrames((prev) => [...prev, ...added]);
      setSelectedId(added[0].id);
      setMode('align');
    }
  };

  const handleExportGif = async () => {
    if (enabledFrames.length === 0 || exportProgress) return;
    try {
      setExportProgress('Preparing…');
      const outW = 640;
      const outH = Math.round(outW / getAspectRatioValue(aspect));
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas 2D unavailable');

      const captured: { data: Uint8ClampedArray; width: number; height: number }[] = [];

      for (let i = 0; i < enabledFrames.length; i++) {
        const frame = enabledFrames[i];
        setExportProgress(`Frame ${i + 1}/${enabledFrames.length}`);
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.crossOrigin = 'anonymous';
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = frame.src;
        });

        ctx.save();
        ctx.fillStyle = frame.bgTone;
        ctx.fillRect(0, 0, outW, outH);

        const { baseW, baseH } = computeCoverSize(
          frame.naturalWidth,
          frame.naturalHeight,
          outW,
          outH,
        );
        ctx.translate(outW / 2, outH / 2);
        ctx.scale(frame.scale, frame.scale);
        ctx.rotate((frame.rotate * Math.PI) / 180);
        ctx.drawImage(
          img,
          -baseW / 2 + (frame.x / 100) * baseW,
          -baseH / 2 + (frame.y / 100) * baseH,
          baseW,
          baseH,
        );
        ctx.restore();

        const imgData = ctx.getImageData(0, 0, outW, outH);
        captured.push({ data: imgData.data, width: outW, height: outH });
      }

      setExportProgress('Encoding…');
      const gifBytes = encodeAnimatedGif(captured, intervalMs);
      const blob = new Blob([gifBytes.buffer as ArrayBuffer], { type: 'image/gif' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stallsync-match-cut-${aspect.replace(':', 'x')}-${intervalMs}ms.gif`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setExportProgress(null);
    }
  };

  const handleCopyConfig = async () => {
    const payload = JSON.stringify(
      {
        intervalMs,
        aspect,
        radiusPx,
        frames: enabledFrames.map(({ id, label, x, y, scale, rotate, bgTone }) => ({
          id,
          label,
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          scale: Number(scale.toFixed(2)),
          rotate,
          bgTone,
        })),
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const stageAspect = getAspectRatioValue(aspect);
  const stageBoxStyle =
    aspect === '4:5'
      ? { width: 'min(100%, 340px)', aspectRatio: '4 / 5' }
      : aspect === '1:1'
        ? { width: 'min(100%, 390px)', aspectRatio: '1 / 1' }
        : { width: 'min(100%, 520px)', aspectRatio: '16 / 9' };

  return (
    <div className="space-y-4">
      {/* Unified Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-3 shadow-[var(--shadow-apple-sm)]">
        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Mode Control */}
          <div className="relative inline-flex items-center rounded-[11px] bg-[var(--apple-control-tonal)] p-1 text-[12.5px]">
            {(
              [
                {
                  id: 'align',
                  label: 'Align & Crop',
                  tip: 'Edit one frame at a time: drag to position, pinch to zoom, or nudge with arrows',
                },
                {
                  id: 'preview',
                  label: 'Preview Loop',
                  tip: 'Play your finished hard-cut GIF without guides or overlays',
                },
              ] as const
            ).map((item) => {
              const active = mode === item.id;
              return (
                <AppleTooltip key={item.id} label={item.tip}>
                  <button
                    type="button"
                    onClick={() => (item.id === 'preview' ? enterPreview() : enterAlign())}
                    className={`relative z-10 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 py-1.5 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                      active
                        ? 'text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="matchcut-mode-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                        className="absolute inset-0 -z-10 rounded-[8px] bg-[var(--apple-control-thumb)] shadow-xs"
                      />
                    )}
                    {item.id === 'preview' &&
                      (active ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      ))}
                    <span>{item.label}</span>
                  </button>
                </AppleTooltip>
              );
            })}
          </div>

          <div className="hidden h-5 w-px bg-[var(--apple-separator)] sm:block" />

          {/* Aspect Ratio Segmented Pill */}
          <AppleTooltip label="Output frame shape (4:5 matches portrait social reels)">
            <div
              role="group"
              aria-label="Output aspect ratio"
              className="relative inline-flex items-center rounded-[11px] bg-[var(--apple-control-tonal)] p-1 text-[12px]"
            >
              {(['4:5', '1:1', '16:9'] as const).map((ratio) => {
                const active = aspect === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspect(ratio)}
                    className={`relative z-10 cursor-pointer rounded-[8px] px-2.5 py-1 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                      active
                        ? 'text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="matchcut-aspect-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                        className="absolute inset-0 -z-10 rounded-[8px] bg-[var(--apple-control-thumb)] shadow-xs"
                      />
                    )}
                    {ratio}
                  </button>
                );
              })}
            </div>
          </AppleTooltip>

          {/* Cut Speed Stepper */}
          <AppleTooltip label="Duration each frame stays visible before hard-cutting to the next (0.05s steps)">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[var(--apple-label-secondary)]">
                Cut
              </span>
              <StudioStepper
                compact
                label="Cut interval"
                min={100}
                max={1000}
                step={50}
                value={intervalMs}
                formatValue={(ms) => `${(ms / 1000).toFixed(2)}s`}
                onChange={setIntervalMs}
              />
            </div>
          </AppleTooltip>
        </div>

        {/* Export Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <AppleTooltip label="Copy calibrated sequence JSON to clipboard">
            <button
              type="button"
              onClick={handleCopyConfig}
              className="apple-btn-outline !min-h-[36px] min-w-[122px] justify-center !px-3.5 !text-[12.5px]"
            >
              {copiedJson ? (
                <>
                  <Check size={13.5} strokeWidth={2} className="text-[var(--apple-success)]" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy size={13.5} strokeWidth={1.8} />
                  <span>Copy Config</span>
                </>
              )}
            </button>
          </AppleTooltip>

          <AppleTooltip label="Render and download your active frames as a looping .gif file">
            <button
              type="button"
              onClick={handleExportGif}
              disabled={Boolean(exportProgress) || enabledFrames.length === 0}
              className="apple-btn-primary !min-h-[36px] min-w-[138px] justify-center !px-4 !text-[12.5px]"
            >
              <Download size={13.5} strokeWidth={1.8} />
              <span className="tabular-nums">{exportProgress ?? 'Download GIF'}</span>
            </button>
          </AppleTooltip>
        </div>
      </div>

      {/* Main Workspace: Fixed-Height Darkroom + Right Inspector */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Center Darkroom Canvas */}
        <section className="flex flex-col rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-4 shadow-[var(--shadow-apple-sm)] xl:col-span-8">
          <div
            ref={darkroomRef}
            tabIndex={0}
            onKeyDown={handleDarkroomKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={() => {
              if (mode === 'preview') enterAlign();
            }}
            className={`relative flex h-[480px] select-none items-center justify-center overflow-hidden rounded-xl border border-[var(--apple-separator)] bg-[#141413] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] sm:h-[520px] ${
              mode === 'align'
                ? isDraggingCanvas
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-pointer'
            }`}
          >
            {/* Uncropped ambient bleed only in Align mode */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute flex items-center justify-center transition-opacity duration-150 ${
                mode === 'align' ? 'opacity-100' : 'opacity-0'
              }`}
              style={stageBoxStyle}
            >
              <div className="relative h-full w-full overflow-visible">
                {selectedFrame && (
                  <MatchCutFrameLayer
                    frame={selectedFrame}
                    aspect={aspect}
                    opacity={0.26}
                  />
                )}
              </div>
            </div>

            {/* Crisp Clipped Crop Viewport */}
            <div
              ref={cropBoxRef}
              className="relative overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_22px_50px_rgba(0,0,0,0.48)]"
              style={{
                ...stageBoxStyle,
                borderRadius: `${radiusPx}px`,
                backgroundColor: activeStageFrame?.bgTone ?? '#0F3D2E',
              }}
            >
              {mode === 'preview' ? (
                enabledFrames.map((frame, i) => (
                  <MatchCutFrameLayer
                    key={frame.id}
                    frame={frame}
                    aspect={aspect}
                    visible={i === playIndex % enabledFrames.length}
                    zIndex={i === playIndex % enabledFrames.length ? 2 : 1}
                  />
                ))
              ) : (
                selectedFrame && (
                  <MatchCutFrameLayer frame={selectedFrame} aspect={aspect} zIndex={2} />
                )
              )}

              {/* Ghost Onion Skin */}
              {anchorFrame && selectedFrame && (
                <MatchCutFrameLayer
                  frame={anchorFrame}
                  aspect={aspect}
                  visible={mode === 'align' && showOnionSkin && anchorFrame.id !== selectedFrame.id}
                  opacity={onionOpacity / 100}
                  zIndex={5}
                  className="mix-blend-difference"
                />
              )}

              {/* Center Alignment Target */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-150 ${
                  mode === 'align' && showCrosshair ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-rose-400/75" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-rose-400/75" />
                <div className="h-24 w-24 rounded-full border border-dashed border-rose-400/85 shadow-[0_0_0_1px_rgba(0,0,0,0.25)]" />
              </div>

              {/* Corner Frame Readout */}
              <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                {activeStageFrame?.label} ·{' '}
                {enabledFrames.findIndex((f) => f.id === activeStageFrame?.id) + 1}/
                {enabledFrames.length}
              </div>
            </div>

            {/* Non-shifting Edge Exposure Floating Notice */}
            <AnimatePresence>
              {mode === 'align' && coverage.isExposed && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-3.5 top-3.5 z-30 flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-950/90 px-3 py-1.5 text-[11.5px] font-medium text-amber-100 shadow-sm backdrop-blur-xs"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                  <span>Edge exposed</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSnapInsideBounds();
                    }}
                    className="cursor-pointer rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-semibold text-amber-950 transition hover:bg-amber-200"
                  >
                    Fix Fit
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom-right Keyboard / Pinch Hint */}
            <div className="pointer-events-none absolute bottom-3 right-3 z-20 hidden rounded-full bg-black/55 px-3 py-1 text-[11px] text-white/80 backdrop-blur-xs sm:block">
              {mode === 'align'
                ? 'Drag to pan · Pinch to zoom · Arrows nudge · Space plays'
                : 'Click canvas or Space to return to Align'}
            </div>
          </div>

          {/* Stable Below-Canvas Toolbar */}
          <div className="mt-3 flex min-h-[42px] flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] px-3 py-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <AppleTooltip label="Previous active frame ([)">
                  <button
                    type="button"
                    aria-label="Previous frame"
                    onClick={() => stepActiveFrame(-1)}
                    className="apple-btn-icon h-8 w-8 border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)]"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                  </button>
                </AppleTooltip>
                <AppleTooltip label="Next active frame (])">
                  <button
                    type="button"
                    aria-label="Next frame"
                    onClick={() => stepActiveFrame(1)}
                    className="apple-btn-icon h-8 w-8 border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)]"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </AppleTooltip>
              </div>

              <div className="h-4 w-px bg-[var(--apple-separator)]" />

              <AppleTooltip label="Show center crosshair and ring to pin every mark to the same point">
                <div>
                  <StudioSwitch
                    label="Reticle"
                    checked={showCrosshair}
                    onCheckedChange={setShowCrosshair}
                  />
                </div>
              </AppleTooltip>

              <AppleTooltip label="Overlay a faint Ghost anchor frame over this frame to match size and angle">
                <div>
                  <StudioSwitch
                    label="Onion Skin"
                    checked={showOnionSkin}
                    onCheckedChange={setShowOnionSkin}
                  />
                </div>
              </AppleTooltip>
            </div>

            <div
              className={`flex flex-wrap items-center gap-2.5 transition-opacity duration-150 ${
                showOnionSkin ? 'opacity-100' : 'pointer-events-none opacity-40'
              }`}
            >
              <span className="text-[12px] font-medium text-[var(--apple-label-secondary)]">
                Ghost
              </span>
              <AppleTooltip label="Choose which frame acts as the Onion Skin reference">
                <div>
                  <Select.Root
                    value={anchorFrameId}
                    disabled={!showOnionSkin}
                    onValueChange={(val) => {
                      if (val) setAnchorFrameId(val);
                    }}
                  >
                    <Select.Trigger
                      aria-label="Ghost onion skin anchor frame"
                      className="inline-flex h-8 min-w-[164px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-2.5 text-[12px] font-medium text-[var(--apple-label-primary)] transition hover:border-[var(--apple-separator-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
                    >
                      <Select.Value>
                        {() => {
                          const idx = enabledFrames.findIndex((f) => f.id === anchorFrameId);
                          return `${idx >= 0 ? `#${idx + 1} ` : ''}${anchorFrame?.label ?? ''}`;
                        }}
                      </Select.Value>
                      <Select.Icon className="text-[var(--apple-label-tertiary)]">
                        <ChevronDown className="h-3.5 w-3.5" />
                      </Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner sideOffset={6} className="z-50">
                        <Select.Popup className="max-h-64 min-w-[200px] overflow-y-auto rounded-xl border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] p-1 shadow-[var(--shadow-apple-lg)] backdrop-blur-md">
                          {enabledFrames.map((f, idx) => (
                            <Select.Item
                              key={f.id}
                              value={f.id}
                              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12px] text-[var(--apple-label-primary)] outline-none data-[highlighted]:bg-[var(--apple-control-hover)] data-[selected]:font-semibold"
                            >
                              <Select.ItemText>
                                #{idx + 1} {f.label}
                              </Select.ItemText>
                              <Select.ItemIndicator>
                                <Check className="h-3.5 w-3.5 text-[var(--apple-link)]" />
                              </Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.Popup>
                      </Select.Positioner>
                    </Select.Portal>
                  </Select.Root>
                </div>
              </AppleTooltip>

              <div className="w-20">
                <StudioSlider
                  label="Onion skin opacity"
                  min={10}
                  max={70}
                  step={5}
                  disabled={!showOnionSkin}
                  value={onionOpacity}
                  onChange={setOnionOpacity}
                />
              </div>
              <span className="w-8 text-right font-mono text-[11.5px] tabular-nums text-[var(--apple-label-secondary)]">
                {onionOpacity}%
              </span>
            </div>
          </div>
        </section>

        {/* Right Inspector Panel (Steppers for precision + clear tooltips) */}
        <aside className="flex flex-col justify-between rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5 shadow-[var(--shadow-apple-sm)] xl:col-span-4">
          {selectedFrame && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
                    Selected Frame
                  </span>
                  <h3 className="mt-0.5 text-[16px] font-semibold tracking-[-0.015em] text-[var(--apple-label-primary)]">
                    {selectedFrame.label}
                  </h3>
                  <p className="font-mono text-[11.5px] text-[var(--apple-label-tertiary)]">
                    {selectedFrame.naturalWidth} × {selectedFrame.naturalHeight} px ·{' '}
                    {stageAspect.toFixed(2)}:1
                  </p>
                </div>

                <AppleTooltip label="Restore this frame to its default alignment">
                  <button
                    type="button"
                    onClick={() => {
                      const def = DEFAULT_MATCH_CUT_FRAMES.find(
                        (f) => f.id === selectedFrame.id,
                      );
                      if (def) updateFrame(selectedFrame.id, { ...def });
                      else updateFrame(selectedFrame.id, { x: 0, y: 0, scale: 1.2, rotate: 0 });
                    }}
                    className="apple-btn-outline !min-h-[30px] !px-2.5 !text-[12px]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </AppleTooltip>
              </div>

              {/* Precision Transform Steppers + Coarse Zoom Slider */}
              <div className="space-y-3.5 rounded-xl border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[var(--apple-label-primary)]">
                      Zoom
                    </span>
                    <AppleTooltip label="Step zoom by 0.05× (or pinch on the canvas)">
                      <div>
                        <StudioStepper
                          compact
                          label="Zoom"
                          min={0.5}
                          max={4.5}
                          step={0.05}
                          value={selectedFrame.scale}
                          formatValue={(v) => `${v.toFixed(2)}×`}
                          onChange={(next) => {
                            enterAlign(selectedFrame.id);
                            updateFrame(selectedFrame.id, { scale: next });
                          }}
                        />
                      </div>
                    </AppleTooltip>
                  </div>
                  <StudioSlider
                    label="Zoom slider"
                    min={0.5}
                    max={4.5}
                    step={0.05}
                    value={selectedFrame.scale}
                    onChange={(next) => {
                      enterAlign(selectedFrame.id);
                      updateFrame(selectedFrame.id, { scale: next });
                    }}
                  />
                </div>

                {/* X & Y Steppers side-by-side */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                      Horizontal (X)
                    </span>
                    <AppleTooltip label="Fine-nudge horizontal offset (0.5% steps)">
                      <div>
                        <StudioStepper
                          label="Horizontal offset"
                          min={-80}
                          max={80}
                          step={0.5}
                          value={selectedFrame.x}
                          formatValue={(v) => `${v.toFixed(1)}%`}
                          onChange={(next) => {
                            enterAlign(selectedFrame.id);
                            updateFrame(selectedFrame.id, { x: next });
                          }}
                        />
                      </div>
                    </AppleTooltip>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
                      Vertical (Y)
                    </span>
                    <AppleTooltip label="Fine-nudge vertical offset (0.5% steps)">
                      <div>
                        <StudioStepper
                          label="Vertical offset"
                          min={-80}
                          max={80}
                          step={0.5}
                          value={selectedFrame.y}
                          formatValue={(v) => `${v.toFixed(1)}%`}
                          onChange={(next) => {
                            enterAlign(selectedFrame.id);
                            updateFrame(selectedFrame.id, { y: next });
                          }}
                        />
                      </div>
                    </AppleTooltip>
                  </div>
                </div>

                {/* Rotation Stepper */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[12px] font-medium text-[var(--apple-label-primary)]">
                    Rotation
                  </span>
                  <AppleTooltip label="Rotate frame around center crosshair (1° steps)">
                    <div>
                      <StudioStepper
                        compact
                        label="Rotation"
                        min={-45}
                        max={45}
                        step={1}
                        value={selectedFrame.rotate}
                        formatValue={(v) => `${v}°`}
                        onChange={(next) => {
                          enterAlign(selectedFrame.id);
                          updateFrame(selectedFrame.id, { rotate: next });
                        }}
                      />
                    </div>
                  </AppleTooltip>
                </div>
              </div>

              {/* Quick Actions Grid with Tooltips */}
              <div className="grid grid-cols-2 gap-2">
                <AppleTooltip label="Reset X, Y, and Rotation back to (0, 0, 0°)">
                  <button
                    type="button"
                    onClick={() => {
                      enterAlign(selectedFrame.id);
                      updateFrame(selectedFrame.id, { x: 0, y: 0, rotate: 0 });
                    }}
                    className="apple-btn-outline !min-h-[36px] w-full justify-center !rounded-xl !px-2.5 !text-[12px]"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>Center Image</span>
                  </button>
                </AppleTooltip>

                <AppleTooltip label="Zoom in just enough to cover any exposed matte edge while keeping your logo centered">
                  <button
                    type="button"
                    onClick={() => {
                      enterAlign(selectedFrame.id);
                      handleSnapInsideBounds();
                    }}
                    className="apple-btn-outline !min-h-[36px] w-full justify-center !rounded-xl !px-2.5 !text-[12px]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Snap Cover Fit</span>
                  </button>
                </AppleTooltip>

                <AppleTooltip label="Use this frame as the Onion Skin reference overlay">
                  <button
                    type="button"
                    onClick={() => setAnchorFrameId(selectedFrame.id)}
                    className="apple-btn-outline !min-h-[36px] w-full justify-center !rounded-xl !px-2.5 !text-[12px]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Set as Ghost</span>
                  </button>
                </AppleTooltip>

                <AppleTooltip label="Duplicate this frame to create a second crop or detail cut">
                  <button
                    type="button"
                    onClick={() => handleDuplicateFrame(selectedFrame)}
                    className="apple-btn-outline !min-h-[36px] w-full justify-center !rounded-xl !px-2.5 !text-[12px]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplicate</span>
                  </button>
                </AppleTooltip>
              </div>

              {/* Corner Radius Presets + Edge Matte */}
              <div className="space-y-3 border-t border-[var(--apple-separator-subtle)] pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <AppleTooltip label="Roundness of the crop frame corners">
                    <span className="text-[12px] font-medium text-[var(--apple-label-primary)]">
                      Corner Radius
                    </span>
                  </AppleTooltip>
                  <div className="inline-flex items-center rounded-lg bg-[var(--apple-control-tonal)] p-0.5 text-[11px]">
                    {[0, 4, 8, 12, 16, 24].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRadiusPx(r)}
                        className={`cursor-pointer rounded-md px-2 py-1 font-mono transition ${
                          radiusPx === r
                            ? 'bg-[var(--apple-control-thumb)] font-semibold text-[var(--apple-label-primary)] shadow-xs'
                            : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[12px]">
                  <AppleTooltip label="Background fill shown only if zoomed below cover">
                    <span className="font-medium text-[var(--apple-label-primary)]">
                      Edge Matte Color
                    </span>
                  </AppleTooltip>
                  <div className="flex items-center gap-1.5">
                    {['#0F3D2E', '#F6F2E8', '#FAFAF7', '#161615'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Set matte ${hex}`}
                        onClick={() => updateFrame(selectedFrame.id, { bgTone: hex })}
                        className={`h-5 w-5 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                          selectedFrame.bgTone.toLowerCase() === hex.toLowerCase()
                            ? 'ring-2 ring-[var(--apple-label-primary)] ring-offset-2 ring-offset-[var(--apple-surface-elevated)]'
                            : 'border-[var(--apple-separator-strong)]'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sequence Summary & Global Reset */}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--apple-separator-subtle)] pt-3">
            <span className="text-[11.5px] font-medium tabular-nums text-[var(--apple-label-tertiary)]">
              {enabledFrames.length} active · {excludedFrames.length} excluded
            </span>
            <button
              type="button"
              onClick={() => {
                setFrames(DEFAULT_MATCH_CUT_FRAMES.map((f) => ({ ...f })));
                setIntervalMs(300);
                setAspect('4:5');
                setRadiusPx(8);
                setSelectedId(DEFAULT_MATCH_CUT_FRAMES[0].id);
                setAnchorFrameId(DEFAULT_MATCH_CUT_FRAMES[0].id);
              }}
              className="cursor-pointer text-[11.5px] font-medium text-[var(--apple-link)] hover:underline"
            >
              Reset all defaults
            </button>
          </div>
        </aside>
      </div>

      {/* Scalable Drag-and-Drop Active Sequence Grid + Separate Compact Excluded Tray */}
      <section className="rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-4 shadow-[var(--shadow-apple-sm)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--apple-label-primary)]">
              Active GIF Sequence ({enabledFrames.length})
            </h3>
            <span className="text-[12px] text-[var(--apple-label-tertiary)]">
              Drag cards to reorder · click to align · hide icon moves to Excluded tray
            </span>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleUploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <AppleTooltip label="Upload custom mockups (PNG, JPG, WebP) from your Mac">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="apple-btn-outline !min-h-[32px] !px-3 !text-[12px]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Image</span>
              </button>
            </AppleTooltip>
          </div>
        </div>

        {/* Wrapping Grid scales effortlessly to 20–50+ frames */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
          {enabledFrames.map((frame, idx) => (
            <SequenceGridCard
              key={frame.id}
              frame={frame}
              enabledIndex={idx}
              aspect={aspect}
              stageAspect={stageAspect}
              isSelected={frame.id === selectedFrame?.id}
              isPlayingThis={mode === 'preview' && previewFrame?.id === frame.id}
              isDropTarget={dropTargetId === frame.id}
              onSelect={enterAlign}
              onExclude={handleExcludeFrame}
              onDelete={handleDeleteCustom}
              onDragStart={handleCardDragStart}
              onDragOver={handleCardDragOver}
              onDrop={handleCardDrop}
              onDragEnd={handleCardDragEnd}
            />
          ))}
        </div>

        {/* Separate Excluded / Unused Tray (compact, zero clutter in active sequence) */}
        {excludedFrames.length > 0 && (
          <div className="mt-4 border-t border-[var(--apple-separator-subtle)] pt-3">
            <p className="mb-2 text-[11.5px] font-medium text-[var(--apple-label-tertiary)]">
              Excluded from GIF ({excludedFrames.length}) — click to restore into sequence
            </p>
            <div className="flex flex-wrap gap-2">
              {excludedFrames.map((frame) => {
                const isCustom =
                  frame.id.startsWith('custom-') || frame.id.includes('-copy-');
                return (
                  <div
                    key={frame.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] py-1 pl-1.5 pr-2 text-[12px]"
                  >
                    <img
                      src={frame.src}
                      alt=""
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <span className="max-w-[140px] truncate text-[var(--apple-label-secondary)]">
                      {frame.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRestoreFrame(frame.id)}
                      className="cursor-pointer rounded-full bg-[var(--apple-surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--apple-label-primary)] shadow-2xs hover:bg-[var(--apple-control-hover)]"
                    >
                      Restore
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        aria-label={`Delete ${frame.label}`}
                        onClick={() => handleDeleteCustom(frame.id)}
                        className="cursor-pointer rounded-full p-0.5 text-[var(--apple-error)] hover:bg-[var(--apple-error-ring)]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
