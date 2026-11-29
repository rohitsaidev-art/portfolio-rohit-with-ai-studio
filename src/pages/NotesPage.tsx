import { useState } from 'react';
import { JOURNAL_NOTES } from '../data/notes';
import { playTap } from '../utils/soundEngine';
import { PlayExperimentsGallery } from '../components/PlayExperimentsGallery';

interface NotesPageProps {
  onNavigate: (path: string) => void;
}

interface RowHighlightGeometry {
  top: number;
  height: number;
  visible: boolean;
  glide: boolean;
}

export function NotesPage({ onNavigate }: NotesPageProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [rowHighlight, setRowHighlight] = useState<RowHighlightGeometry>({
    top: 0,
    height: 0,
    visible: false,
    glide: false,
  });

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

  const handleRowEnter = (
    event: React.PointerEvent<HTMLAnchorElement> | React.FocusEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    if (
      'pointerType' in event &&
      event.pointerType !== 'mouse' &&
      event.pointerType !== 'pen'
    ) {
      return;
    }
    const rowEl = event.currentTarget.closest('article');
    if (!rowEl) return;
    const top = rowEl.offsetTop;
    const height = rowEl.offsetHeight;
    setHoveredSlug(slug);
    setRowHighlight((prev) => ({
      top,
      height,
      visible: true,
      glide: prev.visible,
    }));
  };

  const handleListLeave = () => {
    setHoveredSlug(null);
    setRowHighlight((prev) =>
      prev.visible ? { ...prev, visible: false, glide: false } : prev,
    );
  };

  return (
    <div className="bg-[var(--apple-bg)]">
      {/* Playground Hero Header */}
      <section className="mx-auto max-w-[1160px] px-5 pb-12 pt-12 sm:px-8 sm:pb-14 sm:pt-16">
        <div className="max-w-[780px]">
          <p className="type-eyebrow text-[var(--apple-label-secondary)]">
            Play
          </p>
          <h1 className="type-display measure-title mt-3 [text-wrap:balance]">
            Playground of experiments and field notes.
          </h1>
          <p className="type-lead measure-lead mt-5 [text-wrap:balance]">
            Small tactile studies, paper physics, and WebGL craft built between product engagements, alongside short essays on the decisions behind them.
          </p>
        </div>
      </section>

      {/* Full-Width Interactive 3D Experiments Gallery */}
      <PlayExperimentsGallery />

      {/* Design Journal — Minimal Pure-Canvas Editorial List (Zero Numbers, Zero Boxes, Zero Layout-Shift Hover) */}
      <section
        aria-labelledby="design-journal-heading"
        className="bg-[var(--apple-bg)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <h2
            id="design-journal-heading"
            className="type-title-1 [text-wrap:balance]"
          >
            Design Journal
          </h2>

          <div
            onPointerLeave={handleListLeave}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                handleListLeave();
              }
            }}
            className="relative mt-10 border-t border-[var(--apple-separator)]"
          >
            {/* Single GPU-composited gliding highlight band — sits cleanly between hairlines with zero layout mutation */}
            <span
              aria-hidden="true"
              style={{
                height: Math.max(0, rowHighlight.height - 8),
                transform: `translate3d(0, ${rowHighlight.top + 4}px, 0)`,
                opacity: rowHighlight.visible ? 1 : 0,
                transition: rowHighlight.glide
                  ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[14px] bg-[var(--apple-control-hover)] will-change-transform motion-reduce:transition-none"
            />

            {JOURNAL_NOTES.map((note) => {
              const href = `/notes/${note.slug}`;
              const isHovered = hoveredSlug === note.slug;
              const isDimmed = hoveredSlug !== null && !isHovered;

              return (
                <article
                  key={note.slug}
                  className="relative z-10 border-b border-[var(--apple-separator)]"
                >
                  <a
                    href={href}
                    onPointerEnter={(e) => handleRowEnter(e, note.slug)}
                    onFocus={(e) => handleRowEnter(e, note.slug)}
                    onClick={(e) => handleLinkClick(e, href)}
                    className="block cursor-pointer rounded-[14px] px-4 py-6 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] sm:px-5 sm:py-7"
                  >
                    <h3
                      className={`font-display text-[20px] font-medium leading-[1.28] tracking-[-0.02em] text-[var(--apple-label-primary)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none [text-wrap:balance] sm:text-[23px] ${
                        isHovered
                          ? 'translate-x-1.5 opacity-100'
                          : isDimmed
                            ? 'translate-x-0 opacity-38'
                            : 'translate-x-0 opacity-100'
                      }`}
                    >
                      {note.title}
                    </h3>
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
