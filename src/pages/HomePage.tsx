import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { CloudAtlas } from '../components/CloudAtlas';
import { FeaturedWorkRail } from '../components/FeaturedWorkRail';
import { StickyTestimonialsWall } from '../components/StickyTestimonialsWall';
import { LifeMomentsMarquee } from '../components/LifeMomentsMarquee';
import { AboutStickerShowcase } from '../components/AboutStickerShowcase';
import { WarpTextHeading } from '../components/WarpText';
import { isHaloTransitionActive } from '../transition/haloTransition';
import {
  DEFAULT_CLOUD_ATLAS_CONFIG,
  type CloudAtlasConfig,
} from '../utils/cloudAtlasConfig';
import { EASE_APPLE } from '../utils/motion';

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

      {/* About Preview — Watercolor Die-Cut Sticker Collage flanking the 3D Interactive Journal */}
      <AboutStickerShowcase
        bookVisible={bookVisible}
        bookTriggerRef={bookTriggerRef}
        onNavigate={onNavigate}
      />

      {/* Organic Sticky-Note Wall — Uncategorized notes from collaborators, founders & friends */}
      <StickyTestimonialsWall />

      {/* Hidden for final review: Interactive Lab section (PlayExperimentsGallery) */}
      <LifeMomentsMarquee defaultRows={2} allowRowToggle={false} showHeader={false} />
    </div>
  );
}
