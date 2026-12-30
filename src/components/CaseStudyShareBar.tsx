import { useEffect, useState } from 'react';
import type { CaseStudyProject } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { playSuccessChime, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { AppleTooltip } from './AppleTooltip';
import { AnimatedCheckIcon } from './icons/AnimatedLucide';
import { LikeButton } from './LikeButton';
import ArrowUpRight from 'kubai-icons-react/line/icons/arrow-up-right';
import Link2 from 'kubai-icons-react/line/icons/link';
import Mail from 'kubai-icons-react/line/icons/mail';
import Share from 'kubai-icons-react/line/icons/share';

interface CaseStudyShareBarProps {
  project: CaseStudyProject;
  onNavigate?: (path: string) => void;
}

/**
 * Quiet, editorial end-of-case-study social sharing strip.
 * Positioned immediately after the final chapter so readers can share
 * naturally at peak-end without distracting from the reading flow.
 */
export function CaseStudyShareBar({ project, onNavigate }: CaseStudyShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [ctaVariant, setCtaVariant] = useState<'V1' | 'V2' | 'V3' | 'V4'>('V1');
  const [canNativeShare, setCanNativeShare] = useState(false);

  const isBrandCtaStudy = project.slug === 'stallsync-brand';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      playSuccessChime();
      setEmailCopied(true);
      showToast({ message: `Copied ${SITE_CONFIG.email}`, tone: 'success' });
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      showToast({ message: SITE_CONFIG.email, tone: 'info' });
    }
  };

  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (onNavigate) {
      e.preventDefault();
      playTick();
      onNavigate('/contact');
    }
  };

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    );
  }, []);

  const canonicalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/work/${project.slug}`
      : `/work/${project.slug}`;

  const shareHeadline = `${project.title}: ${project.tagline}`;
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedText = encodeURIComponent(`${shareHeadline} by ${SITE_CONFIG.name}`);

  const xShareHref = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
  const linkedInShareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  const emailShareHref = `mailto:?subject=${encodeURIComponent(
    `${project.title} | Case Study by ${SITE_CONFIG.name}`,
  )}&body=${encodeURIComponent(
    `${project.title}\n${project.tagline}\n\n${canonicalUrl}`,
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      playSuccessChime();
      setCopied(true);
      showToast({ message: 'Case study link copied', tone: 'success' });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast({ message: 'Unable to copy link', tone: 'info' });
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    playTick();
    try {
      await navigator.share({
        title: `${project.title} | ${SITE_CONFIG.name}`,
        text: project.tagline,
        url: canonicalUrl,
      });
    } catch {
      // User cancelled native share sheet
    }
  };

  const iconButtonClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-[var(--apple-label-secondary)] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] active:scale-[0.95] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]';

  if (isBrandCtaStudy) {
    const shareUtilityControls = (
      <div className="flex flex-wrap items-center gap-1.5">
        <LikeButton
          id={`case-study:${project.slug}`}
          variant="inline"
          ariaLabel={`Like ${project.title} case study`}
        />
        <button
          type="button"
          onClick={handleCopyLink}
          aria-label={`Copy link to ${project.title}`}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3 text-[12px] font-medium tracking-[-0.01em] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color] duration-200 hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]"
        >
          {copied ? (
            <AnimatedCheckIcon size={12.5} strokeWidth={2} className="text-[var(--apple-blue)]" />
          ) : (
            <Link2 size={12.5} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{copied ? 'Copied' : 'Copy link'}</span>
        </button>
      </div>
    );

    const variantSwitcher = (
      <div
        role="group"
        aria-label="Case study CTA iterations"
        className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]/70 p-0.5"
      >
        {(['V1', 'V2', 'V3', 'V4'] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => {
              playTick();
              setCtaVariant(v);
            }}
            aria-pressed={ctaVariant === v}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
              ctaVariant === v
                ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    );

    return (
      <div className="mt-14 print:hidden">
        <aside
          aria-label={`Reach out or share ${project.title} case study`}
          className="rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:px-7 sm:py-6"
        >
          {ctaVariant === 'V1' && (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-display text-[16.5px] font-medium tracking-[-0.015em] text-[var(--apple-label-primary)]">
                  Hiring or building a brand?
                </p>
                <p className="type-footnote mt-0.5 font-normal text-[var(--apple-label-secondary)]">
                  Open to full-time roles and select freelance engagements.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/contact"
                  onClick={handleContactClick}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--apple-blue-fill)] px-4 text-[13px] font-medium tracking-[-0.01em] text-white transition-opacity duration-200 hover:opacity-90"
                >
                  <span>Get in touch</span>
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3.5 text-[12.5px] font-medium text-[var(--apple-label-primary)] transition-colors hover:bg-[var(--apple-control-hover)]"
                >
                  <Mail size={13.5} strokeWidth={1.75} aria-hidden="true" />
                  <span>{emailCopied ? 'Copied' : 'Say hi'}</span>
                </button>
                <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[var(--apple-separator)]" />
                {shareUtilityControls}
              </div>
            </div>
          )}

          {ctaVariant === 'V2' && (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-display text-[16.5px] font-medium tracking-[-0.015em] text-[var(--apple-label-primary)]">
                  Want to work together?
                </p>
                <p className="type-footnote mt-0.5 font-normal text-[var(--apple-label-secondary)]">
                  Available for product &amp; brand roles, or freelance sprints.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/contact"
                  onClick={handleContactClick}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--apple-label-primary)] px-4 text-[13px] font-medium tracking-[-0.01em] text-[var(--apple-bg)] transition-opacity duration-200 hover:opacity-85"
                >
                  <span>Hire or collaborate</span>
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                </a>
                {shareUtilityControls}
              </div>
            </div>
          )}

          {ctaVariant === 'V3' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-display text-[17px] font-medium tracking-[-0.015em] text-[var(--apple-label-primary)]">
                    Like this direction? Let’s build something together.
                  </p>
                  <p className="type-footnote mt-0.5 font-normal text-[var(--apple-label-secondary)]">
                    Reach out for full-time design roles or brand &amp; product commissions.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href="/contact"
                    onClick={handleContactClick}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--apple-blue-fill)] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
                  >
                    <span>Start a conversation</span>
                    <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3.5 text-[12.5px] font-medium text-[var(--apple-label-primary)] transition-colors hover:bg-[var(--apple-control-hover)]"
                  >
                    <span>{emailCopied ? 'Copied email' : 'Copy email'}</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--apple-separator-subtle)] pt-3">
                <span className="text-[12px] text-[var(--apple-label-tertiary)]">
                  Or appreciate &amp; share this study
                </span>
                <div className="flex items-center gap-1.5">
                  {shareUtilityControls}
                  <AppleTooltip label="Share on X" placement="top">
                    <a
                      href={xShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playTick()}
                      aria-label={`Share ${project.title} on X`}
                      className={iconButtonClass}
                    >
                      <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                  </AppleTooltip>
                </div>
              </div>
            </div>
          )}

          {ctaVariant === 'V4' && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14.5px] font-medium tracking-[-0.01em] text-[var(--apple-label-primary)]">
                Open to full-time roles &amp; brand collaborations.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/contact"
                  onClick={handleContactClick}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--apple-blue-fill)] px-3.5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90"
                >
                  <span>Reach out</span>
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </a>
                {shareUtilityControls}
              </div>
            </div>
          )}
        </aside>

        <div className="mt-2.5 flex items-center justify-end gap-2.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
            {ctaVariant === 'V1'
              ? 'Primary Contact + Utility'
              : ctaVariant === 'V2'
                ? 'Dual-Intent Split'
                : ctaVariant === 'V3'
                  ? 'Two-Row Editorial'
                  : 'Minimal Single Strip'}
          </span>
          {variantSwitcher}
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label={`Appreciate and share ${project.title} case study`}
      className="mt-14 flex flex-col gap-5 rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6 print:hidden"
    >
      <div className="min-w-0">
        <p className="font-display text-[16px] font-medium tracking-[-0.014em] text-[var(--apple-label-primary)]">
          Enjoyed reading this case study?
        </p>
        <p className="type-footnote mt-0.5 font-normal text-[var(--apple-label-secondary)]">
          Tap to appreciate or share it with your team.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <LikeButton
          id={`case-study:${project.slug}`}
          variant="inline"
          ariaLabel={`Like ${project.title} case study`}
          className="mr-1"
        />

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label={`Copy link to ${project.title}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-3.5 text-[12.5px] font-medium tracking-[-0.01em] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]"
        >
          {copied ? (
            <>
              <AnimatedCheckIcon
                size={13.5}
                strokeWidth={2}
                className="text-[var(--apple-blue)]"
              />
              <span className="text-[var(--apple-label-primary)]">Copied</span>
            </>
          ) : (
            <>
              <Link2 size={13.5} strokeWidth={1.75} aria-hidden="true" />
              <span>Copy link</span>
            </>
          )}
        </button>

        <AppleTooltip label="Share on X" placement="top">
          <a
            href={xShareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTick()}
            aria-label={`Share ${project.title} on X`}
            className={iconButtonClass}
          >
            <svg
              width={14}
              height={14}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </AppleTooltip>

        <AppleTooltip label="Share on LinkedIn" placement="top">
          <a
            href={linkedInShareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playTick()}
            aria-label={`Share ${project.title} on LinkedIn`}
            className={iconButtonClass}
          >
            <svg
              width={15}
              height={15}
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
          </a>
        </AppleTooltip>

        <AppleTooltip label="Share via Email" placement="top">
          <a
            href={emailShareHref}
            onClick={() => playTick()}
            aria-label={`Share ${project.title} via email`}
            className={iconButtonClass}
          >
            <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </AppleTooltip>

        {canNativeShare && (
          <AppleTooltip label="More share options" placement="top">
            <button
              type="button"
              onClick={handleNativeShare}
              aria-label={`Share ${project.title} using system share sheet`}
              className={iconButtonClass}
            >
              <Share size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </AppleTooltip>
        )}
      </div>
    </aside>
  );
}
