import { useMemo } from 'react';
import { motion } from 'motion/react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { FeaturedWorkRail } from '../components/FeaturedWorkRail';
import { StickyTestimonialsWall } from '../components/StickyTestimonialsWall';
import { AboutJournalBook } from '../components/AboutJournalBook';
import { TechTextHeading } from '../components/TechTextHeading';
import { ChevronRight } from 'lucide-react';
import { EASE_APPLE, VIEWPORT_REVEAL } from '../utils/motion';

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
  const featuredProjects = useMemo(() => {
    const bySlug = new Map(PROJECTS.map((project) => [project.slug, project]));
    return FEATURED_PROJECT_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (project): project is (typeof PROJECTS)[number] => Boolean(project),
    );
  }, []);

  return (
    <div className="bg-[var(--apple-bg)]">
      {/* Hero Section — Compact Left-Aligned Designer Intro */}
      <section className="relative bg-[var(--apple-bg)]">
        <div className="mx-auto max-w-[1160px] px-5 pb-6 pt-8 text-left sm:px-8 sm:pb-8 sm:pt-10">
        <TechTextHeading
          text={SITE_CONFIG.hero.headline}
          className="type-display max-w-[26ch] text-balance"
        />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.04, ease: EASE_APPLE }}
          className="type-lead mt-4 max-w-none"
        >
          {SITE_CONFIG.hero.intro}
        </motion.p>
        </div>
      </section>

      {/* Featured Work — Single Horizontally Scrollable 4-Card Row */}
      <FeaturedWorkRail
        projects={featuredProjects}
        totalCount={PROJECTS.length}
        onNavigate={onNavigate}
      />

      {/* About Preview — Clean Primary Editorial Band with 3D Interactive Journal */}
      <section
        aria-labelledby="about-preview-heading"
        className="bg-[var(--apple-bg)] py-24 sm:py-32"
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="type-eyebrow text-[var(--apple-label-secondary)]">
              About
            </p>
            <h2
              id="about-preview-heading"
              className="type-title-2 measure-title mt-2.5"
            >
              {SITE_CONFIG.aboutPreview.heading}
            </h2>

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

          <div className="flex justify-center pt-4 lg:col-span-5 lg:justify-end lg:pt-0">
            <AboutJournalBook
              caption="Field journal · Click to open & flip pages"
            />
          </div>
        </div>
      </section>

      {/* Organic Sticky-Note Wall — Uncategorized notes from collaborators, founders & friends */}
      <StickyTestimonialsWall />
    </div>
  );
}
