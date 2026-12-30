import { useState } from 'react';
import { motion } from 'motion/react';
import { SITE_CONFIG } from '../data/site';
import { playNavClick, playPrinterHover, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { useResolvedTheme } from '../utils/useAppearance';
import { useSoundEnabled } from '../utils/useSoundEnabled';
import { Copier } from '../copier/Copier';
import { ResumeLightbox } from './ResumeLightbox';
import { AppleTooltip } from './AppleTooltip';
import { CopyEmailButton } from './CopyEmailButton';
import { AnimatedFileTextIcon } from './icons/AnimatedLucide';
import Info from 'kubai-icons-react/line/icons/info';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenColophon: () => void;
  onOpenResume: () => void;
  isV2?: boolean;
}

function SocialPlatformIcon({ label }: { label: string }) {
  const key = label.toLowerCase();

  if (key.includes('linkedin')) {
    return (
      <svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }

  if (key.includes('behance')) {
    return (
      <svg
        width={17}
        height={17}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
      </svg>
    );
  }

  if (key.includes('medium')) {
    return (
      <svg
        width={20}
        height={20}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="6.2" cy="12" r="5.8" />
        <ellipse cx="15.9" cy="12" rx="3" ry="5.3" />
        <ellipse cx="21.5" cy="12" rx="1.4" ry="4.7" />
      </svg>
    );
  }

  if (key.includes('twitter') || key.startsWith('x')) {
    return (
      <svg
        width={15}
        height={15}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }

  if (key.includes('read.cv') || key.includes('cv')) {
    return (
      <svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="3" width="16" height="18" rx="3" />
        <path d="M8.5 8.5h7" />
        <path d="M8.5 12.5h7" />
        <path d="M8.5 16.5h4.5" />
      </svg>
    );
  }

  if (key.includes('framer')) {
    return (
      <svg
        width={15}
        height={15}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M4 2h16v7h-8zm0 7h8l8 7H4zm0 7h8v6z" />
      </svg>
    );
  }

  if (key.includes('contra')) {
    return (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.5 3h11A3.5 3.5 0 0 1 21 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-11A3.5 3.5 0 0 1 6.5 3Zm5.5 3.6c.45 3.2 2.2 4.95 5.4 5.4-3.2.45-4.95 2.2-5.4 5.4-.45-3.2-2.2-4.95-5.4-5.4 3.2-.45 4.95-2.2 5.4-5.4Z"
        />
      </svg>
    );
  }

  if (key.includes('instagram')) {
    return (
      <svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes('dribbble')) {
    return (
      <svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
        <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
        <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
      </svg>
    );
  }

  if (key.includes('substack')) {
    return (
      <svg
        width={15}
        height={15}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20 4H4v2.4h16V4Zm0 4.5H4v2.4h16V8.5ZM4 13v8l8-4.5 8 4.5v-8H4Z" />
      </svg>
    );
  }

  // GitHub default
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function SocialLinksList({ className }: { className?: string }) {
  return (
    <ul
      aria-label="Social profiles"
      className={className}
    >
      {SITE_CONFIG.socials.map((social) => (
        <li key={social.label}>
          <AppleTooltip label={social.label} placement="top">
            <a
              href={social.href}
              target="_blank"
              rel="noreferrer"
              aria-label={social.label}
              data-v2-cursor-target="999"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-[var(--apple-label-secondary)] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] active:scale-[0.95] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]"
            >
              <SocialPlatformIcon label={social.label} />
            </a>
          </AppleTooltip>
        </li>
      ))}
    </ul>
  );
}

type FooterVariant = 'split' | 'desk' | 'desk-tilt' | 'stage';

const FOOTER_EXPLORE_LINKS = [
  { label: 'Work', path: '/work' },
  { label: 'About', path: '/about' },
  { label: 'Play', path: '/play' },
  { label: 'Design System', path: '/design-system' },
] as const;

export function Footer({
  onNavigate,
  onOpenColophon,
  onOpenResume,
  isV2 = false,
}: FooterProps) {
  const [, setCopied] = useState(false);
  const [resumeHovered, setResumeHovered] = useState(false);
  const [variant, setVariant] = useState<FooterVariant>('desk');
  const [footerPadY, setFooterPadY] = useState<number>(36);
  const [printerHovered, setPrinterHovered] = useState<boolean>(false);
  const [lidOpenPct, setLidOpenPct] = useState<number>(0);
  const [resumeLightboxOpen, setResumeLightboxOpen] = useState(false);
  const resolvedTheme = useResolvedTheme();
  const soundEnabled = useSoundEnabled();

  const handleResumePrinted = () => {
    setCopied(true);
    showToast({ message: 'Resume printed — click the slip to open', tone: 'success' });
    window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    playNavClick();
    onNavigate(path);
  };

  const renderResumeButton = () => (
    <button
      type="button"
      onClick={() => {
        playTick();
        onOpenResume();
      }}
      onMouseEnter={() => setResumeHovered(true)}
      onMouseLeave={() => setResumeHovered(false)}
      aria-label="Open Resume"
      className="apple-btn-tonal shrink-0 cursor-pointer whitespace-nowrap !px-4 !text-[14px] transition-[background-color,color,transform] duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--apple-control-tonal-hover)] active:scale-[0.96] sm:!text-[15px]"
    >
      <AnimatedFileTextIcon
        size={14.5}
        strokeWidth={1.75}
        animate={resumeHovered}
        className="text-[var(--apple-label-secondary)]"
      />
      <span>Resume</span>
    </button>
  );

  return (
    <footer className="relative overflow-x-clip bg-[var(--apple-bg-secondary)] print:hidden">
      {/* Upper white band behind top half of Desk printer so the white -> gray boundary bisects the printer cleanly */}
      {variant === 'desk' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[126px] bg-[var(--apple-bg)]"
        />
      )}
      <div
        className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8"
        style={{
          paddingTop: `${Math.max(4, footerPadY)}px`,
          paddingBottom: `${Math.max(18, Math.round(footerPadY * 0.78))}px`,
        }}
      >
        {variant === 'desk' && (
          <div className="relative flex flex-col items-center gap-6">
            {/* Printer sitting directly astride the white-to-gray transition line */}
            <div
              onMouseEnter={() => {
                setPrinterHovered(true);
                playPrinterHover();
              }}
              onMouseLeave={() => setPrinterHovered(false)}
              style={{ ['--cp-lid-angle' as string]: `${(lidOpenPct / 100) * 90}deg` }}
              className="relative z-20 w-full max-w-[325px] -rotate-[5deg] drop-shadow-[0_22px_36px_rgba(0,0,0,0.16)] sm:max-w-[355px]"
            >
              {/* Prompt sitting above right edge with horizontally flipped curved arrow tucked closer */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 mb-[-42px] flex items-end justify-end gap-0.5 pr-4 select-none text-[var(--apple-label-secondary)]"
              >
                <div className="relative px-2.5 py-1.5">
                  <svg
                    viewBox="0 0 184 46"
                    fill="none"
                    className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)] text-[var(--apple-label-secondary)]"
                    preserveAspectRatio="none"
                  >
                    <motion.path
                      d="M34 9C74 2 152 3 171 17C185 27 166 40 124 42C76 44 20 39 9 27C1 18 14 9 48 7C66 6 82 7 92 9"
                      stroke="currentColor"
                      strokeWidth="1.55"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{
                        pathLength: printerHovered ? 1 : 0,
                        opacity: printerHovered ? 0.8 : 0,
                      }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                  <p
                    style={{ fontFamily: '"Gochi Hand", cursive' }}
                    className="rotate-1 whitespace-nowrap text-[16.5px] leading-[1.05] tracking-[0.01em]"
                  >
                    Tap to print my resume
                  </p>
                </div>

                <svg
                  width="30"
                  height="26"
                  viewBox="0 0 34 28"
                  fill="none"
                  className="-ml-1 shrink-0 translate-y-2.5 -scale-x-100"
                >
                  <path
                    d="M31 6.5C20 4.5 11.5 10 5 22"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.5 19.6L4.8 22.8L3 16.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <Copier
                label="Resume"
                value="Rohit Sai · Resume.pdf"
                mark="JB·01 COPIER"
                paperFormat="a4"
                theme={resolvedTheme}
                sound={soundEnabled}
                haptics={true}
                keepCopies={true}
                onCopy={handleResumePrinted}
                onSlipClick={() => setResumeLightboxOpen(true)}
              />

              <div
                data-variant-control=""
                className="mt-2 flex items-center justify-center gap-2 text-[11px] text-[var(--apple-label-tertiary)]"
              >
                <span>Lid open</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={lidOpenPct}
                  onChange={(e) => setLidOpenPct(Number(e.target.value))}
                  aria-label="Adjust printer lid opening percentage"
                  className="w-24 cursor-pointer accent-[var(--apple-label-primary)]"
                />
                <span className="w-9 tabular-nums">{lidOpenPct}%</span>
              </div>
            </div>

            {/* Explore + Connect cleanly paired together below the printer */}
            <div className="flex w-full flex-col items-center justify-between gap-6 pt-1 sm:flex-row">
              <div className="flex flex-col items-center sm:items-start">
                <p className="sr-only">
                  Explore
                </p>
                <ul className="mt-2.5 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[15px] font-medium tracking-[-0.014em] text-[var(--apple-label-secondary)] sm:justify-start">
                  {FOOTER_EXPLORE_LINKS.map((item) => (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col items-center sm:items-end">
                <p className="sr-only">
                  Connect
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
                  <CopyEmailButton />
                  {renderResumeButton()}
                </div>
              </div>
            </div>
          </div>
        )}

        {variant === 'desk-tilt' && (
          <div className="relative flex flex-col items-center gap-10 py-2 lg:flex-row lg:items-center lg:justify-between">
            {/* Open Left Column: Explore + Connect stacked cleanly with zero boxes */}
            <div className="flex flex-col items-center gap-7 lg:w-[44%] lg:items-start">
              <div>
                <p className="type-caption text-center text-[var(--apple-label-tertiary)] lg:text-left">
                  Explore
                </p>
                <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[16px] font-medium tracking-[-0.015em] text-[var(--apple-label-primary)] lg:justify-start">
                  {FOOTER_EXPLORE_LINKS.map((item) => (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className="apple-link cursor-pointer hover:text-[var(--apple-link)]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                <CopyEmailButton />
                {renderResumeButton()}
              </div>
            </div>

            {/* Seam-Breaking Tilted Printer overlapping the top edge toward the previous section */}
            <div className="relative z-10 w-full max-w-[320px] rotate-[7deg] sm:max-w-[345px] lg:-my-10">
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 mb-[-42px] flex items-end justify-end gap-1.5 pr-4 select-none text-[var(--apple-label-tertiary)] opacity-85"
              >
                <p
                  style={{ fontFamily: '"Gochi Hand", cursive' }}
                  className="-rotate-2 text-[16.5px] leading-[1.05] tracking-[0.01em]"
                >
                  Tap to print my email
                </p>
                <svg
                  width="26"
                  height="22"
                  viewBox="0 0 30 26"
                  fill="none"
                  className="shrink-0 translate-y-1.5"
                >
                  <path
                    d="M4 4C15 3.5 22 9.5 24 21"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M19.5 17L24.2 21.8L27.2 15.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <Copier
                label="Resume"
                value="Rohit Sai · Resume.pdf"
                mark="JB·01 COPIER"
                theme={resolvedTheme}
                sound={soundEnabled}
                haptics={true}
                keepCopies={true}
                onCopy={handleResumePrinted}
              />
            </div>
          </div>
        )}

        {variant === 'stage' && (
          <div className="flex flex-col items-center gap-8">
            {/* Centered Hero Printer Stage */}
            <div className="relative w-full max-w-[340px] sm:max-w-[360px]">
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 mb-[-44px] flex items-end justify-center gap-1.5 select-none text-[var(--apple-label-tertiary)] opacity-85"
              >
                <p
                  style={{ fontFamily: '"Gochi Hand", cursive' }}
                  className="-rotate-2 text-[17px] leading-[1.05] tracking-[0.01em]"
                >
                  Click anywhere to copy my email
                </p>
                <svg
                  width="26"
                  height="22"
                  viewBox="0 0 30 26"
                  fill="none"
                  className="shrink-0 translate-y-1.5"
                >
                  <path
                    d="M4 4C15 3.5 22 9.5 24 21"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M19.5 17L24.2 21.8L27.2 15.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <Copier
                label="Resume"
                value="Rohit Sai · Resume.pdf"
                mark="JB·01 COPIER"
                theme={resolvedTheme}
                sound={soundEnabled}
                haptics={true}
                keepCopies={true}
                onCopy={handleResumePrinted}
                onSlipClick={() => setResumeLightboxOpen(true)}
              />
            </div>

            {/* Balanced Horizontal Utility Bar below the centered Printer */}
            <div className="flex w-full flex-col items-center justify-between gap-5 border-t border-[var(--apple-separator-subtle)] pt-7 sm:flex-row">
              <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[14.5px] font-medium text-[var(--apple-label-secondary)]">
                {FOOTER_EXPLORE_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <CopyEmailButton />
                {renderResumeButton()}
              </div>
            </div>
          </div>
        )}

        {variant === 'split' && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-12 lg:col-span-7">
              <div className="sm:col-span-5">
                <p className="type-caption text-[var(--apple-label-primary)]">
                  Explore
                </p>
                <ul className="type-footnote mt-3 flex flex-col gap-2.5 font-normal text-[var(--apple-label-secondary)]">
                  {FOOTER_EXPLORE_LINKS.map((item) => (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sm:col-span-7">
                <p className="type-caption text-[var(--apple-label-primary)]">
                  Connect
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <CopyEmailButton />
                  {renderResumeButton()}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center lg:col-span-5 lg:items-end">
              <div className="relative w-full max-w-[330px] sm:max-w-[350px]">
                <Copier
                  label="Resume"
                  value="Rohit Sai · Resume.pdf"
                  mark="JB·01 COPIER"
                  theme={resolvedTheme}
                  sound={soundEnabled}
                  haptics={true}
                  keepCopies={true}
                  onCopy={handleResumePrinted}
                  onSlipClick={() => setResumeLightboxOpen(true)}
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--apple-separator)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-footnote font-normal text-[var(--apple-label-secondary)]">
            © {new Date().getFullYear()} {SITE_CONFIG.name}. Pixels arranged with mild overthinking.
            <motion.svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="ml-1.5 inline-block align-middle text-[var(--apple-label-tertiary)]"
              animate={{ rotate: [0, -10, 4, 0], y: [0, -1.5, 0] }}
              transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 1.3, ease: 'easeInOut' }}
            >
              <path d="M15.8 4.4c1 .9 1.6 2 1.2 3L9.4 16.5l-4.2 1.3 1.2-4.2 7.6-9.1c.7-.8 1.3-.7 1.8-.1Z" />
              <path d="M18.5 14.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" />
            </motion.svg>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <SocialLinksList className="flex flex-wrap items-center gap-1" />
            <div
              role="group"
              aria-label="Footer height"
              className="hidden items-center gap-2 text-[11px] text-[var(--apple-label-tertiary)] sm:inline-flex"
            >
              <span>Height</span>
              <input
                type="range"
                min={0}
                max={120}
                step={4}
                value={footerPadY}
                onChange={(e) => setFooterPadY(Number(e.target.value))}
                aria-label="Adjust footer section height"
                className="w-20 cursor-pointer accent-[var(--apple-label-primary)]"
              />
              <span className="w-7 tabular-nums">{footerPadY}px</span>
            </div>
            <div
              role="group"
              aria-label="Footer layout"
              className="inline-flex items-center gap-1 text-[11.5px] text-[var(--apple-label-tertiary)]"
            >
              {(
                [
                  { id: 'desk', label: 'Desk' },
                  { id: 'desk-tilt', label: 'Desk · Overlap' },
                  { id: 'split', label: 'Split' },
                  { id: 'stage', label: 'Stage' },
                ] as const
              ).map((opt, idx) => (
                <span key={opt.id} className="inline-flex items-center gap-1">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      setVariant(opt.id);
                    }}
                    aria-pressed={variant === opt.id}
                    className={`cursor-pointer transition-colors ${
                      variant === opt.id
                        ? 'font-medium text-[var(--apple-label-primary)]'
                        : 'hover:text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                playTick();
                onNavigate(isV2 ? '/' : '/v2');
              }}
              aria-pressed={isV2}
              aria-label={isV2 ? 'Switch back to V1' : 'Open V2 empty canvas'}
              className={`type-footnote inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 transition-[background-color,color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] sm:min-h-[34px] sm:px-3 ${
                isV2
                  ? 'bg-[var(--apple-label-primary)] font-medium text-[var(--apple-bg)]'
                  : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              <span>V2</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTick();
                onOpenColophon();
              }}
              aria-label="Open craft colophon"
              className="type-footnote inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-[var(--apple-label-secondary)] transition-[background-color,color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] active:scale-[0.97] sm:min-h-[34px] sm:px-3"
            >
              <Info size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Colophon</span>
            </button>
          </div>
        </div>
      </div>
      <ResumeLightbox
        open={resumeLightboxOpen}
        onClose={() => setResumeLightboxOpen(false)}
      />
    </footer>
  );
}

