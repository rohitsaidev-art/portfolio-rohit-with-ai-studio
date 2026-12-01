import type {
  StickyCurlSide,
  StickyFontPreset,
  StickyTextAlign,
  StickyVerticalAlign,
} from '../components/StickyNote';

/** Four most common classic Post-it note paper colors */
export type ClassicStickyColor = 'yellow' | 'pink' | 'blue' | 'green';

export type LegibleStickyFont =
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
    id: 'note-ananya',
    quote:
      'Turned our messy MVP into a calm flow in two weeks. Always my first call.',
    highlightPhrase: 'calm flow in two weeks',
    authorName: 'Ananya Verma',
    designation: 'Co-Founder, Kora',
    avatarUrl: '/src/assets/images/avatar_ananya_1796011867154.jpg',
    theme: 'yellow',
    fontPreset: 'patrick',
    fontSize: 16,
    lineHeight: 1.32,
    letterSpacing: 0,
    textAlign: 'left',
    verticalAlign: 'flex-start',
    footerAlign: 'left',
    padding: 20,
    curlSide: 'right',
    restCurl: 3.8,
    hoverCurl: 1.4,
    curlOpacity: 0.88,
    paperContrast: 1.28,
    restRotate: -3.0,
    hoverRotate: -0.6,
    width: 216,
    height: 200,
    ruledLines: false,
    paperGrain: true,
    glueBand: true,
    desktopAnchor: 'left',
    desktopOffsetPct: 0,
    desktopTopPx: 4,
    baseZ: 2,
    mobileAlign: 'start',
  },
  {
    id: 'note-karan',
    quote:
      "Catches the 2px detail everyone misses, then cuts an entire screen we didn't need.",
    highlightPhrase: 'cuts an entire screen',
    authorName: 'Karan Malhotra',
    designation: 'Lead UX Designer',
    avatarUrl: '/src/assets/images/avatar_karan_1796011867805.jpg',
    theme: 'pink',
    fontPreset: 'kalam',
    fontSize: 15,
    lineHeight: 1.35,
    letterSpacing: 0.01,
    textAlign: 'center',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 20,
    curlSide: 'right',
    restCurl: 0,
    hoverCurl: 0.9,
    curlOpacity: 0.78,
    paperContrast: 1.16,
    restRotate: 2.6,
    hoverRotate: 0.4,
    width: 212,
    height: 198,
    ruledLines: true,
    paperGrain: false,
    glueBand: false,
    desktopAnchor: 'left',
    desktopOffsetPct: 16.0,
    desktopTopPx: 126,
    baseZ: 5,
    mobileAlign: 'end',
  },
  {
    id: 'note-meera',
    quote: 'Tuned timing curves live with our engineers until it clicked.',
    authorName: 'Meera Nair',
    designation: 'Founder, Studio Loom',
    avatarUrl: '/src/assets/images/avatar_meera_1796011867644.jpg',
    theme: 'blue',
    fontPreset: 'handlee',
    fontSize: 17,
    lineHeight: 1.38,
    letterSpacing: 0.016,
    textAlign: 'center',
    verticalAlign: 'flex-start',
    footerAlign: 'center',
    padding: 18,
    curlSide: 'both',
    restCurl: 2.8,
    hoverCurl: 1.3,
    curlOpacity: 0.84,
    paperContrast: 1.26,
    restRotate: -2.0,
    hoverRotate: 0.5,
    width: 220,
    height: 200,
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
    id: 'note-siddharth',
    quote: 'One quick sketch untangled a week of overthinking.',
    highlightPhrase: 'untangled a week',
    authorName: 'Siddharth Rao',
    designation: 'Product Designer',
    avatarUrl: '/src/assets/images/avatar_siddharth_1796011868478.jpg',
    theme: 'green',
    fontPreset: 'caveat',
    fontSize: 22.5,
    lineHeight: 1.22,
    letterSpacing: 0.018,
    textAlign: 'center',
    verticalAlign: 'center',
    footerAlign: 'right',
    padding: 20,
    curlSide: 'left',
    restCurl: 0,
    hoverCurl: 0.95,
    curlOpacity: 0.78,
    paperContrast: 1.18,
    restRotate: 2.8,
    hoverRotate: 0.6,
    width: 208,
    height: 198,
    ruledLines: false,
    paperGrain: true,
    glueBand: true,
    desktopAnchor: 'left',
    desktopOffsetPct: 48.0,
    desktopTopPx: 128,
    baseZ: 5,
    mobileAlign: 'end',
  },
  {
    id: 'note-devika',
    quote:
      'Opens the inspector and designs in real constraints. Made our frontend twice as fast.',
    highlightPhrase: 'designs in real constraints',
    authorName: 'Devika Kulkarni',
    designation: 'Founder, Gridline',
    avatarUrl: '/src/assets/images/avatar_devika_1796011868878.jpg',
    theme: 'pink',
    fontPreset: 'shantell',
    fontSize: 13.5,
    lineHeight: 1.36,
    letterSpacing: 0.012,
    textAlign: 'left',
    verticalAlign: 'flex-start',
    footerAlign: 'center',
    padding: 20,
    curlSide: 'both',
    restCurl: 2.9,
    hoverCurl: 1.35,
    curlOpacity: 0.85,
    paperContrast: 1.28,
    restRotate: -2.4,
    hoverRotate: -0.4,
    width: 214,
    height: 200,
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
    id: 'note-rohan',
    quote: 'His prototypes ruin static slide decks, in the best way.',
    authorName: 'Rohan Deshmukh',
    designation: 'Interaction Designer',
    avatarUrl: '/src/assets/images/avatar_rohan_1796011868924.jpg',
    theme: 'yellow',
    fontPreset: 'patrick',
    fontSize: 18.5,
    lineHeight: 1.38,
    letterSpacing: 0.018,
    textAlign: 'left',
    verticalAlign: 'center',
    footerAlign: 'left',
    padding: 18,
    curlSide: 'both',
    restCurl: 2.8,
    hoverCurl: 1.25,
    curlOpacity: 0.84,
    paperContrast: 1.24,
    restRotate: 2.0,
    hoverRotate: -0.3,
    width: 220,
    height: 198,
    ruledLines: true,
    paperGrain: true,
    glueBand: false,
    desktopAnchor: 'right',
    desktopOffsetPct: 0,
    desktopTopPx: 124,
    baseZ: 5,
    mobileAlign: 'start',
  },
] as const;
