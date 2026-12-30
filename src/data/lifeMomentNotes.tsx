import { motion } from 'motion/react';
import { HandDrawnDoodleIcon } from '../components/LocalTimeClock';

export type MomentDoodle =
  | 'paw'
  | 'bowl'
  | 'moon'
  | 'bolt'
  | 'brush'
  | 'camera'
  | 'plane'
  | 'wave'
  | 'sun'
  | 'dumbbell'
  | 'mic'
  | 'crown'
  | 'pin'
  | 'heart'
  | 'glass'
  | 'eyes'
  | 'sparkle';

export interface MomentNoteSpec {
  id: string;
  src: string;
  kind: 'image' | 'video';
  alt: string;
  note: string;
  doodle: MomentDoodle;
}

/**
 * Curated Gochi Hand hover captions & apt hand-sketched doodle icons
 * matching each Life Moment photo/video. Empty note omits the hover pill.
 */
export const LIFE_MOMENT_NOTES: readonly MomentNoteSpec[] = [
  {
    id: 'cat-curious',
    src: '/images/life/cat-curious-1.mp4',
    kind: 'video',
    alt: 'Curious tabby cat tilting its head on the studio floor',
    note: 'get your cat naps plz',
    doodle: 'moon',
  },
  {
    id: 'cafeteria',
    src: '/images/life/life-4419.jpg',
    kind: 'image',
    alt: 'Cafeteria table lunch and laptops with friends',
    note: 'crunching deadlines whilst munching',
    doodle: 'bowl',
  },
  {
    id: 'gym-mirror',
    src: '/images/life/gym-mirror-selfie.jpg',
    kind: 'image',
    alt: 'Post-session gym mirror selfie',
    note: 'you lookin?',
    doodle: 'eyes',
  },
  {
    id: 'airport-group',
    src: '/images/life/life-4408.jpg',
    kind: 'image',
    alt: 'Group photo at the airport before heading out together',
    note: 'zero itinerary, max energy',
    doodle: 'plane',
  },
  {
    id: 'water-scene',
    src: '/images/life/life-1240.jpg',
    kind: 'image',
    alt: 'Scene captured by the water',
    note: 'Channeling ZNMD Farhan',
    doodle: 'camera',
  },
  {
    id: 'mountain-river',
    src: '/images/life/moment-3357.mp4',
    kind: 'video',
    alt: 'Standing in a clear mountain river looking out at karst peaks',
    note: 'skinny dip anyone?',
    doodle: 'wave',
  },
  {
    id: 'mdes-elevator',
    src: '/images/life/mdes-mates-4519.mp4',
    kind: 'video',
    alt: 'M.Des classmates packed into an elevator laughing',
    note: 'feeling lifted with 99 others',
    doodle: 'sparkle',
  },
  {
    id: 'blue-room',
    src: '/images/life/friends-blue-room.jpg',
    kind: 'image',
    alt: 'M.Des friends gathered together smiling in the living room',
    note: 'gg everywhere',
    doodle: 'heart',
  },
  {
    id: 'mirror-five',
    src: '/images/life/life-1453.jpg',
    kind: 'image',
    alt: 'Five friends taking a vertical mirror selfie',
    note: 'proof we left the house',
    doodle: 'camera',
  },
  {
    id: 'rohit-dog',
    src: '/images/life/rohit-dog-1.jpg',
    kind: 'image',
    alt: 'Rohit kissing his dog on the cheek during studio downtime',
    note: 'i mean... idk',
    doodle: 'paw',
  },
  {
    id: 'kaju-expressions',
    src: '/images/life/kaju-five-expressions.mp4',
    kind: 'video',
    alt: 'Kaju cycling through five playful expressions lying down',
    note: 'behold, her majesty',
    doodle: 'crown',
  },
  {
    id: 'sushi-cheers',
    src: '/images/life/moment-3711.mp4',
    kind: 'video',
    alt: 'Cheers with sushi over dinner out with a friend',
    note: 'cultural studies',
    doodle: 'bowl',
  },
  {
    id: 'valley-dog',
    src: '/images/life/valley-mountain-dog.jpg',
    kind: 'image',
    alt: 'Sitting with a dog overlooking a misty green mountain valley',
    note: 'Bro knew a spot',
    doodle: 'pin',
  },
  {
    id: 'misty-dog-path',
    src: '/images/life/moment-2624.mp4',
    kind: 'video',
    alt: 'Dog trotting along a misty mountain village path',
    note: 'bro knows a spot 2',
    doodle: 'pin',
  },
  {
    id: 'grappling',
    src: '/images/life/combined-1-2.mp4',
    kind: 'video',
    alt: 'Grappling sparring clips stitched in sequence on the mat',
    note: 'maxxxing on mats',
    doodle: 'bolt',
  },
  {
    id: 'cafe-mic',
    src: '/images/life/moment-4622.mp4',
    kind: 'video',
    alt: 'Friends laughing around a cafe table with a mini mic',
    note: 'proof that ppl love me',
    doodle: 'heart',
  },
  {
    id: 'sunset-roof',
    src: '/images/life/moment-4937.mp4',
    kind: 'video',
    alt: 'Glowing orange sunset sky above neighborhood rooftops',
    note: 'sucker for sun',
    doodle: 'sun',
  },
  {
    id: 'spring-rolls',
    src: '/images/life/moment-0769.mp4',
    kind: 'video',
    alt: 'Cheers with fresh rice paper spring rolls at dinner',
    note: '',
    doodle: 'bowl',
  },
  {
    id: 'cat-rest',
    src: '/images/life/cat-rest-2.mp4',
    kind: 'video',
    alt: 'Tabby cat lounging peacefully between work sprints',
    note: 'Rage baiting Rambo',
    doodle: 'paw',
  },
  {
    id: 'outdoor-friends',
    src: '/images/life/life-1934.jpg',
    kind: 'image',
    alt: 'Outdoor moment shared with friends',
    note: 'bia-viet',
    doodle: 'glass',
  },
  {
    id: 'studio-critique',
    src: '/images/life/moment-4862.mp4',
    kind: 'video',
    alt: 'Studio critique session and remote design call',
    note: 'hackathon product pitches',
    doodle: 'mic',
  },
];

export const LIFE_MOMENT_NOTE_BY_SRC = new Map<string, MomentNoteSpec>(
  LIFE_MOMENT_NOTES.map((m) => [m.src, m]),
);

export function MomentDoodleIcon({ kind }: { kind: MomentDoodle }) {
  if (
    kind === 'paw' ||
    kind === 'bowl' ||
    kind === 'moon' ||
    kind === 'bolt' ||
    kind === 'brush'
  ) {
    return <HandDrawnDoodleIcon kind={kind} />;
  }

  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'camera':
      return (
        <svg {...common}>
          <path d="M4.5 9.2c0-1.1.9-1.9 2-1.9h1.6l1.4-2h5l1.4 2h1.6c1.1 0 2 .8 2 1.9v7.6c0 1.1-.9 2-2 2h-11c-1.1 0-2-.9-2-2V9.2Z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      );
    case 'plane':
      return (
        <svg {...common}>
          <path d="M4 13.5l16-6.5-5.5 14-2.8-5.5L4 13.5Z" />
          <path d="M11.7 15.5l4-4" />
        </svg>
      );
    case 'wave':
      return (
        <svg {...common}>
          <path d="M3 10.5c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 3.2-1.8 5-1" />
          <path d="M3 15.5c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 3.2-1.8 5-1" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18" />
        </svg>
      );
    case 'dumbbell':
      return (
        <svg {...common}>
          <path d="M5 9v6M8 7v10M16 7v10M19 9v6M8 12h8" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9.2" y="4" width="5.6" height="9.5" rx="2.8" />
          <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9.5 20.5h5" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...common}>
          <path d="M3.5 17.5L5.2 7.5l4.4 4.2L12 6.5l2.4 5.2 4.4-4.2 1.7 10H3.5Z" />
          <path d="M5 20h14" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...common}>
          <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M12 19.6s-7-4.4-8.4-8.3C2.4 8.2 4.6 5.4 7.6 5.4c1.9 0 3.4 1.1 4.4 2.5 1-1.4 2.5-2.5 4.4-2.5 3 0 5.2 2.8 4 5.9-1.4 3.9-8.4 8.3-8.4 8.3Z" />
        </svg>
      );
    case 'glass':
      return (
        <svg {...common}>
          <path d="M6.5 4.5h11l-1 11.5a4.5 4.5 0 0 1-9 0l-1-11.5Z" />
          <path d="M7.2 8.5h9.6" />
          <path d="M9 19.5h6" />
        </svg>
      );
    case 'eyes':
      return (
        <svg {...common}>
          <ellipse cx="8" cy="12" rx="3" ry="4" />
          <ellipse cx="16" cy="12" rx="3" ry="4" />
          <circle cx="8.8" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="16.8" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...common}>
          <path d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6-6.6-1.9 6.6-1.9L12 3.5Z" />
        </svg>
      );
  }
}

/**
 * Animated hand-sketched hover / tap hint badge rotated 180deg so the hand
 * points downward into the photos below (matches LocalTimeClock's 1.7px stroke).
 * Supports two rhythmic tap effects:
 * - 'ripple': concentric expanding rings radiating cleanly outside the pill border
 * - 'sparks': radial burst lines shooting out in a circle and fading away per tap
 */
export function HandHintBadge({
  mode,
  effect = 'ripple',
  className = '',
}: {
  mode: 'desktop' | 'mobile' | 'responsive';
  effect?: 'ripple' | 'sparks';
  className?: string;
}) {
  const sparkAngles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-20 inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] px-2.5 py-1 text-[var(--apple-label-primary)] shadow-[var(--shadow-apple-sm)] ${className}`}
    >
      <div className="relative flex h-5 w-5 items-center justify-center overflow-visible">
        {effect === 'ripple' ? (
          <>
            {/* Natural exterior expanding ripple extending outside the pill edge */}
            <motion.span
              className="pointer-events-none absolute bottom-0 h-4 w-4 rounded-full border border-[var(--apple-label-primary)]/45"
              animate={{ scale: [0.6, 2.55], opacity: [0.65, 0] }}
              transition={{
                duration: 1.75,
                repeat: Infinity,
                repeatDelay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            <motion.span
              className="pointer-events-none absolute bottom-0 h-4 w-4 rounded-full border border-[var(--apple-label-primary)]/28"
              animate={{ scale: [0.5, 2.1], opacity: [0.5, 0] }}
              transition={{
                duration: 1.75,
                delay: 0.22,
                repeat: Infinity,
                repeatDelay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </>
        ) : (
          /* Circular radiating burst lines emitted outward on every tap */
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 overflow-visible text-[var(--apple-label-primary)]"
          >
            {sparkAngles.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 22 22)`}>
                <motion.line
                  x1="22"
                  y1="14"
                  x2="22"
                  y2="9"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  animate={{
                    y1: [16, 8],
                    y2: [12, 3],
                    opacity: [0, 0.78, 0],
                  }}
                  transition={{
                    duration: 1.15,
                    times: [0, 0.25, 1],
                    repeat: Infinity,
                    repeatDelay: 0.9,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </g>
            ))}
          </svg>
        )}

        {/* Outer static 180deg rotation so motion y-tap stays pointed cleanly downward */}
        <div style={{ transform: 'rotate(180deg)' }} className="relative z-10 flex items-center justify-center">
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ y: [0, -2.5, 0] }}
            transition={{
              duration: 1.75,
              repeat: Infinity,
              repeatDelay: 0.45,
              ease: [0.4, 0, 0.2, 1],
            }}
          >
            <path d="M9.5 12V6.2a1.6 1.6 0 0 1 3.2 0V11" />
            <path d="M12.7 10.6a1.4 1.4 0 0 1 2.8 0V12" />
            <path d="M15.5 11.8a1.4 1.4 0 0 1 2.7.2v3.2a5.2 5.2 0 0 1-5.2 5.2h-.6a5.4 5.4 0 0 1-4.8-2.9l-2.3-4.2a1.4 1.4 0 0 1 2.2-1.6l2 1.8" />
          </motion.svg>
        </div>
      </div>
      {mode === 'responsive' ? (
        <>
          <span
            style={{ fontFamily: '"Gochi Hand", cursive' }}
            className="hidden -rotate-2 text-[14.5px] leading-none tracking-[0.02em] sm:inline"
          >
            hover
          </span>
          <span
            style={{ fontFamily: '"Gochi Hand", cursive' }}
            className="inline -rotate-2 text-[14.5px] leading-none tracking-[0.02em] sm:hidden"
          >
            tap
          </span>
        </>
      ) : (
        <span
          style={{ fontFamily: '"Gochi Hand", cursive' }}
          className="-rotate-2 text-[14.5px] leading-none tracking-[0.02em]"
        >
          {mode === 'desktop' ? 'hover' : 'tap'}
        </span>
      )}
    </div>
  );
}
