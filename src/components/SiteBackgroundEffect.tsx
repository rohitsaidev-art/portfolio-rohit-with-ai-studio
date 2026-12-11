import {
  setHeroEffect,
  useHeroEffect,
  type HeroBackgroundEffect,
} from '../utils/heroEffectStore';
import { playTick } from '../utils/soundEngine';
import { useResolvedTheme } from '../utils/useAppearance';
import GradientASCII from './GradientASCII';
import SoftAurora from './SoftAurora';

const EFFECT_OPTIONS: { id: HeroBackgroundEffect; label: string }[] = [
  { id: 'gradient-ascii', label: 'ASCII' },
  { id: 'soft-aurora', label: 'Aurora' },
  { id: 'none', label: 'None' },
];

/**
 * Site-wide 600px top atmospheric shader canvas rendered behind page headers.
 * Switches smoothly between GradientASCII, SoftAurora, and None.
 */
export function SiteBackgroundEffect() {
  const effect = useHeroEffect();
  const resolvedTheme = useResolvedTheme();
  const isLight = resolvedTheme !== 'dark';

  if (effect === 'none') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[600px] overflow-hidden print:hidden"
    >
      {effect === 'gradient-ascii' ? (
        <div className="h-full w-full opacity-75 dark:opacity-50">
          <GradientASCII
            colors={['#4f8ff7', '#e8f0ff', '#b4d0ff', '#7cb4fb']}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={8}
            density={0.65}
            glow={isLight ? 0.1 : 0.05}
            depthOfField={0.03}
            flicker={0.015}
            softness={0.05}
            scale={1.15}
            flow={2}
            speed={3}
            gradientOpacity={isLight ? 0.07 : 0.045}
            grain={0.01}
            variation={1}
            scrambleRadius={0.02}
            dpr={1.25}
            lightMode={isLight}
          />
        </div>
      ) : (
        <SoftAurora
          speed={0.45}
          scale={1}
          brightness={0.55}
          color1="#f7f7f7"
          color2="#e100ff"
          bandHeight={0.88}
          bandSpread={0.35}
          enableMouseInteraction={false}
          mouseInfluence={0}
          colorSpeed={0}
          noiseFrequency={2}
          noiseAmplitude={2.1}
          octaveDecay={0}
          layerOffset={1}
          clickPulse={false}
          lightMode={isLight}
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-[var(--apple-bg)]" />
    </div>
  );
}

/**
 * Subtle frosted-glass 3-way pill switcher (ASCII / Aurora / None)
 * anchored in the bottom-left corner across all pages.
 */
export function HeroEffectSwitcher() {
  const effect = useHeroEffect();

  return (
    <div
      role="group"
      aria-label="Background effect"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/85 p-1 shadow-[0_2px_12px_rgba(0,0,0,0.06)] backdrop-blur-md transition-[opacity,border-color,box-shadow] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.09)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.28)] print:hidden"
    >
      <span className="select-none pl-2 pr-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
        BG
      </span>
      {EFFECT_OPTIONS.map((opt) => {
        const active = effect === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              if (!active) {
                playTick();
                setHeroEffect(opt.id);
              }
            }}
            aria-pressed={active}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] tracking-[-0.005em] transition-[background-color,color] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active
                ? 'bg-[var(--apple-label-primary)]/10 font-medium text-[var(--apple-label-primary)]'
                : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-label-primary)]/5 hover:text-[var(--apple-label-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
