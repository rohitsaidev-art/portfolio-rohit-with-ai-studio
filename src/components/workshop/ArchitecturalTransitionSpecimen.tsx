import { useState } from 'react';
import {
  ArrowUpRight,
  Maximize2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { SITE_CONFIG } from '../../data/site';
import {
  ARCHITECTURAL_TOTAL_DURATION_MS,
  ARCHITECTURAL_TRANSITION_PHASES,
} from '../../utils/architecturalTransition';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { ArchitecturalPageTransition } from '../ArchitecturalPageTransition';

type StageRouteId = 'home' | 'work' | 'stallsync';

const STAGE_ROUTES: readonly {
  id: StageRouteId;
  label: string;
  path: string;
  eyebrow: string;
  headline: string;
  summary: string;
  ctaLabel: string;
  nextRoute: StageRouteId;
}[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    eyebrow: SITE_CONFIG.roleTitle,
    headline: 'Calm, thoughtful digital products and design systems.',
    summary:
      'Independent product design studio partnering with technical teams from zero-to-one architecture through shipped execution.',
    ctaLabel: 'Explore Selected Work',
    nextRoute: 'work',
  },
  {
    id: 'work',
    label: 'Work',
    path: '/work',
    eyebrow: 'Selected Archive · 2024 to 2026',
    headline: 'Six shipped product and spatial workbench case studies.',
    summary:
      'Highlighting StallSync real-time floor allocation, Precognition AI governance, and multi-surface design infrastructure.',
    ctaLabel: 'Open StallSync Study',
    nextRoute: 'stallsync',
  },
  {
    id: 'stallsync',
    label: 'StallSync',
    path: '/work/stallsync',
    eyebrow: `${PROJECTS[0].category} · ${PROJECTS[0].year}`,
    headline: PROJECTS[0].title,
    summary: PROJECTS[0].shortDescription,
    ctaLabel: 'Return to Home',
    nextRoute: 'home',
  },
] as const;

export function ArchitecturalTransitionSpecimen() {
  const [stageRoute, setStageRoute] = useState<StageRouteId>('home');
  const [stageActive, setStageActive] = useState(false);
  const [stageRunKey, setStageRunKey] = useState(1);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [portalActive, setPortalActive] = useState(false);
  const [portalRunKey, setPortalRunKey] = useState(1);

  const pendingTargetRef = useState<{ current: StageRouteId }>({
    current: 'work',
  })[0];

  const currentPage =
    STAGE_ROUTES.find((r) => r.id === stageRoute) ?? STAGE_ROUTES[0];

  const triggerStageTransition = (targetRoute: StageRouteId) => {
    playTick();
    setScrubProgress(null);
    pendingTargetRef.current = targetRoute;
    setStageRunKey((k) => k + 1);
    setStageActive(true);
  };

  const triggerReplay = () => {
    const next = currentPage.nextRoute;
    triggerStageTransition(next);
  };

  const triggerPortalPreview = () => {
    playTick();
    setScrubProgress(null);
    setStageActive(false);
    setPortalRunKey((k) => k + 1);
    setPortalActive(true);
  };

  const handleSelectPhase = (step: number, midpointMs: number) => {
    playTick();
    setStageActive(true);
    setActiveStep(step);
    setScrubProgress(
      Number((midpointMs / ARCHITECTURAL_TOTAL_DURATION_MS).toFixed(4)),
    );
  };

  const handleScrubChange = (ratio: number) => {
    setStageActive(true);
    setScrubProgress(ratio);
  };

  const exitScrub = () => {
    playTick();
    setScrubProgress(null);
    setStageActive(false);
    setActiveStep(null);
  };

  const isInspecting = scrubProgress !== null;
  const elapsedDisplayMs = isInspecting
    ? Math.round(scrubProgress * ARCHITECTURAL_TOTAL_DURATION_MS)
    : null;

  return (
    <div className="space-y-4">
      {/* Control Bar: Route Triggers, Speed & Full-Screen Portal Demo */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Simulated destination route"
          className="apple-segmented !p-0.5"
        >
          {STAGE_ROUTES.map((routeItem) => {
            const isCurrent = routeItem.id === stageRoute && !stageActive;
            return (
              <button
                key={routeItem.id}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => triggerStageTransition(routeItem.id)}
                className={`apple-segmented-item !min-h-[30px] px-3 py-0.5 text-[12px] ${
                  isCurrent
                    ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                {routeItem.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Transition playback speed"
            className="apple-segmented !p-0.5"
          >
            {(
              [
                { id: 1, label: '1x Live' },
                { id: 0.5, label: '0.5x Inspect' },
              ] as const
            ).map((opt) => {
              const selected = speed === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    playTick();
                    setSpeed(opt.id);
                  }}
                  className={`apple-segmented-item !min-h-[30px] px-2.5 py-0.5 text-[12px] ${
                    selected
                      ? 'apple-pill-shadow bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={triggerReplay}
            className="apple-btn-tonal !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
          >
            {stageActive && !isInspecting ? (
              <>
                <RotateCcw size={12.5} strokeWidth={2} aria-hidden="true" />
                <span>Restart</span>
              </>
            ) : (
              <>
                <Play size={12.5} strokeWidth={2} aria-hidden="true" />
                <span>Play Transition</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={triggerPortalPreview}
            className="apple-btn-primary !min-h-[32px] !px-3.5 !py-1 !text-[12px]"
          >
            <Maximize2 size={12} strokeWidth={2} aria-hidden="true" />
            <span>Full-Screen Demo</span>
          </button>
        </div>
      </div>

      {/* Live Embedded Page Stage */}
      <div className="relative overflow-hidden rounded-[22px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] shadow-[var(--shadow-apple-card)]">
        {/* Realistic Miniature Portfolio Page Surface */}
        <div className="flex min-h-[320px] flex-col justify-between p-6 sm:min-h-[360px] sm:p-8">
          {/* Simulated Navbar matching src/components/Navbar.tsx */}
          <div className="flex items-center justify-between border-b border-[var(--apple-separator-subtle)] pb-4">
            <span className="font-display text-[17px] font-semibold tracking-[-0.028em] text-[var(--apple-label-primary)]">
              {SITE_CONFIG.name}
            </span>
            <div className="flex items-center gap-4 text-[12px]">
              {STAGE_ROUTES.map((item) => {
                const active = item.id === stageRoute;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => triggerStageTransition(item.id)}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? 'font-semibold text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simulated Page Body */}
          <div className="my-auto py-8">
            <p className="type-caption text-[var(--apple-link)]">
              {currentPage.eyebrow}
            </p>
            <h4 className="font-display mt-2 max-w-[24ch] text-[clamp(1.375rem,2.6vw,1.95rem)] font-semibold leading-[1.14] tracking-[-0.028em] text-[var(--apple-label-primary)]">
              {currentPage.headline}
            </h4>
            <p className="type-callout mt-3 max-w-[54ch] text-[var(--apple-label-secondary)]">
              {currentPage.summary}
            </p>
          </div>

          {/* Simulated Bottom Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
            <span className="font-mono text-[11.5px] text-[var(--apple-label-tertiary)]">
              route: {currentPage.path}
            </span>
            <button
              type="button"
              onClick={() => triggerStageTransition(currentPage.nextRoute)}
              className="apple-link inline-flex items-center gap-1 text-[13px] font-medium text-[var(--apple-link)] hover:underline"
            >
              <span>{currentPage.ctaLabel}</span>
              <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Real ArchitecturalPageTransition mounted in contained stage mode */}
        <ArchitecturalPageTransition
          active={stageActive}
          runKey={stageRunKey}
          mode="contained"
          speed={speed}
          scrubProgress={scrubProgress}
          onPhaseChange={setActiveStep}
          onSwapRoute={() => {
            setStageRoute(pendingTargetRef.current);
          }}
          onComplete={() => {
            setStageActive(false);
            setActiveStep(null);
            playSuccessChime();
          }}
        />
      </div>

      {/* 8-Step Sequence Scrubber & Phase Inspector */}
      <div className="rounded-[18px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-[12px] font-semibold text-[var(--apple-label-primary)]">
              8-Step Sequence Inspector
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[var(--apple-label-tertiary)]">
              {elapsedDisplayMs !== null
                ? `${elapsedDisplayMs}ms / ${ARCHITECTURAL_TOTAL_DURATION_MS}ms`
                : stageActive
                  ? `Step 0${activeStep ?? 1} active`
                  : 'Idle'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isInspecting && (
              <button
                type="button"
                onClick={exitScrub}
                className="apple-link text-[11.5px] font-medium text-[var(--apple-link)] hover:underline"
              >
                Exit Scrub
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <label htmlFor="arch-timeline-scrub" className="sr-only">
            Scrub architectural transition timeline
          </label>
          <input
            id="arch-timeline-scrub"
            type="range"
            min={0}
            max={1000}
            value={Math.round((scrubProgress ?? 0) * 1000)}
            onChange={(e) => handleScrubChange(Number(e.target.value) / 1000)}
            className="apple-range w-full cursor-pointer accent-[var(--apple-blue)]"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {ARCHITECTURAL_TRANSITION_PHASES.map((phase, index) => {
            const isCurrent = activeStep === phase.step && stageActive;
            const nextPhase = ARCHITECTURAL_TRANSITION_PHASES[index + 1];
            const windowEnd = nextPhase
              ? Math.min(phase.endMs, nextPhase.startMs - 8)
              : phase.endMs;
            const inspectMs =
              windowEnd > phase.startMs
                ? Math.round((phase.startMs + windowEnd) / 2)
                : phase.startMs;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => handleSelectPhase(phase.step, inspectMs)}
                className={`flex cursor-pointer items-center gap-2 rounded-[10px] border px-2.5 py-2 text-left transition-colors ${
                  isCurrent
                    ? 'border-[var(--apple-blue)]/45 bg-[var(--apple-blue)]/8 text-[var(--apple-label-primary)]'
                    : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]/70 text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span
                  className={`font-mono text-[10.5px] font-semibold tabular-nums ${
                    isCurrent
                      ? 'text-[var(--apple-link)]'
                      : 'text-[var(--apple-label-tertiary)]'
                  }`}
                >
                  0{phase.step}
                </span>
                <span className="truncate text-[11.5px] font-medium">
                  {phase.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Full-Viewport Portal Demo */}
      <ArchitecturalPageTransition
        active={portalActive}
        runKey={portalRunKey}
        mode="portal"
        speed={speed}
        onComplete={() => {
          setPortalActive(false);
          playSuccessChime();
        }}
      />
    </div>
  );
}
