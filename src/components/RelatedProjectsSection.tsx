import { ArrowRight } from 'lucide-react';
import type { CaseStudyProject } from '../data/projects';
import type { RelatedProjectRecommendation } from '../utils/portfolio';
import { CursorFollowScope } from './CursorFollowScope';
import { ProjectCard } from './ProjectCard';

interface RelatedProjectsSectionProps {
  recommendations: readonly RelatedProjectRecommendation<CaseStudyProject>[];
  onNavigate: (path: string) => void;
}

/**
 * Contextually relevant project recommendations displayed after a case study.
 * Uses the Apple tonal pill button CTA, Iteration V2 cards, and smooth View Details cursor follow.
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

        <a
          href="/work"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onNavigate('/work');
          }}
          className="apple-btn-tonal group shrink-0 self-start !px-5 !text-[14.5px] sm:self-auto"
        >
          <span>View all work</span>
          <ArrowRight
            size={14.5}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-[var(--apple-label-secondary)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:text-[var(--apple-label-primary)]"
          />
        </a>
      </div>

      <CursorFollowScope defaultLabel="View Details" className="mt-9 w-full">
        <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
          {visible.map(({ project }, idx) => (
            <div key={project.slug} data-cursor-target="" className="h-full">
              <ProjectCard
                project={project}
                onNavigate={onNavigate}
                index={idx}
                layoutVersion="v2"
                mediaClassName="aspect-[4/3]"
                cardClassName="rounded-[24px]"
                showcaseScale={false}
                density="compact"
                disableScrollReveal
              />
            </div>
          ))}
        </div>
      </CursorFollowScope>
    </section>
  );
}
