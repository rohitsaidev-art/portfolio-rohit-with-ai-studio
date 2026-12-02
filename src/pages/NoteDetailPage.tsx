import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { JOURNAL_NOTES, type JournalArticle } from '../data/notes';
import {
  AudioPlayer,
  type AudioPlayerProgressSnapshot,
  type AudioPlayerSeekRequest,
} from '../components/AudioPlayer';
import {
  ReadAloudProse,
  ReadAloudSyncProvider,
  type ReadAloudSeekTarget,
} from '../components/ReadAloudTranscript';
import { MiniAudioEqualizer } from '../components/AudioWaveform';
import { ReaderComfortPopover } from '../components/ReaderComfortPopover';
import { TechTextHeading } from '../components/TechTextHeading';
import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import { getNoteMetrics, getRelatedNotes } from '../utils/portfolio';
import {
  buildNarrationPartsSegment,
  type NarrationPartInput,
  type StructuredNarrationSegment,
} from '../utils/readAloud';
import { playTick } from '../utils/soundEngine';
import { scrollToElementById } from '../utils/scroll';
import { EASE_APPLE, VIEWPORT_REVEAL } from '../utils/motion';

interface NoteDetailPageProps {
  article: JournalArticle;
  onNavigate: (path: string) => void;
}

/**
 * Design Journal Article Detail Page (/notes/:slug) (P1.7, P1.13, P2.5, P2.9).
 * Features structured breadcrumbs, Reader Comfort controls, explicit Draft
 * labeling for unpublished seed essays, AudioPlayer narration sync, comfortable
 * editorial measure, and related article recommendations.
 */
export function NoteDetailPage({ article, onNavigate }: NoteDetailPageProps) {
  const [narratingSectionId, setNarratingSectionId] = useState<string | null>(
    null,
  );
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSnapshot, setAudioSnapshot] =
    useState<AudioPlayerProgressSnapshot | null>(null);
  const [audioSeekRequest, setAudioSeekRequest] =
    useState<AudioPlayerSeekRequest | null>(null);
  const [isBeyondArticle, setIsBeyondArticle] = useState(false);
  const articleEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setNarratingSectionId(null);
    setIsAudioPlaying(false);
    setAudioSnapshot(null);
    setAudioSeekRequest(null);
  }, [article.slug]);

  useEffect(() => {
    const handleScroll = () => {
      const endEl = articleEndRef.current;
      if (endEl) {
        const rect = endEl.getBoundingClientRect();
        setIsBeyondArticle(rect.top <= window.innerHeight * 0.65);
      } else {
        setIsBeyondArticle(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.slug]);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const metrics = useMemo(() => getNoteMetrics(article), [article]);
  const relatedNotes = useMemo(
    () => getRelatedNotes(JOURNAL_NOTES, article.slug, 2),
    [article.slug],
  );

  const narrationSegments: StructuredNarrationSegment[] = useMemo(
    () =>
      article.sections.map((section) => {
        const parts: NarrationPartInput[] = [
          { key: 'heading', text: section.heading },
          ...section.paragraphs.map((text, idx) => ({
            key: `p-${idx}`,
            text,
          })),
        ];
        if (section.callout) {
          parts.push({ key: 'callout', text: section.callout });
        }
        return buildNarrationPartsSegment({
          id: section.id,
          num: section.num,
          title: section.heading,
          parts,
        });
      }),
    [article],
  );

  const handleTranscriptSeek = useCallback((target: ReadAloudSeekTarget) => {
    playTick();
    setAudioSeekRequest({
      timeSec: target.timeSec,
      segmentIndex: target.segmentIndex,
      sentenceIndex: target.sentenceIndex,
      autoPlay: true,
      nonce: Date.now(),
    });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    scrollToElementById(sectionId);
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <article className="bg-[var(--apple-bg)]">
      {/* Subtle Apple Blue Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 right-0 top-[64px] z-30 h-[2px] bg-transparent print:hidden"
      >
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="h-full bg-[var(--apple-blue)]"
        />
      </div>

      {/* Article Header */}
      <header className="mx-auto max-w-[820px] px-5 pb-10 pt-8 sm:px-8 sm:pb-12 sm:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE_APPLE }}
        >
          <div className="type-eyebrow flex flex-wrap items-center gap-x-2 text-[var(--apple-label-secondary)]">
            <span className="text-[var(--apple-link)]">{article.topic}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{metrics.readMinutes} min read</span>
          </div>

          <TechTextHeading
            key={article.slug}
            text={article.title}
            className="type-display measure-title mt-3 [text-wrap:balance]"
          />

          <p className="type-lead measure-lead mt-5 [text-wrap:balance]">
            {article.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--apple-separator)] py-4">
            <p className="type-footnote font-normal text-[var(--apple-label-secondary)]">
              {article.tags.join(' · ')}
            </p>
            <p className="type-footnote font-normal text-[var(--apple-label-tertiary)]">
              Design Journal
            </p>
          </div>
        </motion.div>

        {/* Simpler Contextual AudioPlayer integrated at top of article */}
        <div className="mt-8">
          <AudioPlayer
            variant="contextual-floating"
            contextualDisplayMode="inline"
            autoFloatOnScroll
            compressed={isBeyondArticle}
            autoJumpOnChapterChange={false}
            title={article.title}
            segments={narrationSegments}
            idleLabel="Listen to note"
            onActiveSectionChange={setNarratingSectionId}
            onJumpToSection={scrollToSection}
            onPlaybackChange={setIsAudioPlaying}
            onProgressChange={setAudioSnapshot}
            seekRequest={audioSeekRequest}
          />
        </div>
      </header>

      {/* Comfortable Editorial Prose Body */}
      <div className="mx-auto max-w-[820px] px-5 pb-24 pt-2 sm:px-8 sm:pb-28">
        <div className="mb-5 flex items-center justify-end print:hidden">
          <ReaderComfortPopover align="right" />
        </div>
        <ReadAloudSyncProvider
          segments={narrationSegments}
          snapshot={audioSnapshot}
          variant="v1"
          onSeekSentence={handleTranscriptSeek}
        >
          <div className="space-y-16">
            {article.sections.map((section) => {
              const isBeingNarrated = narratingSectionId === section.id;
              return (
                <motion.section
                  key={section.id}
                  id={section.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{ duration: 0.45, ease: EASE_APPLE }}
                  className={`narrating-section scroll-mt-[var(--scroll-offset-header)] ${
                    isBeingNarrated ? 'narrating-section-active' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p
                      className={`type-caption tabular-nums transition-colors duration-300 ${
                        isBeingNarrated
                          ? 'text-[var(--apple-link)]'
                          : 'text-[var(--apple-label-tertiary)]'
                      }`}
                    >
                      {section.num}
                    </p>
                    {isBeingNarrated && (
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                        <MiniAudioEqualizer active={isAudioPlaying} />
                        <span>Listening</span>
                      </span>
                    )}
                  </div>
                  <h2 className="type-title-2 measure-title mt-2">
                    <ReadAloudProse
                      segmentId={section.id}
                      partKey="heading"
                      text={section.heading}
                    />
                  </h2>

                  <div className="prose-stack type-body measure-prose mt-5">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p key={paragraph}>
                        <ReadAloudProse
                          segmentId={section.id}
                          partKey={`p-${pIdx}`}
                          text={paragraph}
                        />
                      </p>
                    ))}
                  </div>

                  {section.callout && (
                    <div className="mt-8 rounded-[20px] bg-[var(--apple-bg-secondary)] px-7 py-6 sm:px-8 sm:py-7">
                      <p className="font-display measure-lead text-[19px] font-medium leading-[1.48] tracking-[-0.018em] text-[var(--apple-label-primary)] sm:text-[20px]">
                        <ReadAloudProse
                          segmentId={section.id}
                          partKey="callout"
                          prefix="“"
                          suffix="”"
                          text={section.callout}
                        />
                      </p>
                    </div>
                  )}
                </motion.section>
              );
            })}
          </div>
        </ReadAloudSyncProvider>

        <div ref={articleEndRef} aria-hidden="true" className="h-px w-full" />

        {/* Related Articles */}
        {relatedNotes.length > 0 && (
          <section
            aria-labelledby="related-notes-heading"
            className="mt-24 border-t border-[var(--apple-separator)] pt-14"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                  Related Notes
                </p>
                <h2 id="related-notes-heading" className="type-title-3 mt-1.5">
                  Continue reading
                </h2>
              </div>

              <a
                href="/notes"
                onClick={(e) => handleLinkClick(e, '/notes')}
                className="apple-link group inline-flex items-center gap-1 text-[14.5px] font-medium text-[var(--apple-link)]"
              >
                <ChevronLeft
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                />
                <span className="group-hover:underline">All notes</span>
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {relatedNotes.map((related) => {
                const relMetrics = getNoteMetrics(related);
                const relHref = `/notes/${related.slug}`;
                return (
                  <a
                    key={related.slug}
                    href={relHref}
                    onClick={(e) => handleLinkClick(e, relHref)}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] p-6 transition-[transform,border-color,background-color,box-shadow] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-[2px] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)] hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.08)] active:scale-[0.988] sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="type-caption flex flex-wrap items-center gap-x-2 text-[var(--apple-label-tertiary)]">
                          <span className="font-medium text-[var(--apple-label-secondary)]">
                            {related.topic}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {relMetrics.readMinutes} min read
                          </span>
                        </p>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--apple-separator)] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color] duration-200 group-hover:border-[var(--apple-label-primary)] group-hover:bg-[var(--apple-label-primary)] group-hover:text-[var(--apple-bg)]"
                        >
                          <ArrowUpRight
                            size={14}
                            strokeWidth={1.85}
                            className="transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                          />
                        </span>
                      </div>

                      <h3 className="type-title-3 mt-4 text-[19px] [text-wrap:balance]">
                        {related.title}
                      </h3>

                      <p className="type-callout mt-2.5 text-[var(--apple-label-secondary)] [text-wrap:balance]">
                        {related.excerpt}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
