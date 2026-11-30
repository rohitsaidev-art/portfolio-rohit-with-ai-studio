import type {
  StickyCurlSide,
  StickyFontPreset,
  StickyThemeId,
} from '../components/StickyNote';

export interface StickyWallTestimonial {
  id: string;
  quote: string;
  authorName: string;
  designation: string;
  /** Local placeholder portrait — replace with real photo path when ready */
  avatarUrl: string;
  /** Sticky paper visual personality */
  theme: Exclude<StickyThemeId, 'custom'>;
  fontPreset: StickyFontPreset;
  fontSize: number;
  lineHeight: number;
  curlSide: StickyCurlSide;
  /** 0 = flat/unrolled at rest; 2.4 = gentle curl; 3.8–4.4 = visibly rolled corner at rest */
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
  /**
   * Organic non-grid desktop placement inside the wall canvas.
   * Left-anchored notes use desktopLeftPct; right-anchored notes use desktopRightPct
   * so nothing ever clips or overhangs across desktop widths.
   */
  desktopAnchor: 'left' | 'right';
  desktopOffsetPct: number;
  desktopTopPx: number;
  /** Gentle stacking order at rest */
  baseZ: number;
  /** Organic alignment on narrow mobile screens */
  mobileAlign: 'start' | 'center' | 'end';
}

/**
 * Organic wall notes from colleagues, friends, designers, and founders.
 * Uncategorized by design — reads like real notes left on a studio windowsill.
 * Replace placeholder avatars (/assets/avatars/avatar-01.svg .. 07.svg) and quotes anytime.
 */
export const STICKY_WALL_TESTIMONIALS: readonly StickyWallTestimonial[] = [
  {
    id: 'note-ananya',
    quote:
      'Dropped into a half-baked MVP and somehow turned our mess of screens into something calm in two weeks. Still my first call when a flow feels stuck.',
    authorName: 'Ananya Verma',
    designation: 'Co-Founder, Kora Health',
    avatarUrl: '/assets/avatars/avatar-01.svg',
    theme: 'yellow',
    fontPreset: 'gochi',
    fontSize: 16.5,
    lineHeight: 1.32,
    curlSide: 'right',
    restCurl: 4.1,
    hoverCurl: 1.42,
    curlOpacity: 0.88,
    paperContrast: 1.32,
    restRotate: -3.4,
    hoverRotate: -0.6,
    width: 266,
    height: 268,
    ruledLines: false,
    paperGrain: true,
    glueBand: true,
    desktopAnchor: 'left',
    desktopOffsetPct: 0.5,
    desktopTopPx: 14,
    baseZ: 2,
    mobileAlign: 'start',
  },
  {
    id: 'note-karan',
    quote:
      "You catch the 2px detail nobody else notices, then argue just as hard to cut an entire screen we didn't need. Rare combo.",
    authorName: 'Karan Malhotra',
    designation: 'Lead UX Designer',
    avatarUrl: '/assets/avatars/avatar-02.svg',
    theme: 'pink',
    fontPreset: 'patrick',
    fontSize: 16.5,
    lineHeight: 1.32,
    curlSide: 'right',
    restCurl: 0,
    hoverCurl: 0.9,
    curlOpacity: 0.78,
    paperContrast: 1.15,
    restRotate: 2.5,
    hoverRotate: 0.4,
    width: 254,
    height: 256,
    ruledLines: true,
    paperGrain: false,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 22.8,
    desktopTopPx: 92,
    baseZ: 3,
    mobileAlign: 'end',
  },
  {
    id: 'note-meera',
    quote:
      'Working with you never felt like a handoff. You sat with our engineers, tuned the timing curves live, and cared until it felt right.',
    authorName: 'Meera Nair',
    designation: 'Founder, Studio Loom',
    avatarUrl: '/assets/avatars/avatar-03.svg',
    theme: 'blue',
    fontPreset: 'kalam',
    fontSize: 15.5,
    lineHeight: 1.36,
    curlSide: 'left',
    restCurl: 4.0,
    hoverCurl: 1.38,
    curlOpacity: 0.86,
    paperContrast: 1.3,
    restRotate: -2.1,
    hoverRotate: 0.5,
    width: 268,
    height: 264,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 50.5,
    desktopTopPx: 4,
    baseZ: 2,
    mobileAlign: 'start',
  },
  {
    id: 'note-siddharth',
    quote:
      'Still remember late critiques where one quick sketch from you untangled a whole week of overthinking. Keep making things feel effortless.',
    authorName: 'Siddharth Rao',
    designation: 'Product Designer',
    avatarUrl: '/assets/avatars/avatar-04.svg',
    theme: 'orange',
    fontPreset: 'handlee',
    fontSize: 15.5,
    lineHeight: 1.36,
    curlSide: 'left',
    restCurl: 0,
    hoverCurl: 0.9,
    curlOpacity: 0.76,
    paperContrast: 1.15,
    restRotate: 3.6,
    hoverRotate: 0.8,
    width: 256,
    height: 262,
    ruledLines: false,
    paperGrain: false,
    glueBand: true,
    desktopAnchor: 'right',
    desktopOffsetPct: 0.5,
    desktopTopPx: 96,
    baseZ: 4,
    mobileAlign: 'end',
  },
  {
    id: 'note-devika',
    quote:
      'Rare to meet a designer who actually opens the browser inspector and talks in real constraints. Made our frontend team twice as fast.',
    authorName: 'Devika Kulkarni',
    designation: 'Co-Founder, Gridline',
    avatarUrl: '/assets/avatars/avatar-05.svg',
    theme: 'mint',
    fontPreset: 'caveat',
    fontSize: 19,
    lineHeight: 1.22,
    curlSide: 'left',
    restCurl: 4.2,
    hoverCurl: 1.44,
    curlOpacity: 0.88,
    paperContrast: 1.32,
    restRotate: 2.2,
    hoverRotate: -0.4,
    width: 266,
    height: 264,
    ruledLines: false,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 4.5,
    desktopTopPx: 332,
    baseZ: 3,
    mobileAlign: 'center',
  },
  {
    id: 'note-rohan',
    quote:
      'Your prototypes ruin static decks for everyone else in the room, in the best way. Nobody leaves a review unsure how it should feel.',
    authorName: 'Rohan Deshmukh',
    designation: 'Interaction Designer',
    avatarUrl: '/assets/avatars/avatar-06.svg',
    theme: 'lavender',
    fontPreset: 'shantell',
    fontSize: 14.5,
    lineHeight: 1.42,
    curlSide: 'both',
    restCurl: 2.8,
    hoverCurl: 1.25,
    curlOpacity: 0.8,
    paperContrast: 1.25,
    restRotate: -2.9,
    hoverRotate: -0.3,
    width: 270,
    height: 266,
    ruledLines: true,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 37.2,
    desktopTopPx: 392,
    baseZ: 4,
    mobileAlign: 'start',
  },
  {
    id: 'note-nikhil',
    quote:
      "Zero ego, ridiculously sharp eye, and always honest when an idea isn't working yet. Really glad our paths crossed early.",
    authorName: 'Nikhil Kapoor',
    designation: 'Founder, Verve Labs',
    avatarUrl: '/assets/avatars/avatar-07.svg',
    theme: 'cream',
    fontPreset: 'comingsoon',
    fontSize: 14.5,
    lineHeight: 1.44,
    curlSide: 'right',
    restCurl: 3.9,
    hoverCurl: 1.36,
    curlOpacity: 0.86,
    paperContrast: 1.32,
    restRotate: -1.6,
    hoverRotate: 0.9,
    width: 262,
    height: 264,
    ruledLines: false,
    paperGrain: true,
    glueBand: true,
    desktopAnchor: 'right',
    desktopOffsetPct: 4.5,
    desktopTopPx: 382,
    baseZ: 3,
    mobileAlign: 'end',
  },
] as const;
