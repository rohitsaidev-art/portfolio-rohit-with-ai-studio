import { useState, type ComponentType } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { MomentDoodleIcon, type MomentDoodle } from '../../data/lifeMomentNotes';
import { HandDrawnDoodleIcon } from '../LocalTimeClock';

import { Smartphone as AnimateUiSmartphone } from '../animate-ui/icons/smartphone';

import Layers from 'kubai-icons-react/line/icons/layers';
import LayoutGrid from 'kubai-icons-react/line/icons/layout-grid';
import Grid from 'kubai-icons-react/line/icons/grid';
import Grid3x3 from 'kubai-icons-react/line/icons/grid-3x3';
import Folder from 'kubai-icons-react/line/icons/folder';
import Folders from 'kubai-icons-react/line/icons/folders';
import Briefcase from 'kubai-icons-react/line/icons/briefcase';

import Blocks from 'kubai-icons-react/line/icons/blocks';
import LayoutDashboard from 'kubai-icons-react/line/icons/layout-dashboard';
import LayoutPanelLeft from 'kubai-icons-react/line/icons/layout-panel-left';
import PanelsLeftBottom from 'kubai-icons-react/line/icons/panels-left-bottom';
import PanelTopOpen from 'kubai-icons-react/line/icons/panel-top-open';
import FolderKanban from 'kubai-icons-react/line/icons/folder-kanban';
import ChartBarStacked from 'kubai-icons-react/line/icons/chart-bar-stacked';
import ChartColumnStacked from 'kubai-icons-react/line/icons/chart-column-stacked';
import Gauge from 'kubai-icons-react/line/icons/gauge';
import Columns from 'kubai-icons-react/line/icons/columns';
import Table from 'kubai-icons-react/line/icons/table';
import AppWindow from 'kubai-icons-react/line/icons/app-window';
import ComponentIcon from 'kubai-icons-react/line/icons/component';
import Cube from 'kubai-icons-react/line/icons/cube';

import Smartphone from 'kubai-icons-react/line/icons/smartphone';
import SmartphoneCharging from 'kubai-icons-react/line/icons/smartphone-charging';
import SmartphoneNfc from 'kubai-icons-react/line/icons/smartphone-nfc';
import TabletSmartphone from 'kubai-icons-react/line/icons/tablet-smartphone';
import Tablet from 'kubai-icons-react/line/icons/tablet';
import MonitorSmartphone from 'kubai-icons-react/line/icons/monitor-smartphone';
import Dock from 'kubai-icons-react/line/icons/dock';
import Cast from 'kubai-icons-react/line/icons/cast';

import Globe from 'kubai-icons-react/line/icons/globe';
import GlobeCode from 'kubai-icons-react/line/icons/globe-code';
import AppWindowMac from 'kubai-icons-react/line/icons/app-window-mac';
import Monitor from 'kubai-icons-react/line/icons/monitor';
import LayoutTemplate from 'kubai-icons-react/line/icons/layout-template';
import Code from 'kubai-icons-react/line/icons/code';
import FileCode from 'kubai-icons-react/line/icons/file-code';
import Compass3 from 'kubai-icons-react/line/icons/compass-3';

import Shapes from 'kubai-icons-react/line/icons/shapes';
import Palette from 'kubai-icons-react/line/icons/palette';
import PenTool from 'kubai-icons-react/line/icons/pen-tool';
import Brush from 'kubai-icons-react/line/icons/brush';
import Diamond from 'kubai-icons-react/line/icons/diamond';
import PencilRuler from 'kubai-icons-react/line/icons/pencil-ruler';
import SwatchBook from 'kubai-icons-react/line/icons/swatch-book';
import PencilSparkles from 'kubai-icons-react/line/icons/pencil-sparkles';
import StarCircle from 'kubai-icons-react/line/icons/star-circle';

import Flask from 'kubai-icons-react/line/icons/flask';
import FlaskRound from 'kubai-icons-react/line/icons/flask-round';
import Beaker from 'kubai-icons-react/line/icons/beaker';
import Atom from 'kubai-icons-react/line/icons/atom';
import Sparkles from 'kubai-icons-react/line/icons/sparkles';
import Sparkle from 'kubai-icons-react/line/icons/sparkle';
import Wand from 'kubai-icons-react/line/icons/wand';
import WandSparkles from 'kubai-icons-react/line/icons/wand-sparkles';
import Bot from 'kubai-icons-react/line/icons/bot';

import Presentation from 'kubai-icons-react/line/icons/presentation';
import BookOpen from 'kubai-icons-react/line/icons/book-open';
import BookOpenText from 'kubai-icons-react/line/icons/book-open-text';
import PlayCircle from 'kubai-icons-react/line/icons/play-circle';
import Video from 'kubai-icons-react/line/icons/video';
import CompassDrawing from 'kubai-icons-react/line/icons/compass-drawing';

import ImageIcon from 'kubai-icons-react/line/icons/image';
import Images from 'kubai-icons-react/line/icons/images';
import Frame from 'kubai-icons-react/line/icons/frame';
import Aperture from 'kubai-icons-react/line/icons/aperture';
import Eye from 'kubai-icons-react/line/icons/eye';
import GalleryView from 'kubai-icons-react/line/icons/gallery-view';

type IconRenderProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  hover?: boolean;
};

type KubaiLibIcon = ComponentType<
  IconRenderProps & { trigger?: 'hover' | 'none' }
>;

const KUBAI_EASE = [0.22, 1, 0.36, 1] as const;

/** Wraps any built-in Kubai icon so hover ALWAYS gives tactile polish even on static glyphs */
function wrapKubai(Comp: KubaiLibIcon): ComponentType<IconRenderProps> {
  return function WrappedKubaiIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }) {
    return (
      <motion.span
        animate={hover ? { y: -1.5, scale: 1.07 } : { y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: KUBAI_EASE }}
        className={`inline-flex items-center justify-center ${className}`}
      >
        <Comp size={size} strokeWidth={strokeWidth} hover={hover} />
      </motion.span>
    );
  };
}

// Custom Kubai-family animated icons built with identical 24x24 geometry & stroke grammar
function MobileIslandIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <motion.rect
        y="5.2"
        height="1.6"
        rx="0.8"
        fill="currentColor"
        stroke="none"
        animate={hover ? { x: 8.5, width: 7 } : { x: 10, width: 4 }}
        transition={{ duration: 0.28, ease: KUBAI_EASE }}
      />
      <motion.line
        x1="9.5"
        x2="14.5"
        y1="18.2"
        y2="18.2"
        animate={hover ? { y1: 17.4, y2: 17.4 } : { y1: 18.2, y2: 18.2 }}
        transition={{ duration: 0.24, ease: KUBAI_EASE }}
      />
    </svg>
  );
}

function MobileCardsIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <motion.rect
        x="8.5"
        width="7"
        height="4.2"
        rx="1"
        animate={hover ? { y: 6 } : { y: 6.8 }}
        transition={{ duration: 0.26, ease: KUBAI_EASE }}
      />
      <motion.rect
        x="8.5"
        width="7"
        height="4.2"
        rx="1"
        animate={hover ? { y: 12.8 } : { y: 12.5 }}
        transition={{ duration: 0.26, ease: KUBAI_EASE }}
      />
    </svg>
  );
}

function MobileTouchIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <motion.circle
        cx="12"
        cy="12"
        animate={hover ? { r: 3.4, opacity: 0.9 } : { r: 1.8, opacity: 0.65 }}
        transition={{ duration: 0.28, ease: KUBAI_EASE }}
      />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function MobileSwipeIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.rect
        x="4.5"
        y="4.5"
        width="9"
        height="15"
        rx="2.2"
        style={{ originX: '9px', originY: '12px' }}
        animate={hover ? { x: 2.5, rotate: -6 } : { x: 4.5, rotate: 0 }}
        transition={{ duration: 0.28, ease: KUBAI_EASE }}
      />
      <motion.rect
        x="10.5"
        y="4.5"
        width="9"
        height="15"
        rx="2.2"
        fill="var(--apple-bg)"
        style={{ originX: '15px', originY: '12px' }}
        animate={hover ? { x: 12.2, rotate: 6 } : { x: 10.5, rotate: 0 }}
        transition={{ duration: 0.28, ease: KUBAI_EASE }}
      />
    </svg>
  );
}

function SaasWorkspaceIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <line x1="9" y1="4" x2="9" y2="20" />
      <motion.line x1="12.5" y1="15.5" x2="12.5" animate={hover ? { y2: 9 } : { y2: 12 }} transition={{ duration: 0.26, ease: KUBAI_EASE }} />
      <motion.line x1="15.5" y1="15.5" x2="15.5" animate={hover ? { y2: 7.5 } : { y2: 10.5 }} transition={{ duration: 0.26, delay: 0.04, ease: KUBAI_EASE }} />
      <motion.line x1="18.5" y1="15.5" x2="18.5" animate={hover ? { y2: 11 } : { y2: 13 }} transition={{ duration: 0.26, delay: 0.08, ease: KUBAI_EASE }} />
    </svg>
  );
}

function SaasNodesIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.rect x="3.5" y="4" width="6.5" height="6.5" rx="1.5" animate={hover ? { y: 3 } : { y: 4 }} transition={{ duration: 0.25, ease: KUBAI_EASE }} />
      <motion.rect x="14" y="4" width="6.5" height="6.5" rx="1.5" animate={hover ? { y: 5 } : { y: 4 }} transition={{ duration: 0.25, ease: KUBAI_EASE }} />
      <motion.rect x="8.8" y="13.5" width="6.5" height="6.5" rx="1.5" animate={hover ? { y: 14.5 } : { y: 13.5 }} transition={{ duration: 0.25, ease: KUBAI_EASE }} />
      <path d="M10 7.2h4" />
      <path d="M12 10.5v3" />
    </svg>
  );
}

function BrandMonogramIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.circle cx="9.5" cy="14.5" r="5.5" animate={hover ? { cx: 10.5, cy: 13.5 } : { cx: 9.5, cy: 14.5 }} transition={{ duration: 0.28, ease: KUBAI_EASE }} />
      <motion.rect x="10" y="4" width="10" height="10" rx="2.5" animate={hover ? { x: 9, y: 5, rotate: 6 } : { x: 10, y: 4, rotate: 0 }} transition={{ duration: 0.28, ease: KUBAI_EASE }} />
    </svg>
  );
}

function BrandBezierIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.path
        animate={hover ? { d: 'M4 17C8 5 16 19 20 7' } : { d: 'M4 17C8 7 16 17 20 7' }}
        transition={{ duration: 0.3, ease: KUBAI_EASE }}
      />
      <circle cx="4" cy="17" r="1.8" fill="var(--apple-bg)" />
      <circle cx="20" cy="7" r="1.8" fill="var(--apple-bg)" />
      <motion.circle cy="6" r="1.4" animate={hover ? { cx: 9.5 } : { cx: 7 }} transition={{ duration: 0.28, ease: KUBAI_EASE }} />
    </svg>
  );
}

function BrandSealIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.path
        d="M12 3l2.2 2.1h3.1l.4 3.1L20 10.4l-1.3 2.9.9 3-2.6 1.7-.9 3-3-.9-2.9 1.3-2.2-2.3-3.1-.4v-3.1L2.6 13.4l1.3-2.9-.9-3 2.6-1.7.9-3 3 .9L12 3Z"
        animate={hover ? { rotate: 18 } : { rotate: 0 }}
        style={{ originX: '12px', originY: '12px' }}
        transition={{ duration: 0.34, ease: KUBAI_EASE }}
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function WebBrowserGridIcon({ size = 22, strokeWidth = 1.75, className = '', hover = false }: IconRenderProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <line x1="3" y1="8.5" x2="21" y2="8.5" />
      <motion.rect x="6" y="11.2" width="5.5" height="6" rx="1" animate={hover ? { height: 3.5 } : { height: 6 }} transition={{ duration: 0.26, ease: KUBAI_EASE }} />
      <motion.rect x="13.5" y="11.2" width="4.5" height="6" rx="1" animate={hover ? { y: 12.2 } : { y: 11.2 }} transition={{ duration: 0.26, ease: KUBAI_EASE }} />
    </svg>
  );
}

function AnimateUiSmartphonePickerIcon({
  size = 22,
  strokeWidth = 1.75,
  className = '',
  hover = false,
}: IconRenderProps) {
  return (
    <AnimateUiSmartphone
      size={size}
      strokeWidth={strokeWidth}
      animate={hover ? 'default' : undefined}
      className={className}
    />
  );
}

interface IconOption {
  name: string;
  label: string;
  Icon: ComponentType<IconRenderProps>;
}

interface CategoryGroup {
  id: string;
  label: string;
  options: IconOption[];
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: 'all',
    label: 'All Work',
    options: [
      { name: 'layout-grid', label: 'layout-grid', Icon: wrapKubai(LayoutGrid) },
      { name: 'layers', label: 'layers', Icon: wrapKubai(Layers) },
      { name: 'grid', label: 'grid', Icon: wrapKubai(Grid) },
      { name: 'grid-3x3', label: 'grid-3x3', Icon: wrapKubai(Grid3x3) },
      { name: 'folders', label: 'folders', Icon: wrapKubai(Folders) },
      { name: 'folder', label: 'folder', Icon: wrapKubai(Folder) },
      { name: 'briefcase', label: 'briefcase', Icon: wrapKubai(Briefcase) },
      { name: 'columns', label: 'columns', Icon: wrapKubai(Columns) },
    ],
  },
  {
    id: 'saas',
    label: 'SaaS',
    options: [
      { name: 'layout-dashboard', label: 'layout-dashboard', Icon: wrapKubai(LayoutDashboard) },
      { name: 'blocks', label: 'blocks', Icon: wrapKubai(Blocks) },
      { name: 'layout-panel-left', label: 'layout-panel-left', Icon: wrapKubai(LayoutPanelLeft) },
      { name: 'panels-left-bottom', label: 'panels-left-bottom', Icon: wrapKubai(PanelsLeftBottom) },
      { name: 'panel-top-open', label: 'panel-top-open', Icon: wrapKubai(PanelTopOpen) },
      { name: 'folder-kanban', label: 'folder-kanban', Icon: wrapKubai(FolderKanban) },
      { name: 'app-window', label: 'app-window', Icon: wrapKubai(AppWindow) },
      { name: 'component', label: 'component', Icon: wrapKubai(ComponentIcon) },
      { name: 'cube', label: 'cube', Icon: wrapKubai(Cube) },
      { name: 'chart-bar-stacked', label: 'chart-bar-stacked', Icon: wrapKubai(ChartBarStacked) },
      { name: 'chart-column-stacked', label: 'chart-column', Icon: wrapKubai(ChartColumnStacked) },
      { name: 'gauge', label: 'gauge', Icon: wrapKubai(Gauge) },
      { name: 'table', label: 'table', Icon: wrapKubai(Table) },
      { name: 'saas-workspace', label: 'workspace (custom)', Icon: SaasWorkspaceIcon },
      { name: 'saas-nodes', label: 'workflow (custom)', Icon: SaasNodesIcon },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    options: [
      { name: 'animate-ui-smartphone', label: 'smartphone (animate-ui)', Icon: AnimateUiSmartphonePickerIcon },
      { name: 'smartphone', label: 'smartphone', Icon: wrapKubai(Smartphone) },
      { name: 'mobile-island', label: 'island (custom)', Icon: MobileIslandIcon },
      { name: 'mobile-cards', label: 'app cards (custom)', Icon: MobileCardsIcon },
      { name: 'mobile-touch', label: 'touch ui (custom)', Icon: MobileTouchIcon },
      { name: 'mobile-swipe', label: 'app deck (custom)', Icon: MobileSwipeIcon },
      { name: 'tablet-smartphone', label: 'tablet-smartphone', Icon: wrapKubai(TabletSmartphone) },
      { name: 'smartphone-nfc', label: 'smartphone-nfc', Icon: wrapKubai(SmartphoneNfc) },
      { name: 'smartphone-charging', label: 'charging', Icon: wrapKubai(SmartphoneCharging) },
      { name: 'tablet', label: 'tablet', Icon: wrapKubai(Tablet) },
      { name: 'monitor-smartphone', label: 'responsive', Icon: wrapKubai(MonitorSmartphone) },
      { name: 'dock', label: 'dock', Icon: wrapKubai(Dock) },
      { name: 'cast', label: 'cast', Icon: wrapKubai(Cast) },
    ],
  },
  {
    id: 'web',
    label: 'Web',
    options: [
      { name: 'globe', label: 'globe', Icon: wrapKubai(Globe) },
      { name: 'app-window-mac', label: 'app-window-mac', Icon: wrapKubai(AppWindowMac) },
      { name: 'web-browser-grid', label: 'web grid (custom)', Icon: WebBrowserGridIcon },
      { name: 'layout-template', label: 'layout-template', Icon: wrapKubai(LayoutTemplate) },
      { name: 'monitor', label: 'monitor', Icon: wrapKubai(Monitor) },
      { name: 'globe-code', label: 'globe-code', Icon: wrapKubai(GlobeCode) },
      { name: 'code', label: 'code', Icon: wrapKubai(Code) },
      { name: 'file-code', label: 'file-code', Icon: wrapKubai(FileCode) },
      { name: 'compass-3', label: 'compass-3', Icon: wrapKubai(Compass3) },
    ],
  },
  {
    id: 'brand',
    label: 'Brand',
    options: [
      { name: 'pen-tool', label: 'pen-tool', Icon: wrapKubai(PenTool) },
      { name: 'brand-monogram', label: 'monogram (custom)', Icon: BrandMonogramIcon },
      { name: 'brand-bezier', label: 'bezier (custom)', Icon: BrandBezierIcon },
      { name: 'brand-seal', label: 'mark seal (custom)', Icon: BrandSealIcon },
      { name: 'swatch-book', label: 'swatch-book', Icon: wrapKubai(SwatchBook) },
      { name: 'palette', label: 'palette', Icon: wrapKubai(Palette) },
      { name: 'shapes', label: 'shapes', Icon: wrapKubai(Shapes) },
      { name: 'brush', label: 'brush', Icon: wrapKubai(Brush) },
      { name: 'pencil-ruler', label: 'pencil-ruler', Icon: wrapKubai(PencilRuler) },
      { name: 'pencil-sparkles', label: 'pencil-sparkles', Icon: wrapKubai(PencilSparkles) },
      { name: 'diamond', label: 'diamond', Icon: wrapKubai(Diamond) },
      { name: 'star-circle', label: 'star-circle', Icon: wrapKubai(StarCircle) },
    ],
  },
  {
    id: 'experiments',
    label: 'Experiments',
    options: [
      { name: 'flask-round', label: 'flask-round', Icon: wrapKubai(FlaskRound) },
      { name: 'flask', label: 'flask', Icon: wrapKubai(Flask) },
      { name: 'beaker', label: 'beaker', Icon: wrapKubai(Beaker) },
      { name: 'atom', label: 'atom', Icon: wrapKubai(Atom) },
      { name: 'sparkles', label: 'sparkles', Icon: wrapKubai(Sparkles) },
      { name: 'sparkle', label: 'sparkle', Icon: wrapKubai(Sparkle) },
      { name: 'wand-sparkles', label: 'wand-sparkles', Icon: wrapKubai(WandSparkles) },
      { name: 'wand', label: 'wand', Icon: wrapKubai(Wand) },
      { name: 'bot', label: 'bot', Icon: wrapKubai(Bot) },
    ],
  },
  {
    id: 'explainers',
    label: 'Explainers',
    options: [
      { name: 'presentation', label: 'presentation', Icon: wrapKubai(Presentation) },
      { name: 'book-open', label: 'book-open', Icon: wrapKubai(BookOpen) },
      { name: 'book-open-text', label: 'book-open-text', Icon: wrapKubai(BookOpenText) },
      { name: 'play-circle', label: 'play-circle', Icon: wrapKubai(PlayCircle) },
      { name: 'video', label: 'video', Icon: wrapKubai(Video) },
      { name: 'compass-drawing', label: 'compass-drawing', Icon: wrapKubai(CompassDrawing) },
    ],
  },
  {
    id: 'visuals',
    label: 'Visuals',
    options: [
      { name: 'aperture', label: 'aperture', Icon: wrapKubai(Aperture) },
      { name: 'image', label: 'image', Icon: wrapKubai(ImageIcon) },
      { name: 'images', label: 'images', Icon: wrapKubai(Images) },
      { name: 'frame', label: 'frame', Icon: wrapKubai(Frame) },
      { name: 'gallery-view', label: 'gallery-view', Icon: wrapKubai(GalleryView) },
      { name: 'eye', label: 'eye', Icon: wrapKubai(Eye) },
    ],
  },
];

const INITIAL_SELECTION: Record<string, string> = {
  all: 'layout-grid',
  saas: 'saas-workspace',
  mobile: 'animate-ui-smartphone',
  web: 'app-window-mac',
  brand: 'pencil-ruler',
  experiments: 'flask',
  explainers: 'presentation',
  visuals: 'aperture',
};

const HAND_DRAWN_DOODLE_LIBRARY: readonly {
  id: string;
  label: string;
  usedIn: string;
  render: () => React.ReactNode;
}[] = [
  { id: 'moon', label: 'moon', usedIn: 'Clock IST · Dozing', render: () => <HandDrawnDoodleIcon kind="moon" /> },
  { id: 'paw', label: 'paw', usedIn: 'Clock IST · Walking Kaju', render: () => <HandDrawnDoodleIcon kind="paw" /> },
  { id: 'spark', label: 'spark', usedIn: 'Clock IST · Nudging pixels', render: () => <HandDrawnDoodleIcon kind="spark" /> },
  { id: 'bowl', label: 'bowl', usedIn: 'Clock IST · Chomping', render: () => <HandDrawnDoodleIcon kind="bowl" /> },
  { id: 'bolt', label: 'bolt', usedIn: 'Clock IST · Saving future', render: () => <HandDrawnDoodleIcon kind="bolt" /> },
  { id: 'brush', label: 'brush', usedIn: 'Clock IST · Painting', render: () => <HandDrawnDoodleIcon kind="brush" /> },
  { id: 'coffee', label: 'coffee', usedIn: 'Clock IST · Brewing ideas', render: () => <HandDrawnDoodleIcon kind="coffee" /> },
  ...(
    [
      ['camera', 'Life Moments · Snap'],
      ['plane', 'Life Moments · Travel'],
      ['wave', 'Life Moments · Water'],
      ['sun', 'Life Moments · Sunset'],
      ['dumbbell', 'Life Moments · Gym'],
      ['mic', 'Life Moments · Open mic'],
      ['crown', 'Life Moments · Kaju'],
      ['pin', 'Life Moments · Spot'],
      ['heart', 'Life Moments · Friends'],
      ['glass', 'Life Moments · Drinks'],
      ['eyes', 'Life Moments · Mirror'],
      ['sparkle', 'Life Moments · Lift'],
    ] as [MomentDoodle, string][]
  ).map(([id, usedIn]) => ({
    id,
    label: id,
    usedIn,
    render: () => <MomentDoodleIcon kind={id} />,
  })),
];

export function CategoryIconsPickerSection() {
  const [selected, setSelected] = useState<Record<string, string>>(INITIAL_SELECTION);
  const [copied, setCopied] = useState(false);
  const [hoveredOption, setHoveredOption] = useState<string | null>(null);
  const [hoveredChip, setHoveredChip] = useState<string | null>(null);
  const [copiedDoodle, setCopiedDoodle] = useState<string | null>(null);

  const jsonOutput = JSON.stringify(selected, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-[12px] font-medium tracking-wide text-[var(--apple-label-secondary)] uppercase">
            Exploration · Icon Picker
          </p>
          <h1 className="type-title-1">Work Category Icons</h1>
          <p className="type-body max-w-[660px] text-[var(--apple-label-secondary)]">
            Expanded library combining all Kubai line glyphs with custom Kubai-family
            animated icons across Mobile, SaaS, Brand, Web, and more. Every icon animates on hover.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[var(--apple-label-primary)] px-4 text-[13.5px] font-medium text-[var(--apple-bg)] transition-opacity hover:opacity-90 active:scale-[0.97]"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Copied JSON' : 'Copy Final JSON'}</span>
        </button>
      </header>

      {/* Live Preview Strip */}
      <div className="rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-secondary)]/60 p-5">
        <p className="mb-3 text-[11.5px] font-medium tracking-wide text-[var(--apple-label-tertiary)] uppercase">
          Live Chip Strip Preview
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_GROUPS.map((group) => {
            const chosen =
              group.options.find((o) => o.name === selected[group.id]) ??
              group.options[0];
            const ChosenIcon = chosen.Icon;
            return (
              <span
                key={group.id}
                onMouseEnter={() => setHoveredChip(group.id)}
                onMouseLeave={() => setHoveredChip(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-3.5 py-1.5 text-[13.5px] font-medium text-[var(--apple-label-primary)]"
              >
                <ChosenIcon size={15} strokeWidth={1.75} hover={hoveredChip === group.id} />
                <span>{group.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Category Grids */}
      <div className="space-y-8">
        {CATEGORY_GROUPS.map((group) => (
          <section key={group.id} className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--apple-label-primary)]">
                {group.label}{' '}
                <span className="ml-1 text-[12px] font-normal text-[var(--apple-label-tertiary)]">
                  ({group.options.length})
                </span>
              </h2>
              <span className="text-[12px] text-[var(--apple-label-tertiary)]">
                Selected:{' '}
                <code className="text-[var(--apple-label-secondary)]">
                  {selected[group.id]}
                </code>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {group.options.map((opt) => {
                const isSelected = selected[group.id] === opt.name;
                const optionKey = `${group.id}:${opt.name}`;
                const IconComp = opt.Icon;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() =>
                      setSelected((prev) => ({ ...prev, [group.id]: opt.name }))
                    }
                    onMouseEnter={() => setHoveredOption(optionKey)}
                    onMouseLeave={() => setHoveredOption(null)}
                    className={`group flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border p-4 transition-all ${
                      isSelected
                        ? 'border-[var(--apple-label-primary)] bg-[var(--apple-label-primary)]/[0.04] ring-1 ring-[var(--apple-label-primary)]'
                        : 'border-[var(--apple-separator)] bg-[var(--apple-bg)] hover:border-[var(--apple-label-secondary)]'
                    }`}
                  >
                    <IconComp
                      size={22}
                      strokeWidth={1.75}
                      hover={hoveredOption === optionKey}
                      className={
                        isSelected
                          ? 'text-[var(--apple-label-primary)]'
                          : 'text-[var(--apple-label-secondary)] group-hover:text-[var(--apple-label-primary)]'
                      }
                    />
                    <span className="text-center text-[11px] font-medium leading-tight text-[var(--apple-label-secondary)]">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Output JSON Box */}
      <div className="rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-secondary)]/60 p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11.5px] font-medium tracking-wide text-[var(--apple-label-tertiary)] uppercase">
            Selected Icons JSON
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="cursor-pointer text-[12px] font-medium text-[var(--apple-link)] hover:underline"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <pre className="overflow-x-auto text-[12.5px] leading-relaxed text-[var(--apple-label-primary)]">
          {jsonOutput}
        </pre>
      </div>

      {/* Custom Hand-Drawn Hover Doodles Library (Clock IST + Life Moments) */}
      <section className="space-y-5 border-t border-[var(--apple-separator)] pt-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
              In-House Hand-Drawn SVGs · {HAND_DRAWN_DOODLE_LIBRARY.length} Custom Doodles
            </p>
            <h3 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.022em] text-[var(--apple-label-primary)]">
              Clock &amp; Life Moments Hover Doodle Library
            </h3>
            <p className="mt-1 text-[13.5px] leading-[1.5] text-[var(--apple-label-secondary)]">
              These 19 icons are <strong className="font-medium text-[var(--apple-label-primary)]">custom in-house SVG doodles</strong> authored directly in{' '}
              <code className="font-mono text-[12px]">LocalTimeClock.tsx</code> and{' '}
              <code className="font-mono text-[12px]">lifeMomentNotes.tsx</code> (not from an external icon pack) to match Gochi Hand&apos;s 1.7px brush stroke.
            </p>
          </div>
          <a
            href="https://www.svgrepo.com/collections/hand-drawn/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-2 text-[12.5px] font-medium text-[var(--apple-label-primary)] shadow-[var(--shadow-apple-subtle)] transition-colors hover:border-[var(--apple-separator-strong)]"
          >
            <span>Sketchy SVG Inspiration (SVGRepo)</span>
            <ExternalLink size={13} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {HAND_DRAWN_DOODLE_LIBRARY.map((doodle) => {
            const isCopied = copiedDoodle === doodle.id;
            return (
              <motion.button
                key={doodle.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  navigator.clipboard.writeText(doodle.id);
                  setCopiedDoodle(doodle.id);
                  window.setTimeout(() => {
                    setCopiedDoodle((prev) => (prev === doodle.id ? null : prev));
                  }, 1400);
                }}
                className={`group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
                  isCopied
                    ? 'border-[var(--apple-label-primary)] bg-[var(--apple-label-primary)]/[0.06]'
                    : 'border-[var(--apple-separator)] bg-[var(--apple-bg)] hover:border-[var(--apple-separator-strong)]'
                }`}
              >
                <motion.span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--apple-bg-secondary)] text-[var(--apple-label-primary)]"
                  whileHover={{ rotate: [-6, 8, -4, 0], scale: 1.12 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  {doodle.render()}
                </motion.span>
                <div>
                  <p className="text-[12px] font-medium text-[var(--apple-label-primary)]">
                    {isCopied ? 'Copied!' : doodle.label}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--apple-label-tertiary)]">
                    {doodle.usedIn}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
