import type { FlexCarouselFocusRect } from '../components/FlexCarousel';

export type CaseStudyTransitionPhase = 'flying' | 'handoff';

export interface CaseStudyTransitionRequest {
  id: number;
  slug: string;
  /** Styled card texture snapshot (with homepage typography/overlay) for seamless start frame */
  imageSrc: string;
  /** Clean un-overlaid project cover artwork matching CaseStudyPage's hero image */
  coverImageSrc: string;
  title: string;
  rect: FlexCarouselFocusRect;
  borderRadius: number;
  /** Baked texture parallax bleed scale (1.08 for trimmed v2 deck cards, 1.0 for untrimmed) */
  coverBleedScale?: number;
  phase: CaseStudyTransitionPhase;
  onNavigateNow: () => void;
}

type TransitionListener = (request: CaseStudyTransitionRequest | null) => void;

let currentRequest: CaseStudyTransitionRequest | null = null;
let nextRequestId = 1;
const listeners = new Set<TransitionListener>();

function emit() {
  listeners.forEach((listener) => listener(currentRequest));
}

export function startCaseStudyTransition(
  payload: Omit<CaseStudyTransitionRequest, 'id' | 'phase'>,
): number {
  const id = nextRequestId++;
  currentRequest = { ...payload, id, phase: 'flying' };
  emit();
  return id;
}

export function setCaseStudyTransitionPhase(
  id: number,
  phase: CaseStudyTransitionPhase,
): void {
  if (!currentRequest || currentRequest.id !== id || currentRequest.phase === phase) {
    return;
  }
  currentRequest = { ...currentRequest, phase };
  emit();
}

export function clearCaseStudyTransition(id?: number): void {
  if (id !== undefined && currentRequest && currentRequest.id !== id) {
    return;
  }
  if (!currentRequest) return;
  currentRequest = null;
  emit();
}

export function getActiveCaseStudyTransition(): CaseStudyTransitionRequest | null {
  return currentRequest;
}

export function subscribeCaseStudyTransition(
  listener: TransitionListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
