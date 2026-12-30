import type { CaseStudyProject } from './projects';

export interface BrandV2ChapterItem {
  id: string;
  number: string;
  label: string;
}

/**
 * Distinct attributes for every visual plate:
 * - caption: concise 2-4 word contextual label for hover & mobile footer (never truncated)
 * - alt: rich, descriptive text for screen readers and assistive tech
 * - ariaLabel: interactive control label when inspecting in fullscreen lightbox
 */
export interface BrandVisualAsset {
  id: string;
  src: string;
  caption: string;
  alt: string;
  ariaLabel: string;
  width: number;
  height: number;
  bgTone?: string;
}

export interface BrandPaletteSwatch {
  name: string;
  role: string;
  hex: string;
  rgb: string;
  hsl: string;
  textColor: string;
  colClass: string;
  heightClass: string;
}

export const STALLSYNC_BRAND_V2_CHAPTERS: BrandV2ChapterItem[] = [
  { id: 'overview', number: '01', label: 'Overview' },
  { id: 'logo-system', number: '02', label: 'Logo & Concept' },
  { id: 'identity', number: '03', label: 'Identity System' },
  { id: 'digital', number: '04', label: 'Digital & Festive' },
  { id: 'physical', number: '05', label: 'Print & Merch' },
  { id: 'outcome', number: '06', label: 'Outcome' },
];

export const STALLSYNC_V2_META = {
  slug: 'stallsync-brand-v2',
  eyebrow: 'StallSync · Brand Identity · 2026',
  title: 'Visual Identity for StallSync',
  subtitle:
    'Brand identity and visual system for a pop-up market platform connecting event organizers and independent makers.',
  role: ['Lead Designer', '2026'],
  scope: ['Brand Identity', 'Visual System', 'Merchandise'],
  industry: ['Pop-up Events', 'Maker Commerce'],
  cover: {
    id: 'v2-hero',
    src: '/src/assets/images/stallsync-brand-hero.jpg',
    caption: 'Campaign photography',
    alt: 'Artisan ceramicist smiling with a visitor across handcrafted pottery under a sunlit outdoor market canopy with the StallSync tagline Discover events where your brand belongs',
    ariaLabel: 'Inspect StallSync campaign photograph fullscreen',
    width: 4096,
    height: 2300,
    bgTone: '#e8e2d5',
  } satisfies BrandVisualAsset,
};

export const STALLSYNC_V2_OVERVIEW = {
  heading: 'Overview',
  paragraphs: [
    'StallSync connects independent vendors with local pop-up markets and weekend fairs. The product handles booth booking and floor plans, so the brand needed to feel grounded for makers selling handmade goods outdoors.',
    'The visual system pairs natural daylight photography and warm paper tones with a geometric mark drawn from two people meeting.',
  ],
};

export const STALLSYNC_V2_LOGO_SYSTEM = {
  heading: 'Logo & Concept',
  conceptIntro:
    'A vendor and an organizer sit on opposite sides of every market. The mark pairs a tilted diamond for the vendor and a circle for the organizer, joined by twin curves that form a Namaste gesture and repeat into a stall awning.',
  lockupsIntro:
    'Once the mark stayed legible down to 16px, the wordmark and symbol were set across light Cream stock and Forest Green backgrounds.',
  rejectedArchiveNote:
    '[Rejected logo iterations and early sketchbook explorations will be added here.]',
};

export const STALLSYNC_V2_IDENTITY = {
  colorHeading: 'Color System',
  colorIntro:
    'StallSync shows up outdoors at weekend markets, so the palette leads with warm Cream and Off White paper tones anchored by deep Forest Green.',
  typographyHeading: 'Typography',
  typographyIntro:
    'Plus Jakarta Sans works well for large display headlines while keeping Indian Rupee pricing and dense booth tables easy to scan.',
  patternHeading: 'Brand Patterns',
  patternIntro:
    'Repeating the mark curve and diamond dot wraps booth backdrops and event signage in a recognizable StallSync pattern.',
};

export const STALLSYNC_V2_DIGITAL = {
  heading: 'Digital Applications',
  intro:
    'Every digital touchpoint tests the same silhouette under tight crops, from 16px browser tabs and mobile app drawers to lock-screen booking alerts.',
  festiveHeading: 'Festive Icon Series',
  festiveIntro:
    'Pop-up markets peak around seasonal celebrations, so the core mark stays fixed while surrounding textures adapt for major Indian and holiday festivals.',
};

export const STALLSYNC_V2_PHYSICAL = {
  heading: 'Merchandise & Print',
  intro:
    'On event grounds, organizers and vendors carry the identity on washed cotton twill caps, pattern-printed canvas tote bags, and linen-stock visiting cards beside printed floor plans.',
};

export const STALLSYNC_V2_PALETTE: BrandPaletteSwatch[] = [
  {
    name: 'Forest Green',
    role: 'Primary Ink & Canopy',
    hex: '#0F3D2E',
    rgb: '15, 61, 46',
    hsl: '160 / 61 / 15',
    textColor: '#FAFAF7',
    colClass: 'col-span-2 sm:col-span-6',
    heightClass: 'h-[96px] sm:h-[264px]',
  },
  {
    name: 'Leaf Green',
    role: 'Interactive Accent',
    hex: '#2E7D56',
    rgb: '46, 125, 86',
    hsl: '150 / 46 / 34',
    textColor: '#FAFAF7',
    colClass: 'col-span-1 sm:col-span-3',
    heightClass: 'h-[88px] sm:h-[264px]',
  },
  {
    name: 'Fresh Sage',
    role: 'Soft Foliage',
    hex: '#9DBF9A',
    rgb: '157, 191, 154',
    hsl: '115 / 22 / 68',
    textColor: '#0F3D2E',
    colClass: 'col-span-1 sm:col-span-3',
    heightClass: 'h-[88px] sm:h-[264px]',
  },
  {
    name: 'Cream',
    role: 'Warm Canvas',
    hex: '#F6F2E8',
    rgb: '246, 242, 232',
    hsl: '43 / 44 / 94',
    textColor: '#0F3D2E',
    colClass: 'col-span-1 sm:col-span-4',
    heightClass: 'h-[88px] sm:h-[236px]',
  },
  {
    name: 'Off White',
    role: 'Editorial Paper',
    hex: '#FAFAF7',
    rgb: '250, 250, 247',
    hsl: '60 / 23 / 97',
    textColor: '#0F3D2E',
    colClass: 'col-span-1 sm:col-span-8',
    heightClass: 'h-[88px] sm:h-[236px]',
  },
];

export const STALLSYNC_V2_ASSETS = {
  conceptReveal: {
    id: 'v2-concept-reveal',
    src: '/src/assets/images/stallsync-logo-concept-reveal-v6.jpg',
    caption: 'Logo concept breakdown',
    alt: 'Four-stage diagrammatic reveal showing how a tilted diamond (Vendor) and circle (Organizer) unite with twin sweeping curves to form Namaste hands on a warm Cream canvas',
    ariaLabel: 'Inspect StallSync logo concept diagram fullscreen',
    width: 4982,
    height: 2500,
    bgTone: '#fafaf8',
  } satisfies BrandVisualAsset,

  logoGrid: {
    id: 'v2-logo-grid',
    src: '/src/assets/images/stallsync-logo-grid.png',
    caption: 'Construction grid',
    alt: 'Technical construction diagram of the StallSync mark showing circular tangent arcs, 45 degree angles, and 1x to 2x spine proportions',
    ariaLabel: 'Inspect StallSync geometric construction grid fullscreen',
    width: 2048,
    height: 2048,
    bgTone: '#f5f6f4',
  } satisfies BrandVisualAsset,

  vectorMotionGif: {
    id: 'v2-vector-gif',
    src: '/src/assets/images/stallsync-vector-logo.gif',
    caption: 'Mark motion study',
    alt: 'Animated loop cycling the StallSync emblem across positive, negative, and monochromatic surface combinations',
    ariaLabel: 'Inspect animated StallSync vector mark study fullscreen',
    width: 2000,
    height: 2000,
    bgTone: '#f6f2e8',
  } satisfies BrandVisualAsset,

  lockupMatrix: {
    id: 'v2-lockup-matrix',
    src: '/src/assets/images/stallsync-logo-lockups.png',
    caption: 'Five-color lockups',
    alt: 'All five official horizontal lockup pairings tested across Forest Green, Leaf Green, Fresh Sage, Cream, and Off White substrates',
    ariaLabel: 'Inspect five-color StallSync lockup matrix fullscreen',
    width: 4800,
    height: 2640,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  lockupPrimary: {
    id: 'v2-lockup-primary',
    src: '/src/assets/images/stallsync-logo-bento-primary.jpg',
    caption: 'Dark surface lockup',
    alt: 'StallSync horizontal symbol and wordmark rendered in Off White on a deep Forest Green field',
    ariaLabel: 'Inspect dark Forest Green logo lockup fullscreen',
    width: 2000,
    height: 1200,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  lockupAlt: {
    id: 'v2-lockup-alt',
    src: '/src/assets/images/stallsync-logo-bento-alt-v2.jpg',
    caption: 'Light surface lockup',
    alt: 'StallSync horizontal logo rendered in Forest Green ink over warm Cream stock',
    ariaLabel: 'Inspect light Cream surface logo lockup fullscreen',
    width: 2000,
    height: 1200,
    bgTone: '#f6f2e7',
  } satisfies BrandVisualAsset,

  lockupTagline: {
    id: 'v2-lockup-tagline',
    src: '/src/assets/images/stallsync-logo-bento-tagline.jpg',
    caption: 'Tagline lockup',
    alt: 'Square typographic tile setting Stalls & Events. In sync. in Off White Plus Jakarta Sans over Forest Green',
    ariaLabel: 'Inspect Stalls and Events In sync tagline tile fullscreen',
    width: 1000,
    height: 1000,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  lockupVertical: {
    id: 'v2-lockup-vertical',
    src: '/src/assets/images/stallsync-logo-bento-vertical.jpg',
    caption: 'Vertical lockup',
    alt: 'Centered vertical stacking of the StallSync mark above the wordmark for square packaging and badges',
    ariaLabel: 'Inspect stacked vertical logo lockup fullscreen',
    width: 1000,
    height: 1000,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  typographySpecimen: {
    id: 'v2-typography-specimen',
    src: '/src/assets/images/stallsync-typography.jpg',
    caption: 'Plus Jakarta Sans',
    alt: 'Typographic specimen sheet displaying Plus Jakarta Sans from ExtraBold down to ExtraLight alongside full uppercase, lowercase, numerals, and Rupee glyph',
    ariaLabel: 'Inspect Plus Jakarta Sans type specimen fullscreen',
    width: 2580,
    height: 3006,
    bgTone: '#0f3e2c',
  } satisfies BrandVisualAsset,

  typographyMotion: {
    id: 'v2-typography-motion',
    src: '/src/assets/images/stallsync-typography-motion.gif',
    caption: 'Glyph rhythm study',
    alt: 'Animated character specimen cycling through Leaf Green ampersand, at-sign, Indian Rupee symbol, and hash glyphs',
    ariaLabel: 'Inspect animated typography glyph study fullscreen',
    width: 1000,
    height: 1000,
    bgTone: '#f8f7f3',
  } satisfies BrandVisualAsset,

  typographyFrames: [
    '/src/assets/images/stallsync-type-frame-1.jpg',
    '/src/assets/images/stallsync-type-frame-2.jpg',
    '/src/assets/images/stallsync-type-frame-3.jpg',
    '/src/assets/images/stallsync-type-frame-4.jpg',
  ],

  patternCanopy: {
    id: 'v2-pattern-1',
    src: '/src/assets/images/stallsync-pattern-1.jpg',
    caption: 'Canopy repeat pattern',
    alt: 'Repeating emerald geometric pattern inspired by intertwined curves and market awnings on Forest Green',
    ariaLabel: 'Inspect scalloped canopy geometric pattern fullscreen',
    width: 2101,
    height: 2734,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  patternDiamond: {
    id: 'v2-pattern-2',
    src: '/src/assets/images/stallsync-pattern-2.jpg',
    caption: 'Booth grid pattern',
    alt: 'High-contrast diagonal Cream diamond and Leaf Green circular pattern referencing structured booth grids',
    ariaLabel: 'Inspect diamond and arc brand pattern fullscreen',
    width: 1537,
    height: 2048,
    bgTone: '#0F3D2E',
  } satisfies BrandVisualAsset,

  appIconTile: {
    id: 'v2-app-icon',
    src: '/src/assets/images/stallsync-app-icon-01.png',
    caption: 'iOS app icon',
    alt: 'Square app icon showing the white StallSync emblem embossed on a subtle construction grid with a red unread notification badge',
    ariaLabel: 'Inspect iOS app icon tile fullscreen',
    width: 2048,
    height: 2048,
    bgTone: '#efeeea',
  } satisfies BrandVisualAsset,

  appIconDock: {
    id: 'v2-app-dock',
    src: '/src/assets/images/stallsync-iphone-app-icon-mockup.jpg',
    caption: 'iPhone dock preview',
    alt: 'Close-up photograph of an iPhone bottom dock with the StallSync app icon anchored beside Safari and Messages',
    ariaLabel: 'Inspect StallSync icon in iPhone dock fullscreen',
    width: 2177,
    height: 1752,
    bgTone: '#1b1d1b',
  } satisfies BrandVisualAsset,

  appDrawerMobile: {
    id: 'v2-mobile-drawer',
    src: '/src/assets/images/stallsync-icon-mockup-mobile.jpg',
    caption: 'Mobile app shelf',
    alt: 'Smartphone view placing the StallSync icon cleanly inside everyday utility icons on warm wood',
    ariaLabel: 'Inspect mobile app drawer mockup fullscreen',
    width: 2431,
    height: 1530,
    bgTone: '#1b1d1b',
  } satisfies BrandVisualAsset,

  browserFavicon: {
    id: 'v2-favicon',
    src: '/src/assets/images/stallsync-favicon-mockup.jpg',
    caption: 'Browser tab favicon',
    alt: 'Minimal browser window tab bar verifying crisp legibility of the StallSync icon at 16px favicon resolution',
    ariaLabel: 'Inspect browser tab favicon mockup fullscreen',
    width: 1596,
    height: 841,
    bgTone: '#eceee9',
  } satisfies BrandVisualAsset,

  festiveIcons: {
    id: 'v2-festive-icons',
    src: '/src/assets/images/stallsync-festive-icons-idea-v3.jpg',
    caption: 'Festive icon series',
    alt: 'Six seasonal app icon concepts adapting the StallSync mark for Diwali, Eid, Holi, Raksha Bandhan, Pongal, and Christmas',
    ariaLabel: 'Inspect seasonal cultural icon variations fullscreen',
    width: 2380,
    height: 1740,
    bgTone: '#f6f2e8',
  } satisfies BrandVisualAsset,

  capCrown: {
    id: 'v2-cap-crown',
    src: '/src/assets/images/stallsync-cap-merch.jpg',
    caption: 'Brushed brass clasp',
    alt: 'Tactile close-up of antique brass clasp and woven Forest Green strap on the event organizer cap',
    ariaLabel: 'Inspect cap brass strap detail fullscreen',
    width: 2192,
    height: 1752,
    bgTone: '#162b21',
  } satisfies BrandVisualAsset,

  capHardware: {
    id: 'v2-cap-hardware',
    src: '/src/assets/images/stallsync-cap-merch-2.jpg',
    caption: 'Embroidered field caps',
    alt: 'Macro view of Cream and Forest Green chain-stitched StallSync logos embroidered on washed cotton twill caps',
    ariaLabel: 'Inspect embroidered StallSync cap crowns fullscreen',
    width: 1903,
    height: 2048,
    bgTone: '#162b21',
  } satisfies BrandVisualAsset,

  capInUse: {
    id: 'v2-cap-in-use',
    src: '/src/assets/images/stallsync-cap-in-use.jpg',
    caption: 'Worn on site',
    alt: 'Independent stall owner wearing the embroidered Forest Green cap outdoors while tending a busy craft booth',
    ariaLabel: 'Inspect maker wearing StallSync cap at market fullscreen',
    width: 1817,
    height: 2123,
    bgTone: '#25332a',
  } satisfies BrandVisualAsset,

  businessCards: {
    id: 'v2-business-cards',
    src: '/src/assets/images/stallsync-business-card-1.png',
    caption: 'Visiting cards',
    alt: 'Two-sided tactile business card presentation pairing deep Forest Green monogram back with crisp Off White typographic front',
    ariaLabel: 'Inspect two-sided StallSync business card mockup fullscreen',
    width: 1872,
    height: 1596,
    bgTone: '#e8e4dc',
  } satisfies BrandVisualAsset,

  businessCardsAlt: {
    id: 'v2-business-cards-flatlay',
    src: '/src/assets/images/stallsync-business-card-2.jpg',
    caption: 'Workspace visiting cards',
    alt: 'Overhead desk flat-lay showing StallSync Forest Green and Off White visiting cards on linen beside architectural stall floor plans',
    ariaLabel: 'Inspect overhead StallSync business card workspace flat-lay fullscreen',
    width: 1958,
    height: 1481,
    bgTone: '#cbbba3',
  } satisfies BrandVisualAsset,

  toteBag: {
    id: 'v2-tote-bag',
    src: '/src/assets/images/stallsync-totebag-mockup.jpg',
    caption: 'Canvas market tote',
    alt: 'Market visitor carrying a Forest Green and Cream geometric-patterned StallSync canvas tote bag outdoors among pop-up stalls',
    ariaLabel: 'Inspect StallSync geometric canvas tote bag mockup fullscreen',
    width: 1627,
    height: 2240,
    bgTone: '#25332a',
  } satisfies BrandVisualAsset,

  organizerPush: {
    id: 'v2-organizer-push',
    src: '/src/assets/images/stallsync-notification-iphone-mockup.jpg',
    caption: 'Lock-screen notification',
    alt: 'Hand holding an iPhone lock screen showing a crisp StallSync notification: You have 3 new vendor applications',
    ariaLabel: 'Inspect organizer lock screen notification fullscreen',
    width: 1566,
    height: 1392,
    bgTone: '#e5e7e6',
  } satisfies BrandVisualAsset,

  campaignHost: {
    id: 'v2-campaign-host',
    src: '/src/assets/images/stallsync-bring-to-life.jpg',
    caption: 'Organizer campaign',
    alt: 'Event organizer smiling alongside a stall owner surrounded by woven goods under canopy sunlight with the tagline Bring your market to life',
    ariaLabel: 'Inspect organizer campaign photograph fullscreen',
    width: 2720,
    height: 1530,
    bgTone: '#e8e2d5',
  } satisfies BrandVisualAsset,

  campaignVendor: {
    id: 'v2-campaign-vendor',
    src: '/src/assets/images/stallsync-tagline.jpg',
    caption: 'Vendor outreach card',
    alt: 'Warm editorial brand frame highlighting Discover events where your brand belongs for independent vendor acquisition',
    ariaLabel: 'Inspect vendor tagline campaign card fullscreen',
    width: 1612,
    height: 1135,
    bgTone: '#f6f2e8',
  } satisfies BrandVisualAsset,
};

/**
 * Extensible future physical & campaign applications.
 * Add verified assets here as they are photographed/mocked up. Empty arrays
 * render a quiet expansion note without broken placeholders.
 */
export interface FutureApplicationSlot {
  category: string;
  items: BrandVisualAsset[];
  pendingNote: string;
}

export const STALLSYNC_V2_FUTURE_SLOTS: FutureApplicationSlot[] = [
  {
    category: 'Outdoor billboards, stationery & event ID cards',
    items: [],
    pendingNote:
      '[Future additions: outdoor billboards, booth stationery, and event ID cards will appear here.]',
  },
];

export const STALLSYNC_V2_CONCLUSION = {
  heading: 'Testimonial',
  testimonial: {
    quote:
      'Rohit gave StallSync a visual language that immediately resonated with our vendor community. Makers saw themselves in the brand from day one, and organizers felt proud putting it on event signage and merchandise.',
    author: 'Aishwarya T',
    role: 'Co-founder, StallSync',
    avatarSrc: '/src/assets/images/stallsync-bring-to-life.jpg',
    avatarAlt: 'Aishwarya T, Co-founder of StallSync',
  },
};

/** Minimal proxy object so shared ShareBar / RelatedProjects utilities stay compatible */
export const STALLSYNC_V2_SHARE_PROXY = {
  slug: 'stallsync-brand-v2',
  title: 'StallSync Brand Identity',
  tagline: 'Visual identity, typography, and real-world applications for StallSync.',
  category: 'Brand Design',
} as unknown as CaseStudyProject;
