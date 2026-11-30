import type { ProjectCredits } from '../data/projects';
import { hasProjectCredits } from '../utils/portfolio';
import { AppleTooltip } from './AppleTooltip';

interface ProjectCreditsSectionProps {
  credits?: ProjectCredits;
}

function ToolBrandLogo({ tool }: { tool: string }) {
  const key = tool.trim().toLowerCase();

  if (key === 'figma') {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path
          d="M8.5 3.5H12V9.5H8.5C6.843 9.5 5.5 8.157 5.5 6.5C5.5 4.843 6.843 3.5 8.5 3.5Z"
          fill="#F24E1E"
        />
        <path
          d="M12 3.5H15.5C17.157 3.5 18.5 4.843 18.5 6.5C18.5 8.157 17.157 9.5 15.5 9.5H12V3.5Z"
          fill="#FF7262"
        />
        <path
          d="M8.5 9.5H12V15.5H8.5C6.843 15.5 5.5 14.157 5.5 12.5C5.5 10.843 6.843 9.5 8.5 9.5Z"
          fill="#A259FF"
        />
        <circle cx="15.25" cy="12.5" r="3" fill="#1ABCFE" />
        <path
          d="M8.5 15.5H12V18.5C12 20.157 10.657 21.5 9 21.5C7.343 21.5 6 20.157 6 18.5C6 16.843 7.119 15.5 8.5 15.5Z"
          fill="#0ACF83"
        />
      </svg>
    );
  }

  if (key === 'illustrator' || key === 'adobe illustrator') {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[21px] w-[21px]"
      >
        <rect x="2.25" y="2.25" width="19.5" height="19.5" rx="4.5" fill="#330000" />
        <path
          d="M10.45 13.7L9.7 16.25H7.75L10.35 7.75H12.6L15.25 16.25H13.2L12.42 13.7H10.45ZM12.05 12.22L11.45 10.05L10.85 12.22H12.05Z"
          fill="#FF9A00"
        />
        <rect x="16.1" y="9.9" width="1.75" height="6.35" rx="0.4" fill="#FF9A00" />
        <circle cx="16.98" cy="8.15" r="1" fill="#FF9A00" />
      </svg>
    );
  }

  if (key === 'indesign' || key === 'adobe indesign') {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[21px] w-[21px]"
      >
        <rect x="2.25" y="2.25" width="19.5" height="19.5" rx="4.5" fill="#49021F" />
        <rect x="7.15" y="7.75" width="1.95" height="8.5" rx="0.4" fill="#FF3366" />
        <path
          d="M15.15 7.5V16.25H13.45V15.45C13.02 16.05 12.35 16.4 11.55 16.4C10.02 16.4 9.05 15.15 9.05 13.25C9.05 11.35 10.05 10.1 11.6 10.1C12.35 10.1 12.98 10.4 13.35 10.9V7.5H15.15ZM13.38 13.25C13.38 12.15 12.82 11.55 12.02 11.55C11.2 11.55 10.72 12.18 10.72 13.25C10.72 14.32 11.2 14.95 12.02 14.95C12.82 14.95 13.38 14.35 13.38 13.25Z"
          fill="#FF3366"
        />
      </svg>
    );
  }

  if (key === 'react') {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[21px] w-[21px] text-[#087EA4] dark:text-[#58C4DC]"
      >
        <circle cx="12" cy="12" r="2.05" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.75" stroke="currentColor" strokeWidth="1.45" />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.75"
          transform="rotate(60 12 12)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.75"
          transform="rotate(120 12 12)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
      </svg>
    );
  }

  if (key === 'mediapipe') {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[21px] w-[21px] text-[#0097A7] dark:text-[#4DD0E1]"
      >
        <path
          d="M5.5 16.5L9.5 7.5L13.5 14L18.5 7.5"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5.5" cy="16.5" r="2.1" fill="currentColor" />
        <circle cx="9.5" cy="7.5" r="2.1" fill="currentColor" />
        <circle cx="13.5" cy="14" r="2.1" fill="currentColor" />
        <circle cx="18.5" cy="7.5" r="2.1" fill="currentColor" />
      </svg>
    );
  }

  if (key === 'print production') {
    return (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[21px] w-[21px] text-[var(--apple-label-primary)]"
      >
        <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="1.75" fill="currentColor" />
        <path
          d="M12 2.5V6.5M12 17.5V21.5M2.5 12H6.5M17.5 12H21.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 text-[var(--apple-label-secondary)]"
    >
      <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="1.65" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Editorial metadata block for genuine project Client, Collaborators, and
 * Tools & Technologies (P1.9).
 *
 * Renders brand logos for Tools & Technologies with subtle tooltips and hidden
 * text labels for accessibility and search parity.
 */
export function ProjectCreditsSection({ credits }: ProjectCreditsSectionProps) {
  if (!hasProjectCredits(credits) || !credits) {
    return null;
  }

  const client = credits.client?.trim() || '';
  const collaborators = (credits.collaborators ?? []).filter(
    (person) => person.name.trim().length > 0,
  );
  const tools = (credits.tools ?? []).filter((tool) => tool.trim().length > 0);

  const visibleColumns =
    (client ? 1 : 0) +
    (collaborators.length > 0 ? 1 : 0) +
    (tools.length > 0 ? 1 : 0);

  const gridClass =
    visibleColumns >= 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : visibleColumns === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1';

  return (
    <section
      aria-label="Project credits and tools"
      className="border-b border-[var(--apple-separator)] py-6"
    >
      <dl className={`grid gap-6 ${gridClass}`}>
        {client && (
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
              Client
            </dt>
            <dd className="mt-2 text-[14.5px] font-normal tracking-[-0.01em] text-[var(--apple-label-primary)]">
              {client}
            </dd>
          </div>
        )}

        {collaborators.length > 0 && (
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
              Collaborators &amp; Teammates
            </dt>
            <dd className="mt-2 space-y-1 text-[14.5px] leading-[1.45] tracking-[-0.01em] text-[var(--apple-label-primary)]">
              {collaborators.map((person) => (
                <div key={`${person.name}-${person.role}`}>
                  <span className="font-medium">{person.name}</span>
                  {person.role.trim() && (
                    <span className="text-[var(--apple-label-secondary)]">
                      {' '}
                      · {person.role}
                    </span>
                  )}
                </div>
              ))}
            </dd>
          </div>
        )}

        {tools.length > 0 && (
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
              Tools &amp; Technologies
            </dt>
            <dd className="mt-2.5 flex flex-wrap items-center gap-3.5">
              {tools.map((tool) => (
                <AppleTooltip key={tool} label={tool} placement="top">
                  <span
                    tabIndex={0}
                    role="img"
                    aria-label={tool}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-[var(--apple-bg-secondary)] ring-1 ring-inset ring-black/[0.05] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] dark:ring-white/[0.08]"
                  >
                    <ToolBrandLogo tool={tool} />
                    <span className="sr-only">{tool}</span>
                  </span>
                </AppleTooltip>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
