import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { getLenisInstance } from '../utils/smoothScroll';
import { playBookOpen, playBookThud } from '../utils/soundEngine';

interface ResumeLightboxProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Book-style expanding A4 Resume sheet modal.
 * Rises smoothly into the viewport center on click (zero scroll jump, zero file
 * auto-download while still using placeholder copy — download wiring tracked in REVIEW_BACKLOG.md).
 */
export function ResumeLightbox({ open, onClose }: ResumeLightboxProps) {
  useEffect(() => {
    if (!open) return;
    playBookOpen();
    const lenis = getLenisInstance();
    const savedY = window.scrollY;
    lenis?.stop();

    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playBookThud();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      if (Math.abs(window.scrollY - savedY) > 1) {
        window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
      }
      if (lenis) {
        lenis.scrollTo(savedY, { immediate: true });
        lenis.start();
      }
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="G. Rohit Sai — Resume preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => {
            playBookThud();
            onClose();
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/42 p-4 backdrop-blur-[6px] sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 56, scale: 0.84, rotate: -1.6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 42, scale: 0.88, rotate: -1.0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-[660px] overflow-y-auto rounded-[10px] bg-white p-7 text-[#0F172A] shadow-[0_30px_90px_rgba(0,0,0,0.34),0_8px_24px_rgba(0,0,0,0.16)] sm:p-11"
          >
            <button
              type="button"
              onClick={() => {
                playBookThud();
                onClose();
              }}
              aria-label="Close resume preview"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/[0.05] text-[#475569] transition-colors hover:bg-black/[0.1] hover:text-[#0F172A]"
            >
              <X size={17} strokeWidth={1.85} />
            </button>

            {/* Header */}
            <header className="border-b border-slate-200 pb-5">
              <h2 className="text-[28px] font-bold leading-tight tracking-[-0.028em] text-[#0F172A] sm:text-[32px]">
                G. Rohit Sai
              </h2>
              <p className="mt-1 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
                UX &amp; Product Designer
              </p>
              <p className="mt-2.5 text-[12.5px] text-[#64748B]">
                Hyderabad, India · rohitsaidev@gmail.com · rohitfolio.vercel.app
              </p>
            </header>

            <div className="mt-6 space-y-6 text-[13.5px] leading-[1.56] text-[#334155]">
              {/* Summary */}
              <section>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  Summary
                </h3>
                <p className="mt-2">
                  Independent product and UX designer focused on calm SaaS workflows, cohesive brand
                  systems, and tactile frontend craft using React, TypeScript, and WebGL.
                </p>
              </section>

              {/* Experience */}
              <section>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  Experience
                </h3>
                <div className="mt-3 space-y-4">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#0F172A]">Lead Designer · StallSync</p>
                      <span className="text-[12px] text-[#64748B] tabular-nums">2025 – Present</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px] text-[#475569]">
                      <li>Led end-to-end product UX, visual identity system, and event merch applications.</li>
                      <li>Reduced booth setup time by 62% across 140+ market touchpoints.</li>
                    </ul>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#0F172A]">Senior UX Designer · Precognition Labs</p>
                      <span className="text-[12px] text-[#64748B] tabular-nums">2023 – 2025</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px] text-[#475569]">
                      <li>Architected enterprise trust &amp; safety triage consoles for high-stakes review.</li>
                      <li>Cut alert escalations 31% through clearer evidence hierarchy and decision controls.</li>
                    </ul>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#0F172A]">Product Designer · HubApps</p>
                      <span className="text-[12px] text-[#64748B] tabular-nums">2021 – 2023</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px] text-[#475569]">
                      <li>Built a 42-component token-driven design system across three product squads.</li>
                      <li>Doubled engineering handoff velocity with interactive prototypes and specs.</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Selected Work */}
              <section>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  Selected Work
                </h3>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 text-[13px] sm:grid-cols-2">
                  <li>
                    <span className="font-semibold text-[#0F172A]">The Curse of the Mudradhaar</span>
                    <span className="block text-[12px] text-[#64748B]">Webcam hand-mudra game · 94% pose accuracy</span>
                  </li>
                  <li>
                    <span className="font-semibold text-[#0F172A]">Kanso Roastery</span>
                    <span className="block text-[12px] text-[#64748B]">Split-ring identity &amp; origin packaging</span>
                  </li>
                  <li>
                    <span className="font-semibold text-[#0F172A]">MycroHarvest</span>
                    <span className="block text-[12px] text-[#64748B]">Mobile monitoring · 5.6× faster tasks</span>
                  </li>
                  <li>
                    <span className="font-semibold text-[#0F172A]">Music Discovery PWA</span>
                    <span className="block text-[12px] text-[#64748B]">Instant web playback · 4.2× tracks/session</span>
                  </li>
                </ul>
              </section>

              {/* Education & Skills */}
              <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <section>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                    Education
                  </h3>
                  <p className="mt-2 font-semibold text-[#0F172A]">B.Des · Interaction Design</p>
                  <p className="text-[12.5px] text-[#64748B]">UI Systems · Motion · HCI Research</p>
                </section>
                <section>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                    Skills
                  </h3>
                  <p className="mt-2 text-[12.5px] text-[#334155]">
                    Figma · React · TypeScript · WebGL · Framer Motion · Design Systems · Prototyping
                  </p>
                </section>
              </div>
            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] text-[#94A3B8]">
              Preview copy · Final PDF auto-download deferred (see REVIEW_BACKLOG.md)
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
