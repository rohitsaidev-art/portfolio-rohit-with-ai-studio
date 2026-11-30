import { useEffect, useState } from 'react';
import { StickyNote, STICKY_COLOR_THEMES } from './StickyNote';
import {
  STICKY_WALL_TESTIMONIALS,
  type StickyWallTestimonial,
} from '../data/stickyTestimonials';
import { playTick } from '../utils/soundEngine';

type WallLayoutTier = 'desktop' | 'tablet' | 'mobile';

function getWallLayoutTier(): WallLayoutTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth >= 1120) return 'desktop';
  if (window.innerWidth >= 700) return 'tablet';
  return 'mobile';
}

function NoteAuthorFooter({ note }: { note: StickyWallTestimonial }) {
  const palette = STICKY_COLOR_THEMES[note.theme];
  const isLeftCurl = note.curlSide === 'left';

  return (
    <div
      className={`flex items-center gap-2.5 ${
        isLeftCurl ? 'flex-row-reverse text-right' : 'flex-row text-left'
      }`}
    >
      <img
        src={note.avatarUrl}
        alt={note.authorName}
        width={34}
        height={34}
        loading="lazy"
        decoding="async"
        className="h-[34px] w-[34px] shrink-0 rounded-full object-cover ring-1 ring-black/15"
      />
      <div className="min-w-0 leading-tight">
        <p
          className="truncate text-[12.5px] font-semibold tracking-[-0.012em]"
          style={{ color: palette.suggestedText }}
        >
          {note.authorName}
        </p>
        <p
          className="mt-0.5 truncate text-[11px] font-medium tracking-[-0.006em]"
          style={{ color: palette.suggestedText, opacity: 0.72 }}
        >
          {note.designation}
        </p>
      </div>
    </div>
  );
}

/**
 * Organic "cabin windowsill" sticky-note testimonial wall for the homepage.
 * Deliberately freeform and uncategorized: varied paper colors, curl sides,
 * rolled vs. flat corners, distinct handwriting per person, and natural
 * clustered/uneven placement with hover-to-front & click-to-peel physics.
 */
export function StickyTestimonialsWall() {
  const [layoutTier, setLayoutTier] = useState<WallLayoutTier>(getWallLayoutTier);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const updateTier = () => setLayoutTier(getWallLayoutTier());
    updateTier();
    window.addEventListener('resize', updateTier, { passive: true });
    return () => window.removeEventListener('resize', updateTier);
  }, []);

  const togglePin = (id: string) => {
    playTick();
    setActiveId(id);
    setPinnedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="sticky-wall-heading"
      className="relative overflow-x-clip bg-[var(--apple-bg-secondary)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Quiet, uncategorized editorial header */}
        <div className="max-w-[600px]">
          <p className="type-eyebrow text-[var(--apple-label-secondary)]">
            Notes from the wall
          </p>
          <h2
            id="sticky-wall-heading"
            className="type-title-2 measure-title mt-2.5 [text-wrap:balance]"
          >
            Left by the people I’ve worked alongside.
          </h2>
          <p className="type-callout mt-3 text-[var(--apple-label-secondary)] [text-wrap:pretty]">
            Quick notes from founders, designers, and close friends, stuck up just as they came in.
          </p>
        </div>

        {/* Desktop (>= 1120px): Freeform organic cabin-wall canvas (deliberately non-grid) */}
        {layoutTier === 'desktop' && (
          <div
            className="relative mt-12"
            style={{ height: '696px' }}
            aria-label="Sticky notes from collaborators and friends"
          >
            {STICKY_WALL_TESTIMONIALS.map((note) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const isElevated = activeId === note.id;
              const positionStyle: React.CSSProperties =
                note.desktopAnchor === 'right'
                  ? {
                      position: 'absolute',
                      right: `${note.desktopOffsetPct}%`,
                      top: `${note.desktopTopPx}px`,
                      zIndex: isElevated ? 30 : isPinned ? 15 : note.baseZ,
                    }
                  : {
                      position: 'absolute',
                      left: `${note.desktopOffsetPct}%`,
                      top: `${note.desktopTopPx}px`,
                      zIndex: isElevated ? 30 : isPinned ? 15 : note.baseZ,
                    };

              return (
                <div key={note.id} style={positionStyle}>
                  <StickyNote
                    text={`“${note.quote}”`}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    padding={28}
                    width={note.width}
                    height={note.height}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate}
                    hoverRotate={note.hoverRotate}
                    hoverLift={10}
                    tilt3D={5}
                    shadowIntensity={1}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    onHoverChange={(hovered) => {
                      if (hovered) {
                        setActiveId(note.id);
                      } else {
                        setActiveId((curr) => (curr === note.id ? null : curr));
                      }
                    }}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Tablet (700px–1119px): Organic staggered two-column scatter */}
        {layoutTier === 'tablet' && (
          <div
            className="mt-10 grid grid-cols-2 items-start gap-x-6 gap-y-4"
            aria-label="Sticky notes from collaborators and friends"
          >
            {STICKY_WALL_TESTIMONIALS.map((note, idx) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const isElevated = activeId === note.id;
              const offsetClasses = [
                'justify-self-start',
                'mt-12 justify-self-end',
                '-mt-4 justify-self-center',
                'mt-10 justify-self-start',
                'mt-2 justify-self-end',
                'mt-10 justify-self-center',
                'col-span-2 mt-2 justify-self-center',
              ][idx];

              return (
                <div
                  key={note.id}
                  className={`relative ${offsetClasses || ''}`}
                  style={{ zIndex: isElevated ? 30 : isPinned ? 15 : note.baseZ }}
                >
                  <StickyNote
                    text={`“${note.quote}”`}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    padding={28}
                    width={Math.min(note.width, 268)}
                    height={note.height}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate}
                    hoverRotate={note.hoverRotate}
                    hoverLift={9}
                    tilt3D={4}
                    shadowIntensity={1}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    onHoverChange={(hovered) => {
                      if (hovered) {
                        setActiveId(note.id);
                      } else {
                        setActiveId((curr) => (curr === note.id ? null : curr));
                      }
                    }}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Mobile (< 700px): Organic gently staggered vertical stack */}
        {layoutTier === 'mobile' && (
          <div
            className="mt-10 flex flex-col gap-5 px-2"
            aria-label="Sticky notes from collaborators and friends"
          >
            {STICKY_WALL_TESTIMONIALS.map((note) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const alignClass =
                note.mobileAlign === 'start'
                  ? 'self-start'
                  : note.mobileAlign === 'end'
                    ? 'self-end'
                    : 'self-center';

              return (
                <div key={note.id} className={alignClass}>
                  <StickyNote
                    text={`“${note.quote}”`}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    padding={26}
                    width={268}
                    height={266}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate * 0.55}
                    hoverRotate={note.hoverRotate * 0.55}
                    hoverLift={6}
                    tilt3D={0}
                    shadowIntensity={0.95}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
