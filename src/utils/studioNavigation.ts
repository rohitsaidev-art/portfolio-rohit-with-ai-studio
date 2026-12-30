import type { RouteMatch } from './portfolio';

export type DesignWorkshopSection =
  | 'overview'
  | 'colour-themes'
  | 'typography'
  | 'spacing-layout'
  | 'surfaces-elevation'
  | 'components'
  | 'custom-interactive'
  | 'patterns'
  | 'page-templates'
  | 'interaction-states'
  | 'motion'
  | 'icons-sound'
  | 'effects'
  | 'toc-lab'
  | 'carousel-lab'
  | 'animated-icons'
  | 'match-cut'
  | 'moments-lab'
  | 'sticky-notes'
  | 'about-stickers'
  | 'category-icons'
  | 'sound-architecture'
  | 'resume-lab'
  | 'experiments'
  | 'documentation'
  | 'decisions';

export type StudioGroupId =
  | 'foundations'
  | 'library'
  | 'behaviour'
  | 'exploration'
  | 'system';

export type StudioModuleStatus = 'live' | 'planned';

export interface StudioNavDestination {
  id: DesignWorkshopSection;
  label: string;
  path: string;
  groupId: StudioGroupId;
  groupLabel: string;
  status: StudioModuleStatus;
  supportsSandboxContext: boolean;
  description: string;
  migratedModules?: string;
  plannedScope?: readonly string[];
  relatedPaths?: readonly { label: string; path: string }[];
}

export interface StudioNavGroup {
  id: StudioGroupId;
  label: string;
  items: readonly StudioNavDestination[];
}

export const STUDIO_NAV_GROUPS: readonly StudioNavGroup[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        path: '/design-system',
        groupId: 'foundations',
        groupLabel: 'Foundations',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Unified visual canvas across Library, Foundations, Behaviour, and Exploration — select any preview to inspect live.',
      },
      {
        id: 'colour-themes',
        label: 'Colour & Themes',
        path: '/design-system/colour-themes',
        groupId: 'foundations',
        groupLabel: 'Foundations',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Compare Cool and Warm neutral palettes, inspect semantic colour swatches, and test foreground contrast across Light and Dark modes.',
      },
      {
        id: 'typography',
        label: 'Typography',
        path: '/design-system/typography',
        groupId: 'foundations',
        groupLabel: 'Foundations',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Optical SF Pro type stacks, responsive Dynamic Type specimens, and editorial reading widths.',
      },
      {
        id: 'spacing-layout',
        label: 'Spacing & Layout',
        path: '/design-system/spacing-layout',
        groupId: 'foundations',
        groupLabel: 'Foundations',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Visual spacing scale, container-to-child padding proportions, and responsive grid breakpoints.',
      },
      {
        id: 'surfaces-elevation',
        label: 'Surfaces & Elevation',
        path: '/design-system/surfaces-elevation',
        groupId: 'foundations',
        groupLabel: 'Foundations',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Surface planes, concentric corner radii, hairline borders, and Light vs. Dark shadow elevation.',
      },
    ],
  },
  {
    id: 'library',
    label: 'Library',
    items: [
      {
        id: 'components',
        label: 'Components',
        path: '/design-system/components',
        groupId: 'library',
        groupLabel: 'Library',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Visual inventory of all 49 portfolio components across eight categories. Select any tile to inspect variants and live states.',
      },
      {
        id: 'custom-interactive',
        label: 'Custom Interactive Components',
        path: '/design-system/custom-interactive',
        groupId: 'library',
        groupLabel: 'Library',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Dedicated showcase for every bespoke tactile and WebGL2 component — Tri-Fold Letter, Crumpled Paper, 3D Book, Cassette Deck, iPod Classic, JB·01 Copier, and Liquid Lens.',
      },
      {
        id: 'patterns',
        label: 'Patterns',
        path: '/design-system/patterns',
        groupId: 'library',
        groupLabel: 'Library',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Twelve recurring portfolio compositions built from production components, with proposed patterns clearly separated.',
      },
      {
        id: 'page-templates',
        label: 'Page Templates',
        path: '/design-system/page-templates',
        groupId: 'library',
        groupLabel: 'Library',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Interactive structural blueprints for all seven portfolio routes across desktop, tablet, and mobile.',
      },
    ],
  },
  {
    id: 'behaviour',
    label: 'Behaviour',
    items: [
      {
        id: 'interaction-states',
        label: 'Interaction States',
        path: '/design-system/interaction-states',
        groupId: 'behaviour',
        groupLabel: 'Behaviour',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Live state testing across buttons, links, inputs, and cards alongside keyboard, touch, and focus rules.',
      },
      {
        id: 'motion',
        label: 'Motion & Transitions',
        path: '/design-system/motion',
        groupId: 'behaviour',
        groupLabel: 'Behaviour',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Interactive motion playground, easing curves, spring physics, and reduced-motion comparisons.',
      },
      {
        id: 'icons-sound',
        label: 'Sound Studio & Architecture',
        path: '/design-system/icons-sound',
        groupId: 'behaviour',
        groupLabel: 'Behaviour',
        status: 'live',
        supportsSandboxContext: false,
        description:
          'Unified tactile Web Audio sound library, three-tier architecture, active cues, and 12 new audition options (Lucide icons removed).',
      },
    ],
  },
  {
    id: 'exploration',
    label: 'Exploration',
    items: [
      {
        id: 'effects',
        label: 'Materials & Effects',
        path: '/design-system/effects',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Isolated visual sandbox for texture, glass, blur, elevation, and border treatments — completely decoupled from live pages.',
      },
      {
        id: 'toc-lab',
        label: 'TOC Lab',
        path: '/design-system/toc-lab',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: false,
        description:
          'Compare seven case-study Table of Contents architectures on a live scrolling reading layout.',
      },
      {
        id: 'carousel-lab',
        label: 'Carousel Lab',
        path: '/design-system/carousel-lab',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: false,
        description:
          'Interactive WebGL2 optical playground for tuning FlexCarousel and Liquid Lens parameters in real time.',
      },
      {
        id: 'animated-icons',
        label: 'Animated Icons',
        path: '/design-system/animated-icons',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Live audit of zdhxiong/material.io-design animated-icons.html plus 12 interactive Material 2 SVG motion specimens.',
      },
      {
        id: 'match-cut',
        label: 'Match Cut Studio',
        path: '/design-system/match-cut',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Hard-cut StallSync emblem match-cut reel with per-frame alignment, speed, aspect ratio, and sequence controls.',
      },
      {
        id: 'moments-lab',
        label: 'Moments Hover Lab',
        path: '/design-system/moments-lab',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Preview & edit Gochi Hand hover captions, hand-sketched doodle icons, and the animated hover/tap corner badge across all 21 Life Moments.',
      },
      {
        id: 'sticky-notes',
        label: 'Sticky Notes V2',
        path: '/design-system/sticky-notes',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Side-by-side V1 vs V2 realistic sticky note lab: portrait legibility, natural ink & handwriting fonts, paper texture, and corner curl.',
      },
      {
        id: 'about-stickers',
        label: 'About Stickers Archive',
        path: '/design-system/about-stickers',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Archived custom watercolor die-cut stickers saved for future iteration alongside the About journal collage.',
      },
      {
        id: 'category-icons',
        label: 'Category Icon Picker',
        path: '/design-system/category-icons',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Interactive Kubai line-icon picker for all Work categories plus full 1,463-icon Kubai line library browser.',
      },
      {
        id: 'resume-lab',
        label: 'Resume Lab',
        path: '/design-system/resume-lab',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Live editable borderless A4 resume playground with margin tuning and JSON export.',
      },
      {
        id: 'experiments',
        label: 'Experiments & Versions',
        path: '/design-system/experiments',
        groupId: 'exploration',
        groupLabel: 'Exploration',
        status: 'live',
        supportsSandboxContext: true,
        description:
          'Create visual studies, capture version snapshots, compare before and after, and send decisions to the log.',
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      {
        id: 'documentation',
        label: 'Documentation',
        path: '/design-system/documentation',
        groupId: 'system',
        groupLabel: 'System',
        status: 'live',
        supportsSandboxContext: false,
        description:
          'Quick searchable index to jump straight to any foundation, component, behaviour, or exploration view.',
      },
      {
        id: 'decisions',
        label: 'Decision Log',
        path: '/design-system/decisions',
        groupId: 'system',
        groupLabel: 'System',
        status: 'live',
        supportsSandboxContext: false,
        description:
          'Readable record of visual approvals, rejections, rationale, and production token promotions.',
      },
    ],
  },
] as const;

export function getAllStudioDestinations(): StudioNavDestination[] {
  return STUDIO_NAV_GROUPS.flatMap((group) => [...group.items]);
}

export function getStudioDestination(
  section: DesignWorkshopSection,
): StudioNavDestination {
  const found = getAllStudioDestinations().find((item) => item.id === section);
  return found ?? STUDIO_NAV_GROUPS[0].items[0];
}

export interface PrimaryNavItem {
  label: string;
  path: string;
  match: (route: RouteMatch) => boolean;
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  {
    label: 'Work',
    path: '/work',
    match: (r) => r.page === 'work' || r.page === 'case-study',
  },
  {
    label: 'About me',
    path: '/about',
    match: (r) => r.page === 'about',
  },
  {
    label: 'Playground',
    path: '/play',
    match: (r) =>
      r.page === 'notes' || r.page === 'note-detail' || r.page === 'garden-v2',
  },
  {
    label: 'Contact',
    path: '/contact',
    match: (r) => r.page === 'contact',
  },
  {
    label: 'Design System',
    path: '/design-system',
    match: (r) => r.page === 'design-system',
  },
];

export const HEADER_NAV_ITEMS: readonly PrimaryNavItem[] = PRIMARY_NAV_ITEMS.filter(
  (item) => item.path !== '/contact' && item.path !== '/design-system',
);

/**
 * Returns the streamlined top navbar links (Work, About, Play).
 * Contact and Design System live cleanly in the site footer.
 */
export function getHeaderNavItems(): PrimaryNavItem[] {
  return [...HEADER_NAV_ITEMS];
}

/**
 * Returns the complete primary site navigation destinations (including
 * Contact and Design System in the footer).
 */
export function getPrimaryNavItems(): PrimaryNavItem[] {
  return [...PRIMARY_NAV_ITEMS];
}
