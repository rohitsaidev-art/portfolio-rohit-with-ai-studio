import { useState } from 'react';
import { Copy, Check, RotateCcw } from 'lucide-react';
import { playTick } from '../../utils/soundEngine';

interface ResumeDraft {
  name: string;
  role: string;
  contact: string;
  summary: string;
  exp1Title: string;
  exp1Date: string;
  exp1Bullet1: string;
  exp1Bullet2: string;
  exp2Title: string;
  exp2Date: string;
  exp2Bullet1: string;
  exp2Bullet2: string;
  exp3Title: string;
  exp3Date: string;
  exp3Bullet1: string;
  exp3Bullet2: string;
  education: string;
  educationMeta: string;
  skills: string;
  paddingPx: number;
}

const DEFAULT_DRAFT: ResumeDraft = {
  name: 'G. ROHIT SAI',
  role: 'UX & PRODUCT DESIGNER',
  contact: 'Hyderabad, IN · rohitsaidev@gmail.com · rohitfolio.vercel.app',
  summary:
    'Independent designer crafting calm SaaS products, cohesive brand systems, and tactile web applications built with React, TypeScript, and WebGL.',
  exp1Title: 'Lead Designer · StallSync',
  exp1Date: '2025 – Present',
  exp1Bullet1: 'Led end-to-end product UX, brand identity system, and event merch applications.',
  exp1Bullet2: 'Cut booth setup time 62% across 140+ market touchpoints.',
  exp2Title: 'Senior UX Designer · Precognition Labs',
  exp2Date: '2023 – 2025',
  exp2Bullet1: 'Designed enterprise risk triage consoles for high-stakes review workflows.',
  exp2Bullet2: 'Reduced escalations 31% via calm evidence hierarchy and decision controls.',
  exp3Title: 'Product Designer · HubApps',
  exp3Date: '2021 – 2023',
  exp3Bullet1: 'Shipped a 42-component token-driven design system across three squads.',
  exp3Bullet2: 'Doubled frontend handoff velocity with interactive prototypes.',
  education: 'B.Des · Interaction Design',
  educationMeta: 'UI Systems · Motion · HCI Research',
  skills: 'Figma · React · TypeScript · WebGL · Framer Motion · Design Systems · Prototyping',
  paddingPx: 40,
};

export function ResumeLabSection() {
  const [draft, setDraft] = useState<ResumeDraft>(DEFAULT_DRAFT);
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopyJson = async () => {
    playTick();
    try {
      await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="type-eyebrow text-[var(--apple-label-tertiary)]">
            Exploration · Editable Document
          </p>
          <h1 className="type-title-1 mt-1">Resume Lab</h1>
          <p className="type-body mt-2 text-[var(--apple-label-secondary)]">
            Edit your borderless A4 resume copy and margin padding live, then copy the JSON when you&apos;re ready to lock it into both the footer printed slip and the expanding lightbox.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTick();
              setDraft(DEFAULT_DRAFT);
            }}
            className="apple-btn-tonal inline-flex cursor-pointer items-center gap-1.5 !min-h-[34px] !px-3 !text-[12.5px]"
          >
            <RotateCcw size={13.5} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="apple-btn-primary inline-flex cursor-pointer items-center gap-1.5 !min-h-[34px] !px-3.5 !text-[12.5px]"
          >
            {copied ? <Check size={14} /> : <Copy size={13.5} />}
            <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Editable Form Controls */}
        <div className="space-y-4 rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--apple-separator-subtle)] pb-3">
            <span className="text-[12.5px] font-semibold text-[var(--apple-label-primary)]">
              Content &amp; Margins
            </span>
            <label className="flex items-center gap-2 text-[11.5px] text-[var(--apple-label-secondary)]">
              Padding ({draft.paddingPx}px)
              <input
                type="range"
                min={20}
                max={60}
                step={2}
                value={draft.paddingPx}
                onChange={(e) => update('paddingPx', Number(e.target.value))}
                className="w-20 cursor-pointer accent-[var(--apple-label-primary)]"
              />
            </label>
          </div>

          <div className="space-y-3 text-[12.5px]">
            {(
              [
                ['name', 'Name'],
                ['role', 'Title / Role'],
                ['contact', 'Contact Strip'],
                ['summary', 'Summary'],
                ['exp1Title', 'Experience 1'],
                ['exp1Date', 'Exp 1 Dates'],
                ['exp1Bullet1', 'Exp 1 Bullet 1'],
                ['exp1Bullet2', 'Exp 1 Bullet 2'],
                ['exp2Title', 'Experience 2'],
                ['exp2Date', 'Exp 2 Dates'],
                ['exp2Bullet1', 'Exp 2 Bullet 1'],
                ['exp2Bullet2', 'Exp 2 Bullet 2'],
                ['exp3Title', 'Experience 3'],
                ['exp3Date', 'Exp 3 Dates'],
                ['exp3Bullet1', 'Exp 3 Bullet 1'],
                ['exp3Bullet2', 'Exp 3 Bullet 2'],
                ['education', 'Education'],
                ['educationMeta', 'Education Subline'],
                ['skills', 'Skills'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-[11px] font-medium text-[var(--apple-label-tertiary)]">
                  {label}
                </span>
                {key === 'summary' || key === 'skills' ? (
                  <textarea
                    rows={2}
                    value={draft[key]}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-2.5 py-1.5 text-[12.5px] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                  />
                ) : (
                  <input
                    type="text"
                    value={draft[key]}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-2.5 py-1.5 text-[12.5px] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                  />
                )}
              </label>
            ))}
          </div>
        </div>

        {/* Right: Crisp Live Borderless A4 Preview */}
        <div className="flex items-start justify-center rounded-[24px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] p-6 lg:col-span-7">
          <div
            style={{ padding: draft.paddingPx }}
            className="w-full max-w-[595px] aspect-[1/1.414] overflow-hidden bg-white text-[#0F172A] shadow-[0_18px_50px_rgba(0,0,0,0.12)]"
          >
            <header className="border-b border-slate-200 pb-4">
              <h2 className="text-[24px] font-bold leading-tight tracking-[-0.028em]">
                {draft.name}
              </h2>
              <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#2563EB]">
                {draft.role}
              </p>
              <p className="mt-1.5 text-[10.5px] text-[#64748B]">{draft.contact}</p>
            </header>

            <div className="mt-5 space-y-5 text-[11px] leading-[1.52] text-[#334155]">
              <section>
                <h3 className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  Summary
                </h3>
                <p className="mt-1.5">{draft.summary}</p>
              </section>

              <section className="space-y-3">
                <h3 className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  Experience
                </h3>
                {[
                  [draft.exp1Title, draft.exp1Date, draft.exp1Bullet1, draft.exp1Bullet2],
                  [draft.exp2Title, draft.exp2Date, draft.exp2Bullet1, draft.exp2Bullet2],
                  [draft.exp3Title, draft.exp3Date, draft.exp3Bullet1, draft.exp3Bullet2],
                ].map(([title, date, b1, b2]) => (
                  <div key={title}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#0F172A]">{title}</p>
                      <span className="text-[10px] text-[#64748B] tabular-nums">{date}</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px] text-[#475569]">
                      <li>{b1}</li>
                      <li>{b2}</li>
                    </ul>
                  </div>
                ))}
              </section>

              <div className="grid grid-cols-2 gap-5 border-t border-slate-200 pt-4">
                <section>
                  <h3 className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                    Education
                  </h3>
                  <p className="mt-1.5 font-semibold text-[#0F172A]">{draft.education}</p>
                  <p className="text-[10px] text-[#64748B]">{draft.educationMeta}</p>
                </section>
                <section>
                  <h3 className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                    Skills
                  </h3>
                  <p className="mt-1.5 text-[10px] text-[#334155]">{draft.skills}</p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
