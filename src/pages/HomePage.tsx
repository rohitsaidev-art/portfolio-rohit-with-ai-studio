import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { CloudAtlas } from '../components/CloudAtlas';
import { FeaturedWorkRail } from '../components/FeaturedWorkRail';
import { StickyTestimonialsWall } from '../components/StickyTestimonialsWall';
import { PlayExperimentsGallery } from '../components/PlayExperimentsGallery';
import { LifeMomentsMarquee } from '../components/LifeMomentsMarquee';
import { DesignerPortrait } from '../components/DesignerPortrait';
import { WarpTextHeading } from '../components/WarpText';
import { isHaloTransitionActive } from '../transition/haloTransition';
import {
  DEFAULT_CLOUD_ATLAS_CONFIG,
  type CloudAtlasConfig,
} from '../utils/cloudAtlasConfig';
import { ChevronRight } from 'lucide-react';
import { EASE_APPLE, VIEWPORT_REVEAL } from '../utils/motion';

const LazyAboutJournalBook = lazy(() =>
  import('../components/AboutJournalBook').then((m) => ({
    default: m.AboutJournalBook,
  })),
);

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const FEATURED_PROJECT_SLUGS = [
  'stallsync',
  'music-discovery-pwa',
  'curse-of-the-mudradhaar',
  'precognition-labs',
] as const;

export function HomePage({ onNavigate }: HomePageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [enteredViaHalo] = useState(() => isHaloTransitionActive());
  const [heroAppearDone, setHeroAppearDone] = useState(() =>
    Boolean(prefersReducedMotion || isHaloTransitionActive()),
  );
  const [bookVisible, setBookVisible] = useState(false);
  const [isDocDark, setIsDocDark] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false,
  );
  const bookTriggerRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => setIsDocDark(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const activeCloudConfig = useMemo<CloudAtlasConfig>(() => {
    if (isDocDark) {
      return {
        ...DEFAULT_CLOUD_ATLAS_CONFIG,
        colors: ['#546380', '#242B3A'],
        skyTopColor: '#1B2434',
        skyBottomColor: '#11100E',
        skyStrength: 0.42,
        opacity: 0.72,
        interactive: false,
      };
    }
    return {
      ...DEFAULT_CLOUD_ATLAS_CONFIG,
      interactive: false,
    };
  }, [isDocDark]);

  useEffect(() => {
    const el = bookTriggerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setBookVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBookVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '420px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (prefersReducedMotion) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [prefersReducedMotion]);

  const featuredProjects = useMemo(() => {
    const bySlug = new Map(PROJECTS.map((project) => [project.slug, project]));
    return FEATURED_PROJECT_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (project): project is (typeof PROJECTS)[number] => Boolean(project),
    );
  }, []);

  return (
    <div className="relative bg-transparent">
      {/* Hero Cloud Atlas Backdrop — spans transparent navbar & hero breathing space, tapering cleanly above Featured Work */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[64px] z-0 h-[440px] overflow-hidden sm:h-[520px]"
      >
        <CloudAtlas
          presetId={activeCloudConfig.presetId}
          colors={activeCloudConfig.colors}
          backgroundColor={activeCloudConfig.backgroundColor}
          skyTopColor={activeCloudConfig.skyTopColor}
          skyBottomColor={activeCloudConfig.skyBottomColor}
          skyStrength={activeCloudConfig.skyStrength}
          fadeToPage={activeCloudConfig.fadeToPage}
          fadeStrength={activeCloudConfig.fadeStrength}
          anchor={activeCloudConfig.anchor}
          height={activeCloudConfig.height}
          coverage={activeCloudConfig.coverage}
          density={activeCloudConfig.density}
          scale={activeCloudConfig.scale}
          towers={activeCloudConfig.towers}
          opacity={activeCloudConfig.opacity}
          wind={activeCloudConfig.wind}
          billow={activeCloudConfig.billow}
          speed={activeCloudConfig.speed}
          resolution={activeCloudConfig.resolution}
          interactive={activeCloudConfig.interactive}
          cursorStrength={activeCloudConfig.cursorStrength}
          cursorRadius={activeCloudConfig.cursorRadius}
          seed={activeCloudConfig.seed}
          paused={activeCloudConfig.paused}
          className="h-full w-full"
        />
      </div>

      {/* Hero Section — Compact Left-Aligned Designer Intro */}
      <section className="relative z-10">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-10 text-left sm:px-8 sm:pb-24 sm:pt-14">
          <h1 className="type-display max-w-[23ch] !font-medium !text-[#0A0A0B] dark:!text-[#FAF8F6]">
            <WarpTextHeading
              as="span"
              text="Designing thoughtful"
              showLabels={false}
              delayMs={enteredViaHalo ? 140 : 40}
              onAppearComplete={() => setHeroAppearDone(true)}
              className="!font-medium"
            />
            <span
              className={`relative mx-[0.22em] inline-block h-[0.92em] w-[1.72em] translate-y-[0.14em] overflow-hidden rounded-[0.26em] align-baseline bg-[var(--apple-bg-secondary)] shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-[opacity,transform] duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                heroAppearDone
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[0.94]'
              }`}
            >
              <video
                ref={heroVideoRef}
                src="/videos/hero-intro.mp4"
                autoPlay={!prefersReducedMotion}
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Design studio reel preview"
                className="h-full w-full object-cover"
              />
            </span>
            <WarpTextHeading
              as="span"
              text="digital products, end to end."
              showLabels={false}
              delayMs={enteredViaHalo ? 280 : 180}
              className="!font-medium"
            />
          </h1>

          <div className="mt-2.5">
            <motion.p
              initial={prefersReducedMotion || enteredViaHalo ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.54,
                delay: prefersReducedMotion || enteredViaHalo ? 0 : 0.14,
                ease: EASE_APPLE,
              }}
              className="type-lead max-w-none !text-[#52525B] dark:!text-[#9E9EA8]"
            >
              {SITE_CONFIG.hero.intro}
            </motion.p>
          </div>
        </div>
      </section>

      {/* Featured Work — Single Horizontally Scrollable 4-Card Row */}
      <motion.div
        initial={prefersReducedMotion || enteredViaHalo ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.62,
          delay: prefersReducedMotion || enteredViaHalo ? 0 : 0.1,
          ease: EASE_APPLE,
        }}
        className="relative z-10"
      >
        <FeaturedWorkRail
          projects={featuredProjects}
          totalCount={PROJECTS.length}
          onNavigate={onNavigate}
        />
      </motion.div>

      {/* About Preview — Clean Primary Editorial Band with 3D Interactive Journal */}
      <section
        aria-labelledby="about-preview-heading"
        className="relative z-20 overflow-visible bg-[var(--apple-bg)] py-24 sm:py-32"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-6">
              <DesignerPortrait className="w-[136px] shrink-0 rounded-[14px] sm:w-[152px]" />
              <div>
                <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                  About
                </p>
                <h2
                  id="about-preview-heading"
                  className="type-title-2 measure-title mt-2"
                >
                  {SITE_CONFIG.aboutPreview.heading}
                </h2>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.54, ease: EASE_APPLE }}
              className="prose-stack type-body measure-prose mt-6"
            >
              {SITE_CONFIG.aboutPreview.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <div className="pt-3">
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className="apple-link group inline-flex items-center gap-1 text-[17px] font-medium tracking-[-0.016em] text-[var(--apple-link)]"
                >
                  <span className="group-hover:underline">
                    {SITE_CONFIG.aboutPreview.ctaLabel}
                  </span>
                  <ChevronRight
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  />
                </a>
              </div>
            </motion.div>
          </div>

          <div
            ref={bookTriggerRef}
            className="flex justify-center pt-4 lg:col-span-5 lg:justify-center lg:pt-0"
          >
            {bookVisible ? (
              <Suspense
                fallback={
                  <div
                    aria-hidden="true"
                    className="h-[347px] w-[260px] rounded-[18px] bg-transparent"
                  />
                }
              >
                <LazyAboutJournalBook />
              </Suspense>
            ) : (
              <div
                aria-hidden="true"
                className="h-[347px] w-[260px] rounded-[18px] bg-transparent"
              />
            )}
          </div>
        </div>
      </section>

      {/* Organic Sticky-Note Wall — Uncategorized notes from collaborators, founders & friends */}
      <StickyTestimonialsWall />

      {/* Tactile & UX Experiments Showcase */}
      <section
        aria-labelledby="home-experiments-heading"
        className="bg-[var(--apple-bg)] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                Interactive Lab
              </p>
              <h2
                id="home-experiments-heading"
                className="type-title-2 mt-2 [text-wrap:balance]"
              >
                Tactile studies &amp; interface experiments.
              </h2>
            </div>
            <a
              href="/play"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/play');
              }}
              className="apple-link group inline-flex items-center gap-1 text-[15px] font-medium tracking-[-0.014em] text-[var(--apple-link)]"
            >
              <span className="group-hover:underline">
                Open the interactive lab
              </span>
              <ChevronRight
                size={15}
                strokeWidth={1.85}
                aria-hidden="true"
                className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
              />
            </a>
          </div>

          <PlayExperimentsGallery showIterationPicker={false} className="w-full" />
        </div>
      </section>

      <LifeMomentsMarquee defaultRows={2} allowRowToggle />
    </div>
  );
}
