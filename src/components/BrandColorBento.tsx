import React from 'react';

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
  const swatchRadius = Math.max(0, borderRadius - 2);

  const renderCard = (swatch: ColorSwatch) => (
    <div
      key={swatch.name}
      style={{
        backgroundColor: swatch.hex,
        color: swatch.textColor,
        borderRadius: `${swatchRadius}px`,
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
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-12">
          {STALLSYNC_TOP_SWATCHES.map(renderCard)}
        </div>
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-12">
          {STALLSYNC_BOTTOM_SWATCHES.map(renderCard)}
        </div>
      </div>
    </section>
  );
};
