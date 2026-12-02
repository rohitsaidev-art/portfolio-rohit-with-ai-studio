import { useEffect, useState } from 'react';
import type { CaseStudyProject } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { playSuccessChime, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { AppleTooltip } from './AppleTooltip';
import { AnimatedCheckIcon } from './icons/AnimatedLucide';
import { LikeButton } from './LikeButton';
import { Link2, Mail, Share } from 'lucide-react';

interface CaseStudyShareBarProps {
  project: CaseStudyProject;
}

/**
 * Quiet, editorial end-of-case-study social sharing strip.
 * Positioned immediately after the final chapter so readers can share
 * naturally at peak-end without distracting from the reading flow.
 */
export function CaseStudyShareBar({ project }: CaseStudyShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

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
