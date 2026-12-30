import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Monitor, Smartphone } from 'lucide-react';
import {
  HandHintBadge,
  LIFE_MOMENT_NOTES,
  MomentDoodleIcon,
} from '../../data/lifeMomentNotes';

export function MomentsHoverLabSection() {
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(LIFE_MOMENT_NOTES.map((m) => [m.id, m.note])),
  );
  const [hintMode, setHintMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeId, setActiveId] = useState<string | null>(LIFE_MOMENT_NOTES[0].id);
  const [copied, setCopied] = useState(false);

  const handleCopyJson = async () => {
    const payload = JSON.stringify(
      LIFE_MOMENT_NOTES.map((m) => ({
        id: m.id,
        src: m.src,
        doodle: m.doodle,
        note: notes[m.id] ?? m.note,
      })),
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5 shadow-[var(--shadow-apple-sm)]">
        <div className="max-w-xl space-y-1">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]">
            Life Moments · Gochi Hand Hover Notes &amp; 180° Hand Hint
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[var(--apple-label-secondary)]">
            Synced with your edited notes and apt hand-sketched doodle icons. The corner hand badge is rotated 180° downward into the gallery and switches automatically between{' '}
            <span style={{ fontFamily: '"Gochi Hand", cursive' }} className="text-[15.5px]">
              hover
            </span>{' '}
            (desktop) and{' '}
            <span style={{ fontFamily: '"Gochi Hand", cursive' }} className="text-[15.5px]">
              tap
            </span>{' '}
            (mobile).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-[11px] bg-[var(--apple-control-tonal)] p-1 text-[12px]">
            <button
              type="button"
              onClick={() => setHintMode('desktop')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-3 py-1.5 font-medium transition ${
                hintMode === 'desktop'
                  ? 'bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)] shadow-xs'
                  : 'text-[var(--apple-label-secondary)]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop &ldquo;hover&rdquo;</span>
            </button>
            <button
              type="button"
              onClick={() => setHintMode('mobile')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-3 py-1.5 font-medium transition ${
                hintMode === 'mobile'
                  ? 'bg-[var(--apple-control-thumb)] text-[var(--apple-label-primary)] shadow-xs'
                  : 'text-[var(--apple-label-secondary)]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile &ldquo;tap&rdquo;</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyJson}
            className="apple-btn-primary !min-h-[36px] !px-4 !text-[12.5px]"
          >
            {copied ? (
              <>
                <Check size={14} strokeWidth={2} />
                <span>Copied Notes</span>
              </>
            ) : (
              <>
                <Copy size={13.5} strokeWidth={1.8} />
                <span>Copy Notes JSON</span>
              </>
            )}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LIFE_MOMENT_NOTES.map((moment, idx) => {
          const text = (notes[moment.id] ?? moment.note).trim();
          const isRevealed = activeId === moment.id && text.length > 0;
          const showBadgeOnThisCard = idx === 0 || idx === 1;
          return (
            <div
              key={moment.id}
              onMouseEnter={() => setActiveId(moment.id)}
              onMouseLeave={() => setActiveId((prev) => (prev === moment.id ? null : prev))}
              onClick={() =>
                setActiveId((prev) => (prev === moment.id ? null : moment.id))
              }
              className="group relative flex flex-col rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-3 shadow-[var(--shadow-apple-sm)] transition-colors hover:border-[var(--apple-separator-strong)]"
            >
              {showBadgeOnThisCard && (
                <HandHintBadge
                  mode={hintMode}
                  className="absolute -right-2 -top-3.5"
                />
              )}

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--apple-bg-secondary)]">
                {moment.kind === 'video' ? (
                  <video
                    src={moment.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className={`h-full w-full object-cover transition-transform duration-300 ${
                      isRevealed ? 'scale-[1.03]' : ''
                    }`}
                  />
                ) : (
                  <img
                    src={moment.src}
                    alt={moment.alt}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-300 ${
                      isRevealed ? 'scale-[1.03]' : ''
                    }`}
                  />
                )}

                {text.length > 0 && (
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isRevealed ? 1 : 0,
                      y: isRevealed ? 0 : 8,
                      scale: isRevealed ? 1 : 0.96,
                    }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl border border-white/25 bg-[rgba(24,23,21,0.84)] px-3 py-2 text-[#faf8f5] shadow-lg backdrop-blur-md"
                  >
                    <span className="shrink-0 text-[#f5d08a]">
                      <MomentDoodleIcon kind={moment.doodle} />
                    </span>
                    <span
                      style={{ fontFamily: '"Gochi Hand", cursive' }}
                      className="text-[16px] leading-tight tracking-[0.015em]"
                    >
                      {text}
                    </span>
                  </motion.div>
                )}
              </div>

              <div className="mt-2.5 flex items-center gap-2 px-0.5">
                <span className="shrink-0 rounded-md bg-[var(--apple-bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--apple-label-tertiary)]">
                  {moment.doodle}
                </span>
                <input
                  type="text"
                  aria-label={`Edit hover note for ${moment.alt}`}
                  placeholder="(empty — no hover note)"
                  value={notes[moment.id] ?? moment.note}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [moment.id]: e.target.value }))
                  }
                  style={{ fontFamily: '"Gochi Hand", cursive' }}
                  className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-[15px] text-[var(--apple-label-primary)] outline-none transition hover:border-[var(--apple-separator)] focus:border-[var(--apple-separator-strong)] focus:bg-[var(--apple-bg-secondary)]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
