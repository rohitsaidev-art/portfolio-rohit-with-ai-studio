import type { CaseStudyProject } from '../data/projects';
import type { RelatedProjectRecommendation } from '../utils/portfolio';
import { ProjectCard } from './ProjectCard';

interface RelatedProjectsSectionProps {
  recommendations: readonly RelatedProjectRecommendation<CaseStudyProject>[];
  onNavigate: (path: string) => void;
}

/**
 * Contextually relevant project recommendations displayed after a case study.
 * Reuses the exact Work page ProjectCard component (2 cards) for visual consistency.
 */
export function RelatedProjectsSection({
  recommendations,
  onNavigate,
}: RelatedProjectsSectionProps) {
  const visible = recommendations.slice(0, 2);
  if (visible.length === 0) return null;

  return (
    <section
      aria-labelledby="related-projects-heading"
      className="mt-24 border-t border-[var(--apple-separator)] pt-16"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="type-eyebrow text-[var(--apple-label-secondary)]">
            Related Case Studies
          </p>
          <h2
            id="related-projects-heading"
            className="type-title-2 measure-title mt-2"
          >
            Continue exploring similar work.
          </h2>
        </div>
      </div>

      <div className="mt-9 grid max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2">
        {visible.map(({ project }, idx) => (
          <ProjectCard
            key={project.slug}
            project={project}
            onNavigate={onNavigate}
            index={idx}
            mediaClassName="aspect-[4/5.05]"
            cardClassName="rounded-[24px]"
            showcaseScale={false}
            density="compact"
            disableScrollReveal
          />
        ))}
      </div>
    </section>
  );
}
