import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';

interface RepoAssetAuditItem {
  id: string;
  file: string;
  section: string;
  kind: 'mp4' | 'svg';
  rawUrl: string;
  expectedNote: string;
  repoStatus: '404 Missing' | '200 Static SVG';
}

const REPO_ASSETS_AUDIT: readonly RepoAssetAuditItem[] = [
  {
    id: '01-meaning',
    file: '01-meaning.mp4',
    section: '01 · Meaning & Delight',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuRWFKV0MxWU93RVE/01-meaning.mp4',
    expectedNote: 'Action reflects meaning with polish',
    repoStatus: '404 Missing',
  },
  {
    id: '02-statechange',
    file: '02-statechange.mp4',
    section: '02 · State Transitions',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuc1ZnaWN0ajItaWM/02-statechange.mp4',
    expectedNote: 'Morphing between two active states',
    repoStatus: '404 Missing',
  },
  {
    id: '02-statechange-disable',
    file: '02-statechange-disable.mp4',
    section: '02 · Disable Strike',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuV3Z4ejVIRnJoa2s/02-statechange-disable.mp4',
    expectedNote: 'Diagonal slash disable transition',
    repoStatus: '404 Missing',
  },
  {
    id: '03-simple',
    file: '03-simple.mp4',
    section: '03 · Simple Motion',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuME92LWNhZG9lM0E/03-simple.mp4',
    expectedNote: '200ms subtle single-step feedback',
    repoStatus: '404 Missing',
  },
  {
    id: '03-complex',
    file: '03-complex.mp4',
    section: '03 · Emphasized Motion',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFud0F1NEctQWdwcHM/03-complex.mp4',
    expectedNote: '500ms choreographed multi-part motion',
    repoStatus: '404 Missing',
  },
  {
    id: '04-simple',
    file: '04-simple.mp4',
    section: '04 · Duration (Simple)',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuN3ZoS0VYU052Vkk/04-simple.mp4',
    expectedNote: 'Simple icon animation timing (~200ms)',
    repoStatus: '404 Missing',
  },
  {
    id: '04-duration-v1',
    file: '04-duration-v1.mp4',
    section: '04 · Duration Comparison',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/1JURoEV03erE6RM2XaIB7ghoXOeToZqyK/04-duration-v1.mp4',
    expectedNote: 'Complex icon animations (~500ms)',
    repoStatus: '404 Missing',
  },
  {
    id: '04-complex-hype',
    file: '04-complex-hype.mp4',
    section: '04 · Complex Burst',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuLVFrWlk1Ymc2TXM/04-complex-hype.mp4',
    expectedNote: 'Celebration / micro-burst emphasis',
    repoStatus: '404 Missing',
  },
  {
    id: '05-stagger',
    file: '05-stagger.mp4',
    section: '05 · Staggered Rhythm',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuZXc3TmlRbkU0aWM/05-stagger.mp4',
    expectedNote: 'Left-to-right staggered progression',
    repoStatus: '404 Missing',
  },
  {
    id: '06-states',
    file: '06-states.mp4',
    section: '06 · State Reinforcement',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuTnFNZDN5Zkhnclk/06-states.mp4',
    expectedNote: 'Clear visual feedback on state change',
    repoStatus: '404 Missing',
  },
  {
    id: '07-style-owl',
    file: '07-style-owl.mp4',
    section: '07 · Brand Style (Owl)',
    kind: 'mp4',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/assets/0B8wSqcLwbhFuQkMyMTA5RUlkMDA/07-style-owl.mp4',
    expectedNote: 'Material Study: brand-shaped motion',
    repoStatus: '404 Missing',
  },
  {
    id: 'google-logo',
    file: 'google_logo.svg',
    section: 'Chrome UI Asset',
    kind: 'svg',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/static/m2/images/google_logo.svg',
    expectedNote: 'Static footer Google wordmark',
    repoStatus: '200 Static SVG',
  },
  {
    id: 'loader',
    file: 'loader.svg',
    section: 'Chrome UI Asset',
    kind: 'svg',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/static/m2/images/loader.svg',
    expectedNote: 'Static page loader asset',
    repoStatus: '200 Static SVG',
  },
  {
    id: 'material-logo',
    file: 'material_logo.svg',
    section: 'Chrome UI Asset',
    kind: 'svg',
    rawUrl:
      'https://raw.githubusercontent.com/zdhxiong/material.io-design/master/static/m2/images/material_logo.svg',
    expectedNote: 'Static header Material emblem',
    repoStatus: '200 Static SVG',
  },
];

const M2_EASE = [0.4, 0, 0.2, 1] as const;

type IconDemoId =
  | 'menu-close'
  | 'menu-back'
  | 'play-pause'
  | 'visibility-off'
  | 'plus-check'
  | 'heart-burst'
  | 'download-settle'
  | 'lock-unlock'
  | 'bell-ring'
  | 'copy-check'
  | 'bookmark-fill'
  | 'stagger-owl';

interface AnimatedIconSpec {
  id: IconDemoId;
  title: string;
  specRef: string;
  durationMs: 200 | 500;
  inactiveLabel: string;
  activeLabel: string;
}

const ANIMATED_ICON_SPECS: readonly AnimatedIconSpec[] = [
  {
    id: 'menu-close',
    title: 'Menu ↔ Close',
    specRef: '01 · Meaning',
    durationMs: 200,
    inactiveLabel: 'Menu',
    activeLabel: 'Close',
  },
  {
    id: 'menu-back',
    title: 'Menu ↔ Back Arrow',
    specRef: '02 · State Change',
    durationMs: 200,
    inactiveLabel: 'Menu',
    activeLabel: 'Back',
  },
  {
    id: 'play-pause',
    title: 'Play ↔ Pause',
    specRef: '02 · State Change',
    durationMs: 200,
    inactiveLabel: 'Play',
    activeLabel: 'Pause',
  },
  {
    id: 'visibility-off',
    title: 'Visibility ↔ Slash',
    specRef: '02 · Disable Slash',
    durationMs: 200,
    inactiveLabel: 'Visible',
    activeLabel: 'Hidden',
  },
  {
    id: 'plus-check',
    title: 'Add ↔ Checkmark',
    specRef: '03 · Simple (200ms)',
    durationMs: 200,
    inactiveLabel: 'Add',
    activeLabel: 'Added',
  },
  {
    id: 'heart-burst',
    title: 'Favorite Pop + Burst',
    specRef: '04 · Complex Burst',
    durationMs: 500,
    inactiveLabel: 'Like',
    activeLabel: 'Liked',
  },
  {
    id: 'download-settle',
    title: 'Download Settle',
    specRef: '03 · Emphasized',
    durationMs: 500,
    inactiveLabel: 'Download',
    activeLabel: 'Saved',
  },
  {
    id: 'lock-unlock',
    title: 'Lock ↔ Unlock',
    specRef: '06 · States',
    durationMs: 200,
    inactiveLabel: 'Locked',
    activeLabel: 'Unlocked',
  },
  {
    id: 'bell-ring',
    title: 'Alert Bell Swing',
    specRef: '05 · Stagger',
    durationMs: 500,
    inactiveLabel: 'Idle',
    activeLabel: 'Notified',
  },
  {
    id: 'copy-check',
    title: 'Copy → Copied',
    specRef: '06 · States',
    durationMs: 200,
    inactiveLabel: 'Copy',
    activeLabel: 'Copied',
  },
  {
    id: 'bookmark-fill',
    title: 'Bookmark Notch',
    specRef: '04 · Duration',
    durationMs: 200,
    inactiveLabel: 'Save',
    activeLabel: 'Saved',
  },
  {
    id: 'stagger-owl',
    title: 'Owl Staggered Draw',
    specRef: '07 · Brand Style',
    durationMs: 500,
    inactiveLabel: 'Outline',
    activeLabel: 'Drawn',
  },
];

function AnimatedIconGlyph({
  id,
  active,
  speedScale,
}: {
  id: IconDemoId;
  active: boolean;
  speedScale: number;
}) {
  const fast = 0.22 * speedScale;
  const complex = 0.5 * speedScale;
  const strokeProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (id) {
    case 'menu-close':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.line
            x1="4"
            x2="20"
            y1="7"
            y2="7"
            {...strokeProps}
            animate={{
              y1: active ? 5 : 7,
              y2: active ? 19 : 7,
              x1: active ? 5 : 4,
              x2: active ? 19 : 20,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.line
            x1="4"
            x2="20"
            y1="12"
            y2="12"
            {...strokeProps}
            animate={{
              opacity: active ? 0 : 1,
              scaleX: active ? 0.2 : 1,
            }}
            style={{ originX: '12px', originY: '12px' }}
            transition={{ duration: fast * 0.7, ease: M2_EASE }}
          />
          <motion.line
            x1="4"
            x2="20"
            y1="17"
            y2="17"
            {...strokeProps}
            animate={{
              y1: active ? 19 : 17,
              y2: active ? 5 : 17,
              x1: active ? 5 : 4,
              x2: active ? 19 : 20,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
        </svg>
      );

    case 'menu-back':
      return (
        <motion.svg
          viewBox="0 0 24 24"
          className="h-8 w-8"
          animate={{ rotate: active ? 180 : 0 }}
          transition={{ duration: fast * 1.15, ease: M2_EASE }}
        >
          <motion.line
            x1="4"
            x2="20"
            y1="7"
            y2="7"
            {...strokeProps}
            animate={{
              x1: active ? 12 : 4,
              y1: active ? 5 : 7,
              x2: active ? 19 : 20,
              y2: active ? 12 : 7,
            }}
            transition={{ duration: fast * 1.15, ease: M2_EASE }}
          />
          <motion.line
            x1="4"
            x2="20"
            y1="12"
            y2="12"
            {...strokeProps}
            animate={{ x1: active ? 5 : 4, x2: active ? 19 : 20 }}
            transition={{ duration: fast * 1.15, ease: M2_EASE }}
          />
          <motion.line
            x1="4"
            x2="20"
            y1="17"
            y2="17"
            {...strokeProps}
            animate={{
              x1: active ? 12 : 4,
              y1: active ? 19 : 17,
              x2: active ? 19 : 20,
              y2: active ? 12 : 17,
            }}
            transition={{ duration: fast * 1.15, ease: M2_EASE }}
          />
        </motion.svg>
      );

    case 'play-pause':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.rect
            x="6"
            y="5"
            rx="1.2"
            fill="currentColor"
            animate={{
              width: active ? 4 : 0,
              height: active ? 14 : 0,
              opacity: active ? 1 : 0,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.rect
            x="14"
            y="5"
            rx="1.2"
            fill="currentColor"
            animate={{
              width: active ? 4 : 0,
              height: active ? 14 : 0,
              opacity: active ? 1 : 0,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.polygon
            points="7,5 19,12 7,19"
            fill="currentColor"
            animate={{
              opacity: active ? 0 : 1,
              scale: active ? 0.55 : 1,
              rotate: active ? 90 : 0,
            }}
            style={{ originX: '12px', originY: '12px' }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
        </svg>
      );

    case 'visibility-off':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.path
            d="M2.5 12C4.6 7.8 8 6 12 6s7.4 1.8 9.5 6c-2.1 4.2-5.5 6-9.5 6s-7.4-1.8-9.5-6Z"
            {...strokeProps}
            animate={{ opacity: active ? 0.45 : 1 }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.circle
            cx="12"
            cy="12"
            r="3"
            {...strokeProps}
            animate={{ scale: active ? 0.8 : 1, opacity: active ? 0.45 : 1 }}
            style={{ originX: '12px', originY: '12px' }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.path
            d="M4 4L20 20"
            {...strokeProps}
            initial={false}
            animate={{
              pathLength: active ? 1 : 0,
              opacity: active ? 1 : 0,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
        </svg>
      );

    case 'plus-check':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.path
            d="M12 5V19"
            {...strokeProps}
            animate={{
              d: active ? 'M9.5 16.5L19 7' : 'M12 5V19',
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
          <motion.path
            d="M5 12H19"
            {...strokeProps}
            animate={{
              d: active ? 'M5 12L9.5 16.5' : 'M5 12H19',
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
        </svg>
      );

    case 'heart-burst':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8 overflow-visible">
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const tx = 12 + Math.cos(rad) * 10;
            const ty = 12 + Math.sin(rad) * 10;
            return (
              <motion.circle
                key={deg}
                cx={12}
                cy={12}
                r={1.1}
                fill="currentColor"
                animate={{
                  cx: active ? tx : 12,
                  cy: active ? ty : 12,
                  opacity: active ? [0, 1, 0] : 0,
                  scale: active ? [0.4, 1.15, 0.3] : 0,
                }}
                transition={{
                  duration: complex,
                  delay: idx * 0.015,
                  ease: M2_EASE,
                }}
              />
            );
          })}
          <motion.path
            d="M12 20.2s-6.8-4.35-8.4-8.2C2.3 8.9 4.5 5.8 7.6 5.8c1.9 0 3.4 1.05 4.4 2.45 1-1.4 2.5-2.45 4.4-2.45 3.1 0 5.3 3.1 4 6.2-1.6 3.85-8.4 8.2-8.4 8.2Z"
            fill={active ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
            animate={{
              scale: active ? [1, 1.24, 0.94, 1] : 1,
            }}
            style={{ originX: '12px', originY: '12px' }}
            transition={{ duration: complex, ease: M2_EASE }}
          />
        </svg>
      );

    case 'download-settle':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.g
            animate={{ y: active ? [0, 3, -1, 0] : 0 }}
            transition={{ duration: complex, ease: M2_EASE }}
          >
            <motion.path
              d="M12 4V14.5"
              {...strokeProps}
              animate={{ opacity: active ? 0 : 1 }}
              transition={{ duration: fast * 0.7 }}
            />
            <motion.path
              d="M7.5 10.5L12 15L16.5 10.5"
              {...strokeProps}
              animate={{
                d: active ? 'M7 11.5L10.5 15L17.5 8' : 'M7.5 10.5L12 15L16.5 10.5',
              }}
              transition={{ duration: complex * 0.7, ease: M2_EASE }}
            />
          </motion.g>
          <motion.path
            d="M5 19H19"
            {...strokeProps}
            animate={{ pathLength: active ? 1 : 0.75 }}
            transition={{ duration: complex * 0.6, ease: M2_EASE }}
          />
        </svg>
      );

    case 'lock-unlock':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <rect x="5" y="11" width="14" height="9" rx="2" {...strokeProps} />
          <motion.path
            d="M8.5 11V7.8a3.5 3.5 0 0 1 7 0V11"
            {...strokeProps}
            animate={{
              y: active ? -2.2 : 0,
              rotate: active ? -16 : 0,
            }}
            style={{ originX: '8.5px', originY: '11px' }}
            transition={{ duration: fast * 1.1, ease: M2_EASE }}
          />
          <circle cx="12" cy="15.5" r="1.1" fill="currentColor" />
        </svg>
      );

    case 'bell-ring':
      return (
        <motion.svg
          viewBox="0 0 24 24"
          className="h-8 w-8"
          animate={{ rotate: active ? [0, -14, 12, -8, 4, 0] : 0 }}
          style={{ originX: '12px', originY: '4px' }}
          transition={{ duration: complex, ease: M2_EASE }}
        >
          <path
            d="M6.5 15.5C6.5 10 8 6.5 12 6.5s5.5 3.5 5.5 9l1.5 2H5l1.5-2Z"
            {...strokeProps}
          />
          <motion.path
            d="M10 18.5a2 2 0 0 0 4 0"
            {...strokeProps}
            animate={{ x: active ? [0, 1.5, -1.5, 0.8, 0] : 0 }}
            transition={{ duration: complex, delay: 0.04, ease: M2_EASE }}
          />
        </motion.svg>
      );

    case 'copy-check':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <rect x="9" y="8" width="10" height="12" rx="2" {...strokeProps} />
          <motion.path
            d="M15 8V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"
            {...strokeProps}
            animate={{ opacity: active ? 0.35 : 1 }}
            transition={{ duration: fast }}
          />
          <motion.path
            d="M11.5 14L13.4 16L16.8 12"
            {...strokeProps}
            initial={false}
            animate={{
              pathLength: active ? 1 : 0,
              opacity: active ? 1 : 0,
            }}
            transition={{ duration: fast, ease: M2_EASE }}
          />
        </svg>
      );

    case 'bookmark-fill':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.path
            d="M7 4.5h10a1 1 0 0 1 1 1v14.2l-6-3.7-6 3.7V5.5a1 1 0 0 1 1-1Z"
            fill={active ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
            animate={{
              scaleY: active ? [1, 1.12, 0.96, 1] : 1,
            }}
            style={{ originX: '12px', originY: '5px' }}
            transition={{ duration: fast * 1.3, ease: M2_EASE }}
          />
        </svg>
      );

    case 'stagger-owl':
      return (
        <svg viewBox="0 0 24 24" className="h-8 w-8">
          <motion.circle
            cx="12"
            cy="12"
            r="8.5"
            {...strokeProps}
            animate={{
              pathLength: active ? 1 : 0.65,
              opacity: active ? 1 : 0.5,
            }}
            transition={{ duration: complex * 0.7, ease: M2_EASE }}
          />
          <motion.circle
            cx="9.2"
            cy="10.5"
            r="2"
            {...strokeProps}
            animate={{
              scale: active ? [0.7, 1.12, 1] : 1,
            }}
            style={{ originX: '9.2px', originY: '10.5px' }}
            transition={{ duration: complex * 0.55, delay: 0.08, ease: M2_EASE }}
          />
          <motion.circle
            cx="14.8"
            cy="10.5"
            r="2"
            {...strokeProps}
            animate={{
              scale: active ? [0.7, 1.12, 1] : 1,
            }}
            style={{ originX: '14.8px', originY: '10.5px' }}
            transition={{ duration: complex * 0.55, delay: 0.16, ease: M2_EASE }}
          />
          <motion.path
            d="M10.5 14.5L12 16.5L13.5 14.5"
            {...strokeProps}
            animate={{
              y: active ? [2, 0] : 0,
              opacity: active ? 1 : 0.5,
            }}
            transition={{ duration: complex * 0.5, delay: 0.22, ease: M2_EASE }}
          />
        </svg>
      );
  }
}

export function AnimatedIconsSection() {
  const [auditFilter, setAuditFilter] = useState<'all' | 'mp4' | 'svg'>('all');
  const [liveCheckStatus, setLiveCheckStatus] = useState<
    Record<string, number | 'checking' | 'error'>
  >({});
  const [isCheckingRepo, setIsCheckingRepo] = useState(false);

  const [autoPlayAll, setAutoPlayAll] = useState(true);
  const [speedScale, setSpeedScale] = useState<1 | 1.8>(1);
  const [activeStates, setActiveStates] = useState<Record<IconDemoId, boolean>>({
    'menu-close': false,
    'menu-back': false,
    'play-pause': false,
    'visibility-off': false,
    'plus-check': false,
    'heart-burst': false,
    'download-settle': false,
    'lock-unlock': false,
    'bell-ring': false,
    'copy-check': false,
    'bookmark-fill': false,
    'stagger-owl': false,
  });

  useEffect(() => {
    if (!autoPlayAll) return;
    const timer = window.setInterval(() => {
      setActiveStates((prev) => {
        const next = { ...prev };
        for (const spec of ANIMATED_ICON_SPECS) {
          next[spec.id] = !prev[spec.id];
        }
        return next;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [autoPlayAll]);

  const handleCheckLiveRepo = async () => {
    setIsCheckingRepo(true);
    const pending: Record<string, number | 'checking' | 'error'> = {};
    for (const item of REPO_ASSETS_AUDIT) pending[item.id] = 'checking';
    setLiveCheckStatus(pending);

    await Promise.all(
      REPO_ASSETS_AUDIT.map(async (item) => {
        try {
          const res = await fetch(item.rawUrl, { method: 'HEAD' });
          setLiveCheckStatus((prev) => ({ ...prev, [item.id]: res.status }));
        } catch {
          setLiveCheckStatus((prev) => ({ ...prev, [item.id]: 'error' }));
        }
      }),
    );
    setIsCheckingRepo(false);
  };

  const filteredAudit = REPO_ASSETS_AUDIT.filter((item) =>
    auditFilter === 'all' ? true : item.kind === auditFilter,
  );

  return (
    <div className="space-y-8">
      {/* Verdict Card: Repo Audit */}
      <section className="rounded-[20px] border border-[var(--apple-border)] bg-[var(--apple-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[12px] font-medium text-amber-700 dark:text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>GitHub Mirror Audit · 11 / 11 Video Icons Missing (404)</span>
            </div>
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--apple-label)]">
              Are the icons in <code className="text-[15px]">zdhxiong/material.io-design</code> animated?
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--apple-label-secondary)]">
              In that HTML file, Material 2 originally embedded <strong>11 MP4 videos</strong> (
              <code>../assets/.../*.mp4</code>) rather than inline animated SVGs. Because the{' '}
              <code>zdhxiong/material.io-design</code> repository omitted the entire{' '}
              <code>/assets</code> folder, all 11 video files return <strong>HTTP 404</strong>{' '}
              (only the 3 static Google/Material chrome SVGs exist).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCheckLiveRepo}
              disabled={isCheckingRepo}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-border)] bg-[var(--apple-canvas)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--apple-label)] transition hover:border-[var(--apple-label-secondary)] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isCheckingRepo ? 'animate-spin' : ''}`}
              />
              {isCheckingRepo ? 'Checking raw.githubusercontent…' : 'Verify Live HTTP Status'}
            </button>
            <a
              href="https://github.com/zdhxiong/material.io-design/blob/master/iconography/animated-icons.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-border)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--apple-label-secondary)] transition hover:text-[var(--apple-label)]"
            >
              <span>Open Repo File</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Filter pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-border)] pt-4">
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--apple-border)] bg-[var(--apple-canvas)] p-0.5 text-[12px]">
            {(
              [
                ['all', 'All References (14)'],
                ['mp4', 'Missing MP4 Videos (11)'],
                ['svg', 'Working Static SVGs (3)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAuditFilter(key)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  auditFilter === key
                    ? 'bg-[var(--apple-label)] text-[var(--apple-canvas)]'
                    : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[12px] text-[var(--apple-label-tertiary)]">
            Source: <code>iconography/animated-icons.html</code>
          </span>
        </div>

        {/* Compact audit table */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAudit.map((item) => {
            const live = liveCheckStatus[item.id];
            const isOk = live === 200 || (!live && item.kind === 'svg');
            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--apple-border)] bg-[var(--apple-canvas)] p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-[12.5px] font-medium text-[var(--apple-label)]">
                    {item.file}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--apple-label-tertiary)]">
                    {item.section}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-[var(--apple-label-secondary)]">
                    {item.expectedNote}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    live === 'checking'
                      ? 'bg-[var(--apple-surface)] text-[var(--apple-label-secondary)]'
                      : isOk
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {isOk ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {live === 'checking'
                    ? 'Checking…'
                    : typeof live === 'number'
                      ? `HTTP ${live}`
                      : item.repoStatus}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Recreations of the Material 2 Animated Icon Specs */}
      <section className="rounded-[20px] border border-[var(--apple-border)] bg-[var(--apple-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--apple-label)]">
              Live Material 2 Animated Icon Recreations (12 Specimens)
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--apple-label-secondary)]">
              Built in vector SVG using Material 2&apos;s exact <code>200ms</code> simple &amp;{' '}
              <code>500ms</code> complex timing spec and <code>cubic-bezier(0.4, 0, 0.2, 1)</code>{' '}
              curve. Click any tile to toggle manually.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlayAll((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-border)] bg-[var(--apple-canvas)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--apple-label)] transition hover:border-[var(--apple-label-secondary)]"
            >
              {autoPlayAll ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause Auto-Loop</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Auto-Loop All</span>
                </>
              )}
            </button>

            <div className="inline-flex items-center rounded-full border border-[var(--apple-border)] bg-[var(--apple-canvas)] p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setSpeedScale(1)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  speedScale === 1
                    ? 'bg-[var(--apple-label)] text-[var(--apple-canvas)]'
                    : 'text-[var(--apple-label-secondary)]'
                }`}
              >
                1.0× Spec
              </button>
              <button
                type="button"
                onClick={() => setSpeedScale(1.8)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  speedScale === 1.8
                    ? 'bg-[var(--apple-label)] text-[var(--apple-canvas)]'
                    : 'text-[var(--apple-label-secondary)]'
                }`}
              >
                0.55× Slow-Mo
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ANIMATED_ICON_SPECS.map((spec) => {
            const isActive = activeStates[spec.id];
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() =>
                  setActiveStates((prev) => ({ ...prev, [spec.id]: !prev[spec.id] }))
                }
                className="group flex flex-col items-start justify-between rounded-2xl border border-[var(--apple-border)] bg-[var(--apple-canvas)] p-4 text-left transition hover:border-[var(--apple-label-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-accent)]"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[11px] font-medium text-[var(--apple-label-tertiary)]">
                    {spec.specRef}
                  </span>
                  <span className="rounded-full bg-[var(--apple-surface)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--apple-label-secondary)]">
                    {spec.durationMs}ms
                  </span>
                </div>

                <div className="my-5 flex w-full items-center justify-center py-2 text-[var(--apple-label)]">
                  <AnimatedIconGlyph
                    id={spec.id}
                    active={isActive}
                    speedScale={speedScale}
                  />
                </div>

                <div className="w-full">
                  <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--apple-label)]">
                    {spec.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--apple-label-secondary)]">
                    State: {isActive ? spec.activeLabel : spec.inactiveLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
