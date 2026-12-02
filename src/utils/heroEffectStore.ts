import { useEffect, useState } from 'react';

export type HeroBackgroundEffect = 'gradient-ascii' | 'soft-aurora' | 'none';

const STORAGE_KEY = 'portfolio_hero_bg_effect';
const DEFAULT_EFFECT: HeroBackgroundEffect = 'gradient-ascii';

let currentEffect: HeroBackgroundEffect = (() => {
  if (typeof window === 'undefined') return DEFAULT_EFFECT;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'gradient-ascii' || saved === 'soft-aurora' || saved === 'none') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_EFFECT;
})();

const listeners = new Set<() => void>();

export function getHeroEffect(): HeroBackgroundEffect {
  return currentEffect;
}

export function setHeroEffect(next: HeroBackgroundEffect): void {
  if (currentEffect === next) return;
  currentEffect = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function subscribeHeroEffect(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useHeroEffect(): HeroBackgroundEffect {
  const [effect, setEffect] = useState<HeroBackgroundEffect>(getHeroEffect);
  useEffect(() => subscribeHeroEffect(() => setEffect(getHeroEffect())), []);
  return effect;
}
