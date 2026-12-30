import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { JOURNAL_NOTES } from '../data/notes';
import { getNoteMetrics } from '../utils/portfolio';
import { playTap } from '../utils/soundEngine';
import { PlayExperimentsGallery } from '../components/PlayExperimentsGallery';
import { CommunityFlowerGarden } from '../components/garden/CommunityFlowerGarden';
import { CursorFollowScope } from '../components/CursorFollowScope';
import { WarpTextHeading } from '../components/WarpText';

interface NotesPageProps {
  onNavigate: (path: string) => void;
}

export function NotesPage({ onNavigate }: NotesPageProps) {
  const journalEntries = useMemo(
    () =>
      JOURNAL_NOTES.map((note) => ({
        note,
        readMinutes: getNoteMetrics(note).readMinutes,
      })),
    [],
  );

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    playTap();
    onNavigate(path);
  };

  return (
    <div className="bg-transparent">
      {/* Playground Hero Header */}
      <section className="mx-auto max-w-[1320px] px-5 pb-12 pt-12 sm:px-8 sm:pb-14 sm:pt-16">
        <div className="max-w-[780px]">
          <p className="type-eyebrow text-[var(--apple-label-secondary)]">
            Play
          </p>
          <WarpTextHeading
            text="Playground of experiments and field notes."
            className="type-display measure-title mt-3 [text-wrap:balance]"
          />
          <p className="type-lead measure-lead mt-5 [text-wrap:balance]">
            Tactile interfaces, paper physics, and WebGL studies built between product work—alongside notes on the details that make them feel alive.
          </p>
        </div>
      </section>

      {/* Full-Width Interactive 3D Experiments Gallery */}
      <PlayExperimentsGallery />

      {/* Design Journal — Structured Editorial Rows with Excerpts & Reading Time */}
      <section
        aria-labelledby="design-journal-heading"
        className="bg-[var(--apple-bg)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="max-w-[660px]">
            <h2
              id="design-journal-heading"
              className="type-title-1 [text-wrap:balance]"
            >
              Design Journal
            </h2>
            <p className="type-lead mt-3.5 text-[var(--apple-label-secondary)] [text-wrap:pretty]">
              Short notes on what I observe and learn in everyday design practice, from quiet layout rhythm and interaction feel to the small decisions that make software calmer to use.
            </p>
          </div>

          <CursorFollowScope
            defaultLabel="View Details"
            className="-mx-3 mt-12 px-3 sm:-mx-5 sm:px-5"
          >
            <div className="border-t border-[var(--apple-separator)]">
              {journalEntries.map(({ note, readMinutes }) => {
                const href = `/notes/${note.slug}`;

                return (
                  <article
                    key={note.slug}
                    className="border-b border-[var(--apple-separator)] py-2"
                  >
                    <a
                      href={href}
                      data-cursor-target=""
                      onClick={(e) => handleLinkClick(e, href)}
                      className="group -mx-3 block cursor-pointer rounded-[20px] px-3 py-5 transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[var(--apple-bg-secondary)]/85 active:scale-[0.992] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] sm:-mx-5 sm:px-5 sm:py-7"
                    >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start md:gap-8">
                      <div className="md:col-span-9">
                        <h3 className="font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.022em] text-[var(--apple-label-primary)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 motion-reduce:transform-none [text-wrap:balance] sm:text-[24px]">
                          {note.title}
                        </h3>
                        <p className="mt-2.5 max-w-[62ch] text-[15.5px] leading-[1.58] tracking-[-0.01em] text-[var(--apple-label-secondary)] sm:text-[16px]">
                          {note.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 md:col-span-3 md:flex-col md:items-end md:justify-between md:self-stretch md:pt-0.5">
                        <span className="tabular-nums text-[13.5px] font-medium tracking-[-0.008em] text-[var(--apple-label-tertiary)] transition-colors duration-200 group-hover:text-[var(--apple-label-secondary)]">
                          {readMinutes} min read
                        </span>

                        <span
                          aria-hidden="true"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--apple-separator)] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:border-[var(--apple-label-primary)] group-hover:bg-[var(--apple-label-primary)] group-hover:text-[var(--apple-bg)]"
                        >
                          <ArrowUpRight
                            size={15}
                            strokeWidth={1.85}
                            className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px] motion-reduce:transform-none"
                          />
                        </span>
                      </div>
                    </div>
                  </a>
                </article>
              );
            })}
            </div>
          </CursorFollowScope>
        </div>
      </section>

      {/* Community Flower Garden — Hidden for now (re-enable later from design system / REVIEW_BACKLOG.md) */}
      {false && <CommunityFlowerGarden />}
    </div>
  );
}
