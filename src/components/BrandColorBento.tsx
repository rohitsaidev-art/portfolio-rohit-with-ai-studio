import React, { useState } from 'react';
import { playTick } from '../utils/soundEngine';

interface ColorSwatch {
  name: string;
  hex: string;
  rgb: string;
  textColor: string;
  colClass: string;
  heightClass: string;
}

const STALLSYNC_TOP_SWATCHES: ColorSwatch[] = [
  {
    name: 'Forest Green',
    hex: '#0F3D2E',
    rgb: '15, 61, 46',
    textColor: '#FAFAF7',
    colClass: 'sm:col-span-6',
    heightClass: 'h-[220px] sm:h-[296px]',
  },
  {
    name: 'Leaf Green',
    hex: '#2E7D56',
    rgb: '46, 125, 86',
    textColor: '#FAFAF7',
    colClass: 'sm:col-span-3',
    heightClass: 'h-[190px] sm:h-[296px]',
  },
  {
    name: 'Fresh Sage',
    hex: '#9DBF9A',
    rgb: '157, 191, 154',
    textColor: '#FAFAF7',
    colClass: 'sm:col-span-3',
    heightClass: 'h-[180px] sm:h-[296px]',
  },
];

const STALLSYNC_BOTTOM_SWATCHES: ColorSwatch[] = [
  {
    name: 'Cream',
    hex: '#F6F2E8',
    rgb: '246, 242, 232',
    textColor: '#0F3D2E',
    colClass: 'sm:col-span-4',
    heightClass: 'h-[160px] sm:h-[208px]',
  },
  {
    name: 'Off White',
    hex: '#FAFAF7',
    rgb: '250, 250, 247',
    textColor: '#0F3D2E',
    colClass: 'sm:col-span-8',
    heightClass: 'h-[160px] sm:h-[208px]',
  },
];

interface BrandColorBentoProps {
  borderRadius?: number;
}

export const BrandColorBento: React.FC<BrandColorBentoProps> = ({
  borderRadius = 8,
}) => {
  const [gap, setGap] = useState<4 | 8 | 12 | 16 | 20>(8);
  const [radius, setRadius] = useState<4 | 6 | 8 | 10 | 12 | 16>(
    ([4, 6, 8, 10, 12, 16] as const).includes(borderRadius as 4 | 6 | 8 | 10 | 12 | 16)
      ? (borderRadius as 4 | 6 | 8 | 10 | 12 | 16)
      : 6,
  );

  const renderCard = (swatch: ColorSwatch) => (
    <div
      key={swatch.name}
      style={{
        backgroundColor: swatch.hex,
        color: swatch.textColor,
        borderRadius: `${radius}px`,
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
      className={`flex w-full flex-col justify-between p-5 text-left ${swatch.colClass} ${swatch.heightClass}`}
    >
      <span className="text-[15px] font-semibold leading-snug tracking-[-0.02em]">
        {swatch.name}
      </span>

      <div className="space-y-0.5 tabular-nums">
        <p className="text-[13px] font-medium tracking-[0.005em]">
          {swatch.hex}
        </p>
        <p className="text-[11.5px] font-normal opacity-80">
          RGB {swatch.rgb}
        </p>
      </div>
    </div>
  );

  return (
    <section aria-label="StallSync color system bento">
      <p className="type-caption mb-3.5 text-[var(--apple-label-tertiary)]">
        Color System · 5 swatches
      </p>
      <div style={{ gap: `${gap}px` }} className="flex flex-col">
        <div style={{ gap: `${gap}px` }} className="grid grid-cols-1 sm:grid-cols-12">
          {STALLSYNC_TOP_SWATCHES.map(renderCard)}
        </div>
        <div style={{ gap: `${gap}px` }} className="grid grid-cols-1 sm:grid-cols-12">
          {STALLSYNC_BOTTOM_SWATCHES.map(renderCard)}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2 print:hidden">
        <div
          role="group"
          aria-label="Color bento spacing"
          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 p-0.5"
        >
          <span className="pl-2 pr-1 text-[10.5px] font-medium text-[var(--apple-label-tertiary)]">
            Gap
          </span>
          {([4, 8, 12, 16, 20] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                playTick();
                setGap(g);
              }}
              aria-pressed={gap === g}
              className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                gap === g
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {g}px
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="Color bento corner radius"
          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 p-0.5"
        >
          <span className="pl-2 pr-1 text-[10.5px] font-medium text-[var(--apple-label-tertiary)]">
            Radius
          </span>
          {([4, 6, 8, 10, 12, 16] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                playTick();
                setRadius(r);
              }}
              aria-pressed={radius === r}
              className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                radius === r
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {r}px
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
