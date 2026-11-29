import type { Transition } from 'motion/react';

/**
 * Standardized Mindful Editorial Motion System:
 * Smooth, deliberate deceleration with zero bouncy springs — components remain
 * clearly legible as they glide, appear, and settle into place.
 */
export const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_EXIT: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const TRANSITION_MINDFUL: Transition = {
  duration: 0.34,
  ease: EASE_APPLE,
};

export const TRANSITION_LAYOUT: Transition = {
  duration: 0.48,
  ease: EASE_APPLE,
};

export const TRANSITION_REVEAL: Transition = {
  duration: 0.44,
  ease: EASE_APPLE,
};

export const SPRING_SEGMENT: Transition = {
  duration: 0.34,
  ease: EASE_APPLE,
};

export const SPRING_TACTILE: Transition = {
  duration: 0.3,
  ease: EASE_APPLE,
};

export const SPRING_GENTLE: Transition = {
  duration: 0.42,
  ease: EASE_APPLE,
};

export const TRANSITION_SMOOTH: Transition = {
  duration: 0.46,
  ease: EASE_APPLE,
};

export const VIEWPORT_REVEAL = {
  once: true,
  margin: '-48px 0px -48px 0px',
  amount: 'some' as const,
};
