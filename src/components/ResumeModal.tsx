import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Printer, X } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import {
  ABOUT_CONTENT,
  CAPABILITIES,
  COLLABORATION_CONTEXTS,
  SITE_CONFIG,
} from '../data/site';
import { EASE_APPLE, EASE_EXIT } from '../utils/motion';
import { playTick } from '../utils/soundEngine';
import { useDialogFocusTrap } from '../utils/useFocusTrap';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

const FEATURED_RESUME_PROJECTS = PROJECTS.slice(0, 6);

/**
 * Interactive Apple-grade Resume / CV Sheet Modal accessible from the global Footer.
 * Displays grounded factual experience, selected case studies, core capabilities,
 * collaboration contexts, and tools, with clean one-click Print / Save PDF support.
 */
export function ResumeModal({ open, onClose, onNavigate }: ResumeModalProps) {
  const reduced = Boolean(useReducedMotion());
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocusTrap({
    open,
    containerRef: sheetRef,
    initialFocusRef: closeBtnRef,
    onClose,
  });

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove('printing-resume');
    };
  }, [open]);

  const handlePrintPdf = useCallback(() => {
    playTick();
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    document.body.classList.add('printing-resume');
    const cleanup = () => {
      document.body.classList.remove('printing-resume');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(cleanup, 4000);
    if (typeof window.print === 'function') {
      window.print();
    }
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          data-modal-open="true"
          data-resume-overlay="true"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: reduced
              ? { duration: 0.14 }
              : { duration: 0.3, ease: EASE_APPLE },
          }}
          exit={{
            opacity: 0,
            transition: reduced
              ? { duration: 0.12 }
              : { duration: 0.22, ease: EASE_EXIT },
          }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-[#1D1D1F]/48 p-3 backdrop-blur-[4px] sm:p-6 print:static print:block print:overflow-visible print:bg-white print:p-0"
        >
          <motion.div
            ref={sheetRef}
            tabIndex={-1}
            data-resume-print-sheet="true"
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: reduced
                ? { duration: 0.14 }
                : { duration: 0.36, ease: EASE_APPLE },
            }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : {
                    opacity: 0,
                    scale: 0.97,
                    y: 8,
                    transition: { duration: 0.22, ease: EASE_EXIT },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="apple-modal relative flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-[26px] bg-[var(--apple-bg)] outline-none print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:bg-white print:shadow-none"
          >
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--apple-separator)] px-5 py-4 sm:px-8 print:hidden">
              <div>
                <p className="type-caption text-[var(--apple-link)]">
                  Curriculum Vitae
                </p>
                <p
                  id="resume-modal-title"
                  className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--apple-label-primary)]"
                >
                  {SITE_CONFIG.name}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="apple-btn-primary !min-h-[38px] !px-4 !text-[13px]"
                >
                  <Printer size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    playTick();
                    onClose();
                  }}
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] transition-[background-color,transform] duration-150 hover:bg-[var(--apple-control-hover)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
                >
                  <X size={16} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable CV Sheet */}
            <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8 print:overflow-visible print:px-0 print:py-0">
              {/* Masthead */}
              <div className="flex flex-col justify-between gap-4 border-b border-[var(--apple-separator)] pb-6 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-[var(--apple-label-primary)] sm:text-[30px]">
                    {SITE_CONFIG.name}
                  </h2>
                  <p className="mt-1 text-[15px] font-medium tracking-[-0.01em] text-[var(--apple-label-secondary)]">
                    {SITE_CONFIG.roleTitle}
                  </p>
                </div>

                <div className="space-y-0.5 text-[13px] text-[var(--apple-label-secondary)] sm:text-right">
                  <p>{SITE_CONFIG.email}</p>
                  <p>{SITE_CONFIG.location}</p>
                  <p className="text-[var(--apple-link)]">
                    {SITE_CONFIG.availabilityShort}
                  </p>
                </div>
              </div>

              {/* Practice Summary */}
              <section className="mt-6">
                <h3 className="type-eyebrow text-[var(--apple-label-tertiary)]">
                  Profile
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] tracking-[-0.008em] text-[var(--apple-label-primary)]">
                  {ABOUT_CONTENT.lead}
                </p>
              </section>

              {/* Selected Case Studies */}
              <section className="mt-7 border-t border-[var(--apple-separator-subtle)] pt-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="type-eyebrow text-[var(--apple-label-tertiary)]">
                    Selected Work
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      onClose();
                      onNavigate('/work');
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--apple-link)] hover:underline print:hidden"
                  >
                    <span>Browse all work</span>
                    <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3.5 divide-y divide-[var(--apple-separator-subtle)]">
                  {FEATURED_RESUME_PROJECTS.map((project) => (
                    <div
                      key={project.slug}
                      className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              playTick();
                              onClose();
                              onNavigate(`/work/${project.slug}`);
                            }}
                            className="font-display cursor-pointer text-left text-[15px] font-semibold tracking-[-0.014em] text-[var(--apple-label-primary)] hover:text-[var(--apple-link)] print:pointer-events-none"
                          >
                            {project.title}
                          </button>
                          <span className="text-[12.5px] text-[var(--apple-label-tertiary)]">
                            {project.category}
                          </span>
                        </div>
                        <p className="mt-1 text-[13.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
                          {project.cardSummary}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12.5px] tabular-nums text-[var(--apple-label-tertiary)]">
                        {project.platform} · {project.year}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Capabilities & Collaboration */}
              <div className="mt-7 grid grid-cols-1 gap-7 border-t border-[var(--apple-separator-subtle)] pt-6 sm:grid-cols-2">
                <section>
                  <h3 className="type-eyebrow text-[var(--apple-label-tertiary)]">
                    Core Capabilities
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {CAPABILITIES.slice(0, 6).map((cap) => (
                      <li key={cap.id}>
                        <p className="text-[13.5px] font-semibold text-[var(--apple-label-primary)]">
                          {cap.name}{' '}
                          <span className="font-normal text-[var(--apple-label-tertiary)]">
                            ({cap.focus})
                          </span>
                        </p>
                        <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[var(--apple-label-secondary)]">
                          {cap.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>

                <div className="space-y-6">
                  <section>
                    <h3 className="type-eyebrow text-[var(--apple-label-tertiary)]">
                      Collaboration Focus
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {COLLABORATION_CONTEXTS.map((ctx) => (
                        <li key={ctx.title}>
                          <p className="text-[13.5px] font-semibold text-[var(--apple-label-primary)]">
                            {ctx.title}
                          </p>
                          <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[var(--apple-label-secondary)]">
                            {ctx.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h3 className="type-eyebrow text-[var(--apple-label-tertiary)]">
                      Tools &amp; Craft
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {ABOUT_CONTENT.tools.map((group) => (
                        <div key={group.group}>
                          <p className="text-[12.5px] font-semibold text-[var(--apple-label-primary)]">
                            {group.group}
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[var(--apple-label-secondary)]">
                            {group.items.join(', ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
