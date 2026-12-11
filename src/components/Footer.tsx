import { useState } from 'react';
import { motion } from 'motion/react';
import { SITE_CONFIG } from '../data/site';
import { playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { useResolvedTheme } from '../utils/useAppearance';
import { useSoundEnabled } from '../utils/useSoundEnabled';
import { Copier } from '../copier/Copier';
import { AppleTooltip } from './AppleTooltip';
import { CopyEmailButton } from './CopyEmailButton';
import { AnimatedFileTextIcon } from './icons/AnimatedLucide';
import { Info } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenColophon: () => void;
  onOpenResume: () => void;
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

function SocialLinksList({ className }: { className?: string }) {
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

export function Footer({ onNavigate, onOpenColophon, onOpenResume }: FooterProps) {
  const [, setCopied] = useState(false);
  const [resumeHovered, setResumeHovered] = useState(false);
  const resolvedTheme = useResolvedTheme();
  const soundEnabled = useSoundEnabled();

  const handleCopierCopied = (copiedValue: string) => {
    setCopied(true);
    showToast({ message: `Copied ${copiedValue}`, tone: 'success' });
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="overflow-x-clip bg-[var(--apple-bg-secondary)] print:hidden">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left Editorial Column: Identity, Navigation, Direct Contact */}
          <div className="flex flex-col justify-between gap-9 lg:col-span-7 lg:py-2">
            <div>
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="apple-link font-display text-[20px] font-semibold tracking-[-0.026em] text-[var(--apple-label-primary)] hover:opacity-75"
              >
                {SITE_CONFIG.name}
              </a>
              <p className="font-display mt-2 max-w-[40ch] text-[15.5px] font-normal leading-[1.48] tracking-[-0.012em] text-[var(--apple-label-secondary)]">
                {SITE_CONFIG.roleTitle}. {SITE_CONFIG.location}.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 border-t border-[var(--apple-separator-subtle)] pt-8 sm:grid-cols-12">
              {/* Site Navigation (including Contact & Design System) */}
              <div className="sm:col-span-5">
                <p className="type-caption text-[var(--apple-label-primary)]">
                  Explore
                </p>
                <ul className="type-footnote mt-3 flex flex-col gap-2.5 font-normal text-[var(--apple-label-secondary)]">
                  <li>
                    <a
                      href="/work"
                      onClick={(e) => handleLinkClick(e, '/work')}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      Work
                    </a>
                  </li>
                  <li>
                    <a
                      href="/about"
                      onClick={(e) => handleLinkClick(e, '/about')}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      About
                    </a>
                  </li>
                  <li>
                    <a
                      href="/play"
                      onClick={(e) => handleLinkClick(e, '/play')}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      Play
                    </a>
                  </li>
                  <li>
                    <a
                      href="/contact"
                      onClick={(e) => handleLinkClick(e, '/contact')}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      Contact
                    </a>
                  </li>
                  <li>
                    <a
                      href="/design-system"
                      onClick={(e) => handleLinkClick(e, '/design-system')}
                      className="apple-link cursor-pointer hover:text-[var(--apple-label-primary)]"
                    >
                      Design System
                    </a>
                  </li>
                </ul>
              </div>

              {/* Direct & Socials */}
              <div className="sm:col-span-7">
                <p className="type-caption text-[var(--apple-label-primary)]">
                  Connect
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <CopyEmailButton />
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
                </div>
              </div>
            </div>
          </div>

          {/* Right Tactile Desk Column: JB·01 Interactive 3D Copier */}
          <div className="flex flex-col items-center lg:col-span-5 lg:items-end">
            <div className="relative w-full max-w-[330px] sm:max-w-[350px]">
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 mb-[-44px] flex items-end justify-end gap-1.5 pr-5 select-none text-[var(--apple-label-tertiary)] opacity-85"
              >
                <p
                  style={{ fontFamily: '"Gochi Hand", cursive' }}
                  className="-rotate-2 text-[17px] leading-[1.05] tracking-[0.01em]"
                >
                  Click anywhere to copy my email
                </p>
                <svg
                  width="28"
                  height="24"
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
                label="Email"
                value={SITE_CONFIG.email}
                mark="JB·01 COPIER"
                theme={resolvedTheme}
                sound={soundEnabled}
                haptics={true}
                keepCopies={true}
                onCopy={handleCopierCopied}
              />
            </div>
          </div>
        </div>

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
    </footer>
  );
}

