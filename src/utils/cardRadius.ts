import { useEffect, useState } from 'react';

const STORAGE_KEY = 'portfolio_card_radius_px';
const EVENT_NAME = 'portfolio:card-radius-change';
const DEFAULT_RADIUS = 12;

export function getCardRadius(): number {
  if (typeof window === 'undefined') return DEFAULT_RADIUS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 4 && parsed <= 32) return parsed;
    }
  } catch {
    // Ignore storage restriction
  }
  return DEFAULT_RADIUS;
}

export function setCardRadius(px: number): void {
  const clamped = Math.max(4, Math.min(32, Math.round(px)));
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--portfolio-card-radius', `${clamped}px`);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage restriction
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: clamped }));
  }
}

export function useCardRadius(): [number, (px: number) => void] {
  const [radius, setRadiusState] = useState<number>(getCardRadius);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--portfolio-card-radius', `${radius}px`);
    }
    const onChange = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (typeof custom.detail === 'number') setRadiusState(custom.detail);
    };
    window.addEventListener(EVENT_NAME, onChange);
    return () => window.removeEventListener(EVENT_NAME, onChange);
  }, [radius]);

  return [
    radius,
    (next: number) => {
      setRadiusState(next);
      setCardRadius(next);
    },
  ];
}
