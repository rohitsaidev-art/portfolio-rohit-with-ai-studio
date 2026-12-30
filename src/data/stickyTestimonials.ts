import type {
  StickyCurlSide,
  StickyFontPreset,
  StickyTextAlign,
  StickyVerticalAlign,
} from '../components/StickyNote';
import { COLLABORATORS_DATABASE } from './collaborators';

/** Four most common classic Post-it note paper colors */
export type ClassicStickyColor = 'yellow' | 'pink' | 'blue' | 'green';

export type LegibleStickyFont =
  | 'gochi'
  | 'caveat'
  | 'kalam'
  | 'patrick'
  | 'handlee'
  | 'shantell';

export interface StickyWallTestimonial {
  id: string;
  quote: string;
  /** Short phrase inside quote highlighted with a soft translucent marker swipe */
  highlightPhrase?: string;
  authorName: string;
  designation: string;
  avatarUrl: string;
  /** Four classic Post-it note paper colors */
  theme: ClassicStickyColor;
  fontPreset: Extract<StickyFontPreset, LegibleStickyFont>;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: Exclude<StickyTextAlign, 'right'>;
  verticalAlign: Exclude<StickyVerticalAlign, 'flex-end'>;
  footerAlign: 'left' | 'center' | 'right';
  padding: number;
  curlSide: StickyCurlSide;
  /** 0 = flat/unrolled at rest; 3.2-4.2 = visibly rolled corner at rest */
  restCurl: number;
  hoverCurl: number;
  curlOpacity: number;
  paperContrast: number;
  restRotate: number;
  hoverRotate: number;
  width: number;
  height: number;
  ruledLines: boolean;
  paperGrain: boolean;
  glueBand: boolean;
  desktopAnchor: 'left' | 'right';
  desktopOffsetPct: number;
  desktopTopPx: number;
  baseZ: number;
  mobileAlign: 'start' | 'center' | 'end';
}

/**
 * Tight, authentic wall notes from founders, designers, and collaborators.
 * Uses the four classic Post-it colors (yellow, pink, blue, green) clustered
 * closely together with natural alignment, font-size, and spacing variety.
 */
export const STICKY_WALL_TESTIMONIALS: readonly StickyWallTestimonial[] = [
  {
    id: 'note-milan',
    quote: COLLABORATORS_DATABASE[0].quote,
    highlightPhrase: COLLABORATORS_DATABASE[0].highlightPhrase,
    authorName: COLLABORATORS_DATABASE[0].name,
    designation: COLLABORATORS_DATABASE[0].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[0].avatarUrl ?? '',
    theme: 'yellow',
    fontPreset: 'gochi',
    fontSize: 15.5,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'flex-start',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'right',
    restCurl: 3.4,
    hoverCurl: 1.4,
    curlOpacity: 0.84,
    paperContrast: 1.2,
    restRotate: -3.0,
    hoverRotate: -0.6,
    width: 248,
    height: 226,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 0,
    desktopTopPx: 4,
    baseZ: 2,
    mobileAlign: 'start',
  },
  {
    id: 'note-tanya',
    quote: COLLABORATORS_DATABASE[1].quote,
    highlightPhrase: COLLABORATORS_DATABASE[1].highlightPhrase,
    authorName: COLLABORATORS_DATABASE[1].name,
    designation: COLLABORATORS_DATABASE[1].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[1].avatarUrl ?? '',
    theme: 'pink',
    fontPreset: 'gochi',
    fontSize: 15.5,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'right',
    restCurl: 0,
    hoverCurl: 0.9,
    curlOpacity: 0.78,
    paperContrast: 1.16,
    restRotate: 2.6,
    hoverRotate: 0.4,
    width: 246,
    height: 224,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 15.6,
    desktopTopPx: 144,
    baseZ: 5,
    mobileAlign: 'end',
  },
  {
    id: 'note-simran',
    quote: COLLABORATORS_DATABASE[4].quote,
    authorName: COLLABORATORS_DATABASE[4].name,
    designation: COLLABORATORS_DATABASE[4].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[4].avatarUrl ?? '',
    theme: 'blue',
    fontPreset: 'gochi',
    fontSize: 15.5,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'both',
    restCurl: 2.6,
    hoverCurl: 1.3,
    curlOpacity: 0.84,
    paperContrast: 1.22,
    restRotate: -2.0,
    hoverRotate: 0.5,
    width: 250,
    height: 226,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 31.6,
    desktopTopPx: 2,
    baseZ: 3,
    mobileAlign: 'start',
  },
  {
    id: 'note-kalyan',
    quote: COLLABORATORS_DATABASE[2].quote,
    highlightPhrase: COLLABORATORS_DATABASE[2].highlightPhrase,
    authorName: COLLABORATORS_DATABASE[2].name,
    designation: COLLABORATORS_DATABASE[2].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[2].avatarUrl ?? '',
    theme: 'yellow',
    fontPreset: 'gochi',
    fontSize: 16,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'left',
    restCurl: 0,
    hoverCurl: 0.95,
    curlOpacity: 0.78,
    paperContrast: 1.18,
    restRotate: 2.8,
    hoverRotate: 0.6,
    width: 244,
    height: 224,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 47.4,
    desktopTopPx: 146,
    baseZ: 5,
    mobileAlign: 'end',
  },
  {
    id: 'note-achyuth',
    quote: COLLABORATORS_DATABASE[3].quote,
    highlightPhrase: COLLABORATORS_DATABASE[3].highlightPhrase,
    authorName: COLLABORATORS_DATABASE[3].name,
    designation: COLLABORATORS_DATABASE[3].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[3].avatarUrl ?? '',
    theme: 'pink',
    fontPreset: 'gochi',
    fontSize: 15,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'flex-start',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'both',
    restCurl: 2.8,
    hoverCurl: 1.35,
    curlOpacity: 0.85,
    paperContrast: 1.22,
    restRotate: -2.4,
    hoverRotate: -0.4,
    width: 248,
    height: 226,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'right',
    desktopOffsetPct: 15.8,
    desktopTopPx: 4,
    baseZ: 3,
    mobileAlign: 'center',
  },
  {
    id: 'note-bhaskar',
    quote: COLLABORATORS_DATABASE[5].quote,
    authorName: COLLABORATORS_DATABASE[5].name,
    designation: COLLABORATORS_DATABASE[5].roleLine,
    avatarUrl: COLLABORATORS_DATABASE[5].avatarUrl ?? '',
    theme: 'blue',
    fontPreset: 'gochi',
    fontSize: 16,
    lineHeight: 1.44,
    letterSpacing: 0.015,
    textAlign: 'left',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 26,
    curlSide: 'both',
    restCurl: 2.6,
    hoverCurl: 1.25,
    curlOpacity: 0.84,
    paperContrast: 1.2,
    restRotate: 2.0,
    hoverRotate: -0.3,
    width: 248,
    height: 224,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'right',
    desktopOffsetPct: 0,
    desktopTopPx: 142,
    baseZ: 5,
    mobileAlign: 'start',
  },
] as const;
