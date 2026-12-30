import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ABOUT_CONTENT,
  CAPABILITIES,
  COLLABORATION_CONTEXTS,
  SITE_CONFIG,
} from '../data/site';
import {
  DEFAULT_BOOK_CUSTOMIZATION,
  type BookCoverTexture,
  type BookCustomizationConfig,
  type BookPage1ArtworkMode,
} from '../book/placeholderAssets';
import { LocalTimeClock } from '../components/LocalTimeClock';
import { AboutJournalBook } from '../components/AboutJournalBook';
import { DesignerPortrait } from '../components/DesignerPortrait';
import { LifeMomentsMarquee } from '../components/LifeMomentsMarquee';
import { AnimatedMapPinIcon } from '../components/icons/AnimatedLucide';
import { WarpTextHeading } from '../components/WarpText';
import { ArrowLeft, ArrowRight, Check, Download, SlidersHorizontal } from 'lucide-react';
import { EASE_APPLE } from '../utils/motion';
import { playSuccessChime, playTick } from '../utils/soundEngine';

const LEATHER_STUDIO_TEXTURES: readonly { id: BookCoverTexture; label: string }[] = [
  { id: 'leatherette', label: 'PU Leather' },
  { id: 'pebble-leather', label: 'Pebble Grain' },
  { id: 'pull-up', label: 'Real Leather' },
  { id: 'saffiano', label: 'Saffiano' },
  { id: 'suede', label: 'Suede' },
];

const SHOW_DEFERRED_ABOUT_SECTIONS = false;

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePrincipleIdx, setActivePrincipleIdx] = useState(0);
  const [portraitHovered, setPortraitHovered] = useState(false);
  const [resumeSaved, setResumeSaved] = useState(false);
  const [showLeatherStudio, setShowLeatherStudio] = useState(false);
  const [page1ArtworkMode, setPage1ArtworkMode] =
    useState<BookPage1ArtworkMode>('painted');
  const [bookConfig, setBookConfig] = useState<BookCustomizationConfig>(() => ({
    ...DEFAULT_BOOK_CUSTOMIZATION,
  }));
  const [debouncedBookConfig, setDebouncedBookConfig] =
    useState<BookCustomizationConfig>(bookConfig);
  const principles = ABOUT_CONTENT.philosophy;
  const activePrinciple = principles[activePrincipleIdx] ?? principles[0];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedBookConfig(bookConfig);
    }, 140);
    return () => window.clearTimeout(timer);
  }, [bookConfig]);

  const handleDownloadResume = () => {
    playSuccessChime();
    setResumeSaved(true);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
    window.setTimeout(() => setResumeSaved(false), 2200);
  };

  const handleSelectPrinciple = (index: number) => {
    if (index === activePrincipleIdx) return;
    playTick();
    setActivePrincipleIdx(index);
  };

  const handleStepPrinciple = (delta: number) => {
    const next = (activePrincipleIdx + delta + principles.length) % principles.length;
    handleSelectPrinciple(next);
  };

  return (
    <div className="bg-transparent">
      {/* Print-only Resume Header (P2.10) */}
      <div className="hidden border-b border-[var(--apple-separator)] pb-5 print:block">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="font-display text-[22pt] font-semibold tracking-tight text-[#111111]">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-1 text-[11pt] text-[#3a3a3c]">
              {SITE_CONFIG.roleTitle} · {SITE_CONFIG.location}
            </p>
          </div>
          <div className="text-right text-[9.5pt] text-[#3a3a3c]">
            <p>{SITE_CONFIG.email}</p>
            <p>{SITE_CONFIG.availabilityShort}</p>
          </div>
        </div>
      </div>

      {/* 1. Intro Hero + Interactive Field Journal (Primary Canvas) */}
      <section className="mx-auto max-w-[1320px] px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 print:px-0 print:pb-6 print:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="type-eyebrow text-[var(--apple-link)]">
            {ABOUT_CONTENT.eyebrow}
          </p>

          <button
            type="button"
            onClick={handleDownloadResume}
            className={`apple-btn-tonal !min-h-[44px] !px-4 !py-1.5 !text-[13px] transition-[transform,background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] sm:!min-h-[36px] print:hidden ${
              resumeSaved
                ? '!bg-[var(--apple-blue)]/12 !text-[var(--apple-link)] shadow-[inset_0_0_0_1px_rgba(0,122,255,0.28)]'
                : ''
            }`}
          >
            {resumeSaved ? (
              <Check
                size={14}
                strokeWidth={2.2}
                className="text-[var(--apple-link)]"
                aria-hidden="true"
              />
            ) : (
              <Download
                size={14}
                strokeWidth={1.75}
                className="text-[var(--apple-link)]"
                aria-hidden="true"
              />
            )}
            <span>{resumeSaved ? 'Resume Saved' : 'Download Resume'}</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 print:block">
          <div className="lg:col-span-7">
            <WarpTextHeading
              text={ABOUT_CONTENT.headline}
              showLabels={false}
              className="type-title-1 measure-title [text-wrap:balance]"
            />

            <p className="type-lead measure-lead mt-4">
              {ABOUT_CONTENT.lead}
            </p>

            {/* Live Local Time */}
            <div className="mt-5 print:hidden">
              <LocalTimeClock variant="squircle-studio" />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center pt-2 lg:col-span-5 lg:pt-0 print:hidden">
            <AboutJournalBook
              customization={debouncedBookConfig}
              page1ArtworkMode={page1ArtworkMode}
            />

            {/* Compact interactive Leatherette / Suede / PU texture tuner + Page 1 V1/V2 switcher */}
            <div className="mt-2 flex flex-col items-center">
              <div
                data-variant-control=""
                className="flex flex-wrap items-center justify-center gap-1.5"
              >
                <button
                  type="button"
                  aria-expanded={showLeatherStudio}
                  onClick={() => {
                    playTick();
                    setShowLeatherStudio((v) => !v);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/85 px-3 py-1 text-[11px] font-medium text-[var(--apple-label-secondary)] shadow-2xs transition-colors hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]"
                >
                  <SlidersHorizontal size={11.5} strokeWidth={1.85} aria-hidden="true" />
                  <span>
                    Leather Studio ·{' '}
                    {LEATHER_STUDIO_TEXTURES.find((t) => t.id === bookConfig.coverTexture)?.label ??
                      bookConfig.coverTexture}{' '}
                    ({bookConfig.textureIntensity}%)
                  </span>
                </button>

                <div
                  role="group"
                  aria-label="Page 1 artwork style"
                  className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/85 p-0.5 shadow-2xs"
                >
                  {(['painted', 'sticker'] as const).map((mode) => {
                    const active = page1ArtworkMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          playTick();
                          setPage1ArtworkMode(mode);
                        }}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                          active
                            ? 'bg-[var(--apple-bg-secondary)] text-[var(--apple-label-primary)]'
                            : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        {mode === 'painted' ? 'V1 · Painted' : 'V2 · Sticker'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {showLeatherStudio && (
                <div className="mt-2.5 w-full max-w-[330px] space-y-2.5 rounded-[16px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/95 p-3 shadow-[var(--shadow-apple-subtle)] backdrop-blur-md">
                  <div className="flex flex-wrap gap-1">
                    {LEATHER_STUDIO_TEXTURES.map((tex) => {
                      const active = bookConfig.coverTexture === tex.id;
                      return (
                        <button
                          key={tex.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playTick();
                            setBookConfig((prev) => ({
                              ...prev,
                              coverTexture: tex.id,
                            }));
                          }}
                          className={`cursor-pointer rounded-[8px] px-2 py-1 text-[10.5px] font-medium transition-colors ${
                            active
                              ? 'bg-[var(--apple-blue)]/12 text-[var(--apple-link)]'
                              : 'bg-[var(--apple-bg-secondary)]/70 text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                          }`}
                        >
                          {tex.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="mb-1 flex justify-between text-[10.5px]">
                        <label htmlFor="about-leather-depth" className="text-[var(--apple-label-secondary)]">
                          Texture Depth
                        </label>
                        <span className="font-mono tabular-nums text-[var(--apple-link)]">
                          {bookConfig.textureIntensity}%
                        </span>
                      </div>
                      <input
                        id="about-leather-depth"
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={bookConfig.textureIntensity}
                        onChange={(e) =>
                          setBookConfig((prev) => ({
                            ...prev,
                            textureIntensity: Number(e.target.value),
                          }))
                        }
                        className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between text-[10.5px]">
                        <label htmlFor="about-leather-scale" className="text-[var(--apple-label-secondary)]">
                          Grain Scale
                        </label>
                        <span className="font-mono tabular-nums text-[var(--apple-link)]">
                          {bookConfig.textureScale.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        id="about-leather-scale"
                        type="range"
                        min={0.65}
                        max={1.65}
                        step={0.05}
                        value={bookConfig.textureScale}
                        onChange={(e) =>
                          setBookConfig((prev) => ({
                            ...prev,
                            textureScale: Number(e.target.value),
                          }))
                        }
                        className="h-1.5 w-full cursor-pointer accent-[var(--apple-blue)]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5 text-[10.5px]">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={bookConfig.saddleStitch}
                      onClick={() => {
                        playTick();
                        setBookConfig((prev) => ({
                          ...prev,
                          saddleStitch: !prev.saddleStitch,
                        }));
                      }}
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-medium transition-colors ${
                        bookConfig.saddleStitch
                          ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                          : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      {bookConfig.saddleStitch ? 'Saddle Stitch: On' : 'Add Saddle Stitch'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('/design-system/components?component=interactive-book')
                      }
                      className="cursor-pointer font-medium text-[var(--apple-link)] hover:underline"
                    >
                      Open full studio →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Editorial Story (Secondary Band) */}
      <section className="bg-[var(--apple-bg-secondary)] py-16 sm:py-24 print:bg-white print:py-6">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 print:px-0">
          <div
            onMouseEnter={() => setPortraitHovered(true)}
            onMouseLeave={() => setPortraitHovered(false)}
            className="flex flex-col items-start lg:col-span-5"
          >
            <DesignerPortrait
              priority
              className="w-full max-w-[340px] rounded-[14px] sm:max-w-[360px]"
            />
            <p className="type-footnote mt-3 inline-flex items-center gap-1.5 font-normal text-[var(--apple-label-tertiary)] transition-colors duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
              <AnimatedMapPinIcon
                size={13}
                strokeWidth={1.75}
                animate={portraitHovered}
                className="shrink-0"
              />
              <span>{SITE_CONFIG.location}</span>
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="type-eyebrow text-[var(--apple-label-secondary)]">
              Background &amp; practice
            </p>
            <h2 className="type-title-2 mt-2 [text-wrap:balance]">
              Between architecture and interaction craft.
            </h2>
            <div className="prose-stack type-body measure-prose mt-6 space-y-4">
              {ABOUT_CONTENT.storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2B. Community & Events — Two Distinct Personas (Placeholder assets ready for final photos & links) */}
      <section
        aria-labelledby="createe-community-heading"
        className="bg-[var(--apple-bg)] py-16 sm:py-24 print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Creative Community
              </p>
              <h2
                id="createe-community-heading"
                className="type-title-2 mt-2 [text-wrap:balance]"
              >
                CREATEE — workshops, art &amp; making together.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="type-body text-[var(--apple-label-secondary)]">
                A community of designers and creatives coming together offline for hands-on
                workshops, sit-and-paint / sip-and-paint evenings, and open creative sessions.
              </p>
              <p className="type-footnote mt-2.5 text-[var(--apple-label-tertiary)]">
                Community link &amp; event gallery coming soon.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
            {[
              { title: 'Sip & Paint Evening', meta: 'Workshop · Hyderabad' },
              { title: 'Creative Jam & Sketching', meta: 'Community · Hyderabad' },
              { title: 'Hands-on Craft Workshop', meta: 'Gathering · Hyderabad' },
            ].map((event) => (
              <figure
                key={event.title}
                className="group overflow-hidden rounded-[16px] border border-dashed border-[var(--apple-separator-strong)] bg-[var(--apple-bg-secondary)]/55"
              >
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center px-6 text-center">
                  <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                    Event photo placeholder
                  </span>
                </div>
                <figcaption className="border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] px-4 py-3">
                  <p className="text-[14px] font-medium tracking-[-0.012em] text-[var(--apple-label-primary)]">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--apple-label-tertiary)]">
                    {event.meta}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="framer-community-heading"
        className="bg-[var(--apple-bg-secondary)] py-16 sm:py-24 print:bg-white print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Design &amp; Tech Community
              </p>
              <h2
                id="framer-community-heading"
                className="type-title-2 mt-2 [text-wrap:balance]"
              >
                Framer Pro Expert &amp; City Host, Hyderabad.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="type-body text-[var(--apple-label-secondary)]">
                On the technical side of design, I host Framer meetups in collaboration with
                Microsoft Garage — two in Hyderabad and one in Bangalore — alongside AI and
                design community talks like Women in AI.
              </p>
              <p className="type-footnote mt-2.5 text-[var(--apple-label-tertiary)]">
                3 Framer × Microsoft Garage events organized · Photos &amp; links coming soon.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            {[
              { title: 'Framer × Microsoft Garage', meta: 'Hyderabad · Edition 01' },
              { title: 'Framer × Microsoft Garage', meta: 'Hyderabad · Edition 02' },
              { title: 'Framer × Microsoft Garage', meta: 'Bangalore · Edition 01' },
              { title: 'Women in AI & Design Meetups', meta: 'Talks · AI & Design Community' },
            ].map((event) => (
              <figure
                key={`${event.title}-${event.meta}`}
                className="overflow-hidden rounded-[16px] border border-dashed border-[var(--apple-separator-strong)] bg-[var(--apple-bg)]/60"
              >
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center px-6 text-center">
                  <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                    Event photo placeholder
                  </span>
                </div>
                <figcaption className="flex items-baseline justify-between gap-4 border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] px-4 py-3">
                  <p className="text-[14px] font-medium tracking-[-0.012em] text-[var(--apple-label-primary)]">
                    {event.title}
                  </p>
                  <p className="shrink-0 text-[12px] text-[var(--apple-label-tertiary)]">
                    {event.meta}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 3–6. Deferred About sections (hidden cleanly for later review; see REVIEW_BACKLOG.md) */}
      {SHOW_DEFERRED_ABOUT_SECTIONS && (
        <>
          {/* 3. Design Philosophy — Interactive Editorial Principle Deck (Primary Canvas) */}
      <section
        aria-labelledby="design-philosophy-heading"
        className="bg-[var(--apple-bg)] py-16 sm:py-24 print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Design Philosophy
              </p>
              <h2
                id="design-philosophy-heading"
                className="type-title-2 measure-title mt-2 [text-wrap:balance]"
              >
                Principles that guide my work.
              </h2>
            </div>
            <p className="type-footnote tabular-nums text-[var(--apple-label-tertiary)] print:hidden">
              {String(activePrincipleIdx + 1).padStart(2, '0')} / {String(principles.length).padStart(2, '0')}
            </p>
          </div>

          {/* Interactive Split Deck (hidden in print, which renders all principles below) */}
          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8 print:hidden">
            {/* Selector Rail */}
            <div
              role="tablist"
              aria-label="Design philosophy principles"
              className="flex flex-col justify-between divide-y divide-[var(--apple-separator-subtle)] border-y border-[var(--apple-separator)] lg:col-span-5"
            >
              {principles.map((item, idx) => {
                const isSelected = idx === activePrincipleIdx;
                return (
                  <button
                    key={item.index}
                    type="button"
                    role="tab"
                    id={`philosophy-tab-${item.index}`}
                    aria-selected={isSelected}
                    aria-controls={`philosophy-panel-${item.index}`}
                    onClick={() => handleSelectPrinciple(idx)}
                    className={`group flex w-full cursor-pointer items-baseline gap-4 px-3 py-5 text-left transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--apple-focus-ring)] ${
                      isSelected
                        ? 'bg-[var(--apple-bg-secondary)]/85 text-[var(--apple-label-primary)]'
                        : 'bg-transparent text-[var(--apple-label-secondary)] hover:bg-[var(--apple-control-hover)]/60 hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    <span
                      className={`type-caption shrink-0 tabular-nums transition-colors duration-200 ${
                        isSelected
                          ? 'text-[var(--editorial-accent-warm)]'
                          : 'text-[var(--apple-label-tertiary)] group-hover:text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span
                      className={`font-display text-[17.5px] tracking-[-0.018em] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSelected
                          ? 'translate-x-0.5 font-semibold text-[var(--apple-label-primary)]'
                          : 'font-medium group-hover:translate-x-0.5'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Principle Stage */}
            <div
              role="tabpanel"
              id={`philosophy-panel-${activePrinciple.index}`}
              aria-labelledby={`philosophy-tab-${activePrinciple.index}`}
              className="flex flex-col justify-between rounded-[28px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-7 sm:p-10 lg:col-span-7"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePrinciple.index}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.22, ease: EASE_APPLE }}
                >
                  <p className="type-caption tabular-nums text-[var(--editorial-accent-warm)]">
                    Principle {activePrinciple.index}
                  </p>
                  <h3 className="font-display mt-4 max-w-[22ch] text-[clamp(1.65rem,2.7vw,2.2rem)] font-semibold leading-[1.14] tracking-[-0.028em] text-[var(--apple-label-primary)] [text-wrap:balance]">
                    {activePrinciple.title}
                  </h3>
                  <p className="type-lead mt-5 max-w-[46ch] text-[var(--apple-label-secondary)]">
                    {activePrinciple.body}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex items-center justify-between border-t border-[var(--apple-separator-subtle)] pt-5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {principles.map((item, idx) => (
                    <span
                      key={item.index}
                      className={`h-1 w-5 rounded-full transition-[opacity,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        idx === activePrincipleIdx
                          ? 'bg-[var(--apple-label-primary)] opacity-100'
                          : 'bg-[var(--apple-separator-strong)] opacity-45'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepPrinciple(-1)}
                    aria-label="Previous principle"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator)] bg-transparent text-[var(--apple-label-primary)] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-control-hover)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
                  >
                    <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPrinciple(1)}
                    aria-label="Next principle"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator)] bg-transparent text-[var(--apple-label-primary)] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-control-hover)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
                  >
                    <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Print-only full principle list */}
          <div className="mt-6 hidden grid-cols-2 gap-6 print:grid">
            {principles.map((item) => (
              <div key={item.index} className="border-t border-[var(--apple-separator)] pt-4">
                <p className="type-caption tabular-nums text-[var(--apple-label-secondary)]">
                  {item.index}
                </p>
                <h3 className="type-headline font-display mt-1">{item.title}</h3>
                <p className="type-callout mt-1.5">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Capabilities — Full-Width 4×2 Architectural Surface Grid (Secondary Band) */}
      <section
        aria-labelledby="capabilities-heading"
        className="bg-[var(--apple-bg-secondary)] py-16 sm:py-24 print:bg-white print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Capabilities
              </p>
              <h2
                id="capabilities-heading"
                className="type-title-2 mt-2 [text-wrap:balance]"
              >
                Disciplines &amp; craft
              </h2>
            </div>
            <p className="type-callout max-w-[44ch] text-[var(--apple-label-secondary)]">
              End-to-end scope spanning early product architecture, visual systems, and interactive front-end craft.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((cap, idx) => (
              <div
                key={cap.id}
                className="flex flex-col justify-between rounded-[22px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] p-6 transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] font-medium tracking-[0.01em] text-[var(--apple-label-tertiary)]">
                    <span className="tabular-nums text-[var(--editorial-accent-warm)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{cap.focus}</span>
                  </div>
                  <h3 className="font-display mt-5 text-[18px] font-semibold leading-[1.24] tracking-[-0.02em] text-[var(--apple-label-primary)]">
                    {cap.name}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.52] tracking-[-0.008em] text-[var(--apple-label-secondary)]">
                    {cap.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Collaborations — 3-Column Horizontal Engagement Triptych (Primary Canvas) */}
      <section
        aria-labelledby="collaborations-heading"
        className="bg-[var(--apple-bg)] pb-16 pt-16 sm:pb-20 sm:pt-24 print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Collaborations
              </p>
              <h2
                id="collaborations-heading"
                className="type-title-2 mt-2 [text-wrap:balance]"
              >
                How I work with teams
              </h2>
            </div>
            <p className="type-callout max-w-[42ch] text-[var(--apple-label-secondary)]">
              Flexible ways to plug into a product team, from zero-to-one definition to hands-on engineering polish.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {COLLABORATION_CONTEXTS.map((ctx, idx) => (
              <div
                key={ctx.title}
                className="flex flex-col justify-between rounded-[24px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-7 sm:p-8"
              >
                <div>
                  <p className="type-caption text-[var(--apple-link)]">
                    {ctx.scope}
                  </p>
                  <h3 className="type-title-3 mt-3 [text-wrap:balance]">
                    {ctx.title}
                  </h3>
                  <p className="type-callout mt-3 text-[var(--apple-label-secondary)]">
                    {ctx.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[var(--apple-separator-subtle)] pt-4 text-[12px] font-medium text-[var(--apple-label-tertiary)]">
                  <span>Engagement model</span>
                  <span className="tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Everyday Stack, Personal Interests & Closing CTA — Framed on Primary Canvas so it stays unmistakably distinct from the Secondary-band Footer */}
      <section
        aria-label="Tools, personal interests, and contact"
        className="border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] pb-20 pt-16 sm:pb-24 sm:pt-20 print:border-t-0 print:py-6"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 print:px-0">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            {/* Everyday Stack Panel */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-7 sm:p-9 lg:col-span-7">
              <div>
                <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                  Tools &amp; Technologies
                </p>
                <h2 className="type-title-2 mt-2">Everyday stack</h2>

                <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-3 sm:gap-6">
                  {ABOUT_CONTENT.tools.map((group) => (
                    <div
                      key={group.group}
                      className="border-t border-[var(--apple-separator-subtle)] pt-4"
                    >
                      <h3 className="type-footnote font-semibold text-[var(--apple-label-primary)]">
                        {group.group}
                      </h3>
                      <ul className="mt-3 space-y-2 text-[14.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Personal Interests Panel */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-7 sm:p-9 lg:col-span-5">
              <div>
                <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                  Outside the screen
                </p>
                <h2 className="type-title-2 mt-2">Personal interests</h2>

                <ol className="mt-7 divide-y divide-[var(--apple-separator-subtle)] border-t border-[var(--apple-separator-subtle)]">
                  {ABOUT_CONTENT.interests.map((interest, idx) => (
                    <li
                      key={interest}
                      className="flex items-baseline gap-3.5 py-3.5 text-[14.5px] leading-[1.5] text-[var(--apple-label-secondary)] first:pt-4 last:pb-0"
                    >
                      <span className="type-caption shrink-0 tabular-nums text-[var(--apple-label-tertiary)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{interest}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Closing Collaboration Invitation Card — anchored cleanly above Footer */}
          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-7 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9 print:hidden">
            <div>
              <h2 className="type-title-3">Interested in working together?</h2>
              <p className="type-callout mt-1.5 text-[var(--apple-label-secondary)]">
                {SITE_CONFIG.availabilityFull}
              </p>
            </div>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="apple-btn-primary shrink-0"
            >
              Say hi · {SITE_CONFIG.email}
            </a>
          </div>
        </div>
      </section>
        </>
      )}

      {/* Dual opposite-moving life, travel & community moments marquee */}
      <LifeMomentsMarquee defaultRows={3} />
    </div>
  );
}
