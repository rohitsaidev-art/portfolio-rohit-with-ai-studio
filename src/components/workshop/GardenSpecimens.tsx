import { useState } from 'react';
import { ArrowUpRight, RotateCcw, Sprout } from 'lucide-react';
import {
  FLOWER_COLOR_PRESETS,
  FLOWER_TEMPLATES,
  type FlowerConfig,
} from '../../utils/flowerGardenStore';
import {
  V2_COLOR_PRESETS,
  V2_TEMPLATES,
  type V2FlowerConfig,
} from '../../utils/gardenV2Store';
import { playTick } from '../../utils/soundEngine';
import { FlowerSvg } from '../garden/FlowerSvg';
import { FlowerCreationModal } from '../garden/FlowerCreationModal';
import { FlowerSvgV2 } from '../garden-v2/FlowerSvgV2';
import { FlowerModalV2 } from '../garden-v2/FlowerModalV2';

export function GardenV1Specimen({
  onPreviewNavigate,
}: {
  onPreviewNavigate?: (path: string) => void;
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const sampleConfig: FlowerConfig = {
    template: FLOWER_TEMPLATES[0].id,
    petalCount: 6,
    petalShape: 'rounded',
    colorMode: 'gradient',
    primaryColor: FLOWER_COLOR_PRESETS[0].primary,
    secondaryColor: FLOWER_COLOR_PRESETS[0].secondary,
    centerColor: FLOWER_COLOR_PRESETS[0].center,
    stemLevel: 3,
    leafCount: 2,
    centerStyle: 'classic',
    headSize: 'medium',
    leafShape: 'oval',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-[var(--apple-label-secondary)]">
          Variation 01 · Contained section on <code className="font-mono text-[11.5px]">/play</code> with sage CTA and recent-blooms strip.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTick();
              setReplayKey((k) => k + 1);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)]"
          >
            <RotateCcw size={12.5} strokeWidth={1.8} />
            <span>Replay growth</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playTick();
              setModalOpen(true);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#4F6D4F] px-3.5 text-[12px] font-medium text-white dark:bg-[#B8D6AE] dark:text-[#172118]"
          >
            <Sprout size={13} strokeWidth={1.85} />
            <span>Open V1 modal</span>
          </button>
          {onPreviewNavigate && (
            <button
              type="button"
              onClick={() => onPreviewNavigate('/play')}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--apple-separator)] px-3 text-[12px] font-medium text-[var(--apple-label-primary)] hover:bg-[var(--apple-control-hover)]"
            >
              <span>View /play</span>
              <ArrowUpRight size={12.5} strokeWidth={1.85} />
            </button>
          )}
        </div>
      </div>

      <div className="flex min-h-[210px] items-end justify-around gap-4 rounded-[20px] border border-[var(--apple-separator-subtle)] bg-[linear-gradient(180deg,var(--apple-bg)_0%,color-mix(in_srgb,var(--apple-bg-secondary)_78%,#b9d0b2_22%)_100%)] px-6 pt-6 pb-4">
        {FLOWER_TEMPLATES.map((tpl, idx) => (
          <div key={`${tpl.id}-${replayKey}`} className="flex flex-col items-center gap-2">
            <FlowerSvg
              config={{
                ...sampleConfig,
                template: tpl.id,
                petalCount: tpl.defaultPetals,
                petalShape: tpl.defaultShape,
                primaryColor: FLOWER_COLOR_PRESETS[idx % FLOWER_COLOR_PRESETS.length].primary,
                secondaryColor: FLOWER_COLOR_PRESETS[idx % FLOWER_COLOR_PRESETS.length].secondary,
                stemLevel: 2 + (idx % 3),
              }}
              size={64}
              showStem
              animateGrowth={replayKey > 0}
            />
            <span className="text-[11px] font-medium text-[var(--apple-label-secondary)]">
              {tpl.name}
            </span>
          </div>
        ))}
      </div>

      <FlowerCreationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPlant={() => setModalOpen(false)}
      />
    </div>
  );
}

export function GardenV2Specimen({
  onPreviewNavigate,
}: {
  onPreviewNavigate?: (path: string) => void;
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const sampleConfig: V2FlowerConfig = {
    template: V2_TEMPLATES[0].id,
    petalCount: 6,
    petalShape: 'rounded',
    colorMode: 'gradient',
    primaryColor: V2_COLOR_PRESETS[2].primary,
    secondaryColor: V2_COLOR_PRESETS[2].secondary,
    centerColor: V2_COLOR_PRESETS[2].center,
    stemLevel: 4,
    leafCount: 2,
    centerStyle: 'classic',
    headSize: 'medium',
    leafShape: 'oval',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-[var(--apple-label-secondary)]">
          Variation 02 · Open-page full-width meadow at <code className="font-mono text-[11.5px]">/play/garden-v2</code> using editorial ink CTAs.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTick();
              setReplayKey((k) => k + 1);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:text-[var(--apple-label-primary)]"
          >
            <RotateCcw size={12.5} strokeWidth={1.8} />
            <span>Replay growth</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playTick();
              setModalOpen(true);
            }}
            className="apple-btn-primary !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
          >
            <Sprout size={13} strokeWidth={1.85} />
            <span>Open V2 modal</span>
          </button>
          {onPreviewNavigate && (
            <button
              type="button"
              onClick={() => onPreviewNavigate('/play/garden-v2')}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--apple-separator)] px-3 text-[12px] font-medium text-[var(--apple-label-primary)] hover:bg-[var(--apple-control-hover)]"
            >
              <span>View /play/garden-v2</span>
              <ArrowUpRight size={12.5} strokeWidth={1.85} />
            </button>
          )}
        </div>
      </div>

      <div className="relative flex min-h-[210px] items-end justify-around gap-4 overflow-hidden rounded-[20px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] px-6 pt-6 pb-4">
        <svg
          viewBox="0 0 800 90"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full"
        >
          <path
            d="M0 44 Q 260 18 520 38 T 800 30 L 800 90 L 0 90 Z"
            className="fill-[#C5D8BE]/45 dark:fill-[#2D4230]/45"
          />
          <path
            d="M0 64 Q 320 48 640 62 T 800 54 L 800 90 L 0 90 Z"
            className="fill-[#98BA8F]/50 dark:fill-[#1D2F20]/70"
          />
        </svg>

        {V2_TEMPLATES.map((tpl, idx) => (
          <div
            key={`${tpl.id}-${replayKey}`}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <FlowerSvgV2
              config={{
                ...sampleConfig,
                template: tpl.id,
                petalCount: tpl.defaultPetals,
                petalShape: tpl.defaultShape,
                centerStyle: tpl.defaultCenterStyle,
                primaryColor: V2_COLOR_PRESETS[idx % V2_COLOR_PRESETS.length].primary,
                secondaryColor: V2_COLOR_PRESETS[idx % V2_COLOR_PRESETS.length].secondary,
                stemLevel: 2 + (idx % 3),
              }}
              size={64}
              showStem
              animateGrowth={replayKey > 0}
            />
            <span className="text-[11px] font-medium text-[var(--apple-label-secondary)]">
              {tpl.name}
            </span>
          </div>
        ))}
      </div>

      <FlowerModalV2
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPlant={() => setModalOpen(false)}
      />
    </div>
  );
}
