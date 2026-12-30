import { useCallback, useEffect, useMemo, useState } from 'react';
import { InteractiveBook } from '../book/InteractiveBook';
import {
  DEFAULT_BOOK_CUSTOMIZATION,
  generatePlaceholderBookAssets,
  type BookCustomizationConfig,
  type BookPage1ArtworkMode,
  type GeneratedBookAssets,
} from '../book/placeholderAssets';
import { SITE_CONFIG } from '../data/site';
import { playSuccessChime } from '../utils/soundEngine';

export interface AboutJournalBookProps {
  collapsedWidth?: number;
  collapsedHeight?: number;
  caption?: string;
  customization?: Partial<BookCustomizationConfig>;
  page1ArtworkMode?: BookPage1ArtworkMode;
  sectionRef?: React.RefObject<HTMLElement | null>;
  restPeek?: number;
  levitate?: boolean;
  stickerDelayMs?: number;
  onBookReady?: () => void;
  onBookClosed?: () => void;
}

export function AboutJournalBook({
  collapsedWidth,
  collapsedHeight,
  caption = 'Click to know more about me',
  customization,
  page1ArtworkMode = 'painted',
  sectionRef,
  restPeek = 0,
  levitate = false,
  stickerDelayMs,
  onBookReady,
  onBookClosed,
}: AboutJournalBookProps) {
  const [assets, setAssets] = useState<GeneratedBookAssets | null>(null);

  const mergedConfig = useMemo<BookCustomizationConfig>(() => {
    const firstName = SITE_CONFIG.name.split(' ')[0] || 'Rohit';
    return {
      ...DEFAULT_BOOK_CUSTOMIZATION,
      stickerName: firstName,
      backImprint: `${SITE_CONFIG.name.toUpperCase()} · FIELD JOURNAL`,
      ...customization,
    };
  }, [customization]);

  const resolvedWidth = collapsedWidth ?? mergedConfig.collapsedWidth ?? 260;
  const resolvedHeight =
    collapsedHeight ?? Math.round(resolvedWidth * (4 / 3));

  const configSignature = useMemo(
    () => JSON.stringify(mergedConfig),
    [mergedConfig],
  );

  useEffect(() => {
    let active = true;
    let built = false;
    let artworkImg: HTMLImageElement | null = null;

    const loadArtwork = () =>
      new Promise<HTMLImageElement | null>((resolve) => {
        if (typeof Image === 'undefined') {
          resolve(null);
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = '/images/journal-watercolor.jpg';
      });

    const buildAssets = () => {
      if (!active || built) return;
      built = true;
      const githubHref =
        SITE_CONFIG.socials.find((s) =>
          s.label.toLowerCase().includes('github'),
        )?.href ?? 'https://github.com';
      setAssets(
        generatePlaceholderBookAssets({
          ...mergedConfig,
          email: SITE_CONFIG.email,
          githubHref,
          page1Artwork: artworkImg,
          page1ArtworkMode,
        }),
      );
    };

    const fontsApi = typeof document !== 'undefined' ? document.fonts : null;
    const artworkPromise = loadArtwork().then((img) => {
      artworkImg = img;
    });

    const fallbackTimer = window.setTimeout(buildAssets, 700);
    Promise.allSettled([
      artworkPromise,
      ...(fontsApi
        ? [
            fontsApi.load('400 48px "Gochi Hand"'),
            fontsApi.load('400 48px "Newsreader"'),
            fontsApi.ready,
          ]
        : []),
    ]).then(() => {
      window.clearTimeout(fallbackTimer);
      buildAssets();
    });

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, [configSignature, mergedConfig, page1ArtworkMode]);

  const handleEmailCopied = useCallback(() => {
    playSuccessChime();
  }, []);

  const showDefaultHandwrittenNote = caption === 'Click to know more about me';

  return (
    <div className="relative flex flex-col items-center justify-center sm:flex-row sm:items-center print:hidden">
      <div
        className="relative flex shrink-0 items-center justify-center"
        style={{
          minWidth: resolvedWidth + 48,
          minHeight: resolvedHeight + 40,
        }}
      >
        {assets ? (
          <InteractiveBook
            collapsedWidth={resolvedWidth}
            collapsedHeight={resolvedHeight}
            sidesSpread={assets.sidesSpread}
            sidesSingle={assets.sidesSingle}
            backCover={assets.backCover}
            coverBare={assets.coverBare}
            coverSticker={assets.coverSticker}
            hotspots={assets.hotspots}
            pageWidth={assets.pageWidth}
            pageHeight={assets.pageHeight}
            glossAlpha={assets.glossAlpha}
            emailToCopy={SITE_CONFIG.email}
            stickerAlt={`Hello, my name is ${mergedConfig.stickerName}`}
            onEmailCopied={handleEmailCopied}
            sectionRef={sectionRef}
            restPeek={restPeek}
            levitate={levitate}
            stickerDelayMs={stickerDelayMs}
            onBookReady={onBookReady}
            onBookClosed={onBookClosed}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{ width: resolvedWidth, height: resolvedHeight }}
          />
        )}
      </div>

      {caption && (
        <div
          aria-hidden="true"
          className="pointer-events-none mt-1 flex items-end gap-1 select-none text-[var(--apple-label-tertiary)] opacity-80 sm:ml-2 sm:-mt-36"
        >
          {/* Compact hand-drawn arc arrow pointing diagonally down-left directly at the book */}
          <svg
            width="34"
            height="28"
            viewBox="0 0 34 28"
            fill="none"
            className="hidden shrink-0 translate-y-2 sm:block"
          >
            <path
              d="M31 6.5C20 4.5 11.5 10 5 22"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M3 16.5L4.8 22.8L10.5 19.6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <p
            style={{ fontFamily: '"Gochi Hand", cursive' }}
            className="text-center text-[16.5px] leading-[1.12] tracking-[0.01em] sm:text-left sm:text-[17.5px]"
          >
            {showDefaultHandwrittenNote ? (
              <>
                Click to know
                <br />
                more about me
              </>
            ) : (
              caption
            )}
          </p>
        </div>
      )}
    </div>
  );
}
