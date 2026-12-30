import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  playBellChime,
  playBookCloseFolio,
  playBookCloseLeather,
  playBookLevitate,
  playBookOpen,
  playBookOpenGentle,
  playBookOpenSpine,
  playBookThud,
  playBookThudCloth,
  playBookThudMoleskine,
  playCardClick,
  playCardstockSlide,
  playCeramicTap,
  playGlassBellPure,
  playGlassSheetRise,
  playMagneticSnap,
  playMicroHover,
  playMinimalToastPing,
  playNavClick,
  playPageFlipFlick,
  playPageFlipRag,
  playPageFlipVelvet,
  playPaperRustle,
  playPauseTone,
  playStartChime,
  playPortraitHover,
  playPrinterHover,
  playSkipTick,
  playSoftDismissWhoosh,
  playSoftErrorThud,
  playSuccessChime,
  playTap,
  playTick,
  playWarmCopyPing,
  playWoodPop,
  setSoundEnabled,
} from '../../utils/soundEngine';
import { useSoundEnabled } from '../../utils/useSoundEnabled';

interface SoundSpec {
  id: string;
  name: string;
  fnName: string;
  status: 'in-use' | 'option';
  recommendedFor: string;
  character: string;
  play: () => void;
}

interface SoundGroup {
  tier: string;
  title: string;
  summary: string;
  specs: SoundSpec[];
}

const SOUND_LIBRARY_GROUPS: SoundGroup[] = [
  {
    tier: 'Tier 01 · Live Clicks & Detents',
    title: 'Active Controls, Toggles & Exploration Options',
    summary:
      'Crisp, weighted Web Audio impulses for committed clicks, segmented switches, filters, and carousel transport controls.',
    specs: [
      {
        id: 'tick',
        name: 'Detent Tick',
        fnName: 'playTick()',
        status: 'in-use',
        recommendedFor: 'Segmented switches, category chips, TOC modes',
        character: 'Tight mechanical micro-detent (~18ms)',
        play: playTick,
      },
      {
        id: 'nav-click',
        name: 'Navigation Click',
        fnName: 'playNavClick()',
        status: 'in-use',
        recommendedFor: 'Top navbar links, route changes, footer links',
        character: 'Soft tactile click (~35ms)',
        play: playNavClick,
      },
      {
        id: 'card-click',
        name: 'Project Card Detent',
        fnName: 'playCardClick()',
        status: 'in-use',
        recommendedFor: 'Opening any Featured Work or /work card',
        character: 'Warm low-mid detent (240→118Hz)',
        play: playCardClick,
      },
      {
        id: 'ceramic-tap',
        name: 'Ceramic Tap',
        fnName: 'playCeramicTap()',
        status: 'option',
        recommendedFor: 'Recommended upgrade for primary buttons & pills',
        character: 'Clean porcelain tick (~28ms)',
        play: playCeramicTap,
      },
      {
        id: 'magnetic-snap',
        name: 'Magnetic Snap',
        fnName: 'playMagneticSnap()',
        status: 'option',
        recommendedFor: 'Recommended for carousel snapping & drag drop',
        character: 'Damped magnetic detent (~32ms)',
        play: playMagneticSnap,
      },
      {
        id: 'wood-pop',
        name: 'Wood Toggle Pop',
        fnName: 'playWoodPop()',
        status: 'option',
        recommendedFor: 'Playful toggle switches & sticker interactions',
        character: 'Warm rising pop (340→610Hz)',
        play: playWoodPop,
      },
    ],
  },
  {
    tier: 'Tier 02 · Book Interaction Sound Lab',
    title: 'Curated 3D Leather Journal Sound Options',
    summary:
      'Subtle, natural material sound options specifically tuned for every state of the 3D journal (landing thud, opening, page flips, and closing). Audition and pick your favorites — recommendations marked below.',
    specs: [
      {
        id: 'book-thud',
        name: 'Soft Desk Thud ★',
        fnName: 'playBookThud()',
        status: 'in-use',
        recommendedFor: 'Recommended for Close Landing — natural low weight on white desk',
        character: 'Damped body + muted paper slap',
        play: playBookThud,
      },
      {
        id: 'book-thud-cloth',
        name: 'Heavy Cloth Drop',
        fnName: 'playBookThudCloth()',
        status: 'option',
        recommendedFor: 'Alternative landing — deeper, softer linen hardcover feel',
        character: 'Ultra-low rounded thump (~160ms)',
        play: playBookThudCloth,
      },
      {
        id: 'book-thud-moleskine',
        name: 'Moleskine Settle',
        fnName: 'playBookThudMoleskine()',
        status: 'option',
        recommendedFor: 'Alternative landing — lighter, crisper notebook tap',
        character: 'Tight leather body + subtle tap',
        play: playBookThudMoleskine,
      },
      {
        id: 'book-open',
        name: 'Journal Spread Open',
        fnName: 'playBookOpen()',
        status: 'in-use',
        recommendedFor: 'Current Open — soft weighted lift',
        character: 'Warm sine drop (210→110Hz)',
        play: playBookOpen,
      },
      {
        id: 'book-open-gentle',
        name: 'Gentle Cover Lift ★',
        fnName: 'playBookOpenGentle()',
        status: 'option',
        recommendedFor: 'Recommended Open — airy paper sweep feels most tactile',
        character: 'Filtered soft cover air-rush (~180ms)',
        play: playBookOpenGentle,
      },
      {
        id: 'book-open-spine',
        name: 'Warm Spine Creak',
        fnName: 'playBookOpenSpine()',
        status: 'option',
        recommendedFor: 'Alternative Open — understated cloth binding settle',
        character: 'Soft muted triangle bend',
        play: playBookOpenSpine,
      },
      {
        id: 'page-flip-rag',
        name: 'Crisp Rag Paper ★',
        fnName: 'playPageFlipRag()',
        status: 'option',
        recommendedFor: 'Recommended Page Flip — light cotton paper curve',
        character: 'Bandpass paper sweep (~110ms)',
        play: playPageFlipRag,
      },
      {
        id: 'page-flip-velvet',
        name: 'Velvet Page Brush',
        fnName: 'playPageFlipVelvet()',
        status: 'option',
        recommendedFor: 'Alternative Page Flip — slower, warmer matte texture',
        character: 'Low-pass gentle page slide (~160ms)',
        play: playPageFlipVelvet,
      },
      {
        id: 'page-flip-flick',
        name: 'Quick Thumb Flick',
        fnName: 'playPageFlipFlick()',
        status: 'option',
        recommendedFor: 'Alternative Page Flip — snappy rapid paging',
        character: 'Short crisp paper transient (~55ms)',
        play: playPageFlipFlick,
      },
      {
        id: 'book-close-folio',
        name: 'Soft Folio Close ★',
        fnName: 'playBookCloseFolio()',
        status: 'option',
        recommendedFor: 'Recommended Close — calm pre-landing cover fold',
        character: 'Gentle muted tone (180→72Hz)',
        play: playBookCloseFolio,
      },
      {
        id: 'book-close-leather',
        name: 'Leather Cover Clap',
        fnName: 'playBookCloseLeather()',
        status: 'option',
        recommendedFor: 'Alternative Close — dry tactile leather shut',
        character: 'Short low-pass slap (~50ms)',
        play: playBookCloseLeather,
      },
      {
        id: 'book-levitate',
        name: 'Book Levitation',
        fnName: 'playBookLevitate()',
        status: 'in-use',
        recommendedFor: 'Hovering sticker cluster proximity zone',
        character: 'Gentle upward air resonance',
        play: playBookLevitate,
      },
    ],
  },
  {
    tier: 'Tier 03 · Desk & Paper Objects',
    title: 'Resume Printer & Tactile Desk Cues',
    summary:
      'Physical material sounds for the ejected resume sheet and sticky notes.',
    specs: [
      {
        id: 'printer-hover',
        name: 'Printer Hinge Lift',
        fnName: 'playPrinterHover()',
        status: 'in-use',
        recommendedFor: 'Hovering the footer JB·01 resume copier',
        character: 'Compact mechanical hinge lift',
        play: playPrinterHover,
      },
      {
        id: 'paper-rustle',
        name: 'Paper Turn Rustle',
        fnName: 'playPaperRustle()',
        status: 'option',
        recommendedFor: 'Sticky note lift & paper drag cues',
        character: 'Filtered short paper sweep (~90ms)',
        play: playPaperRustle,
      },
      {
        id: 'cardstock-slide',
        name: 'Cardstock Slide',
        fnName: 'playCardstockSlide()',
        status: 'option',
        recommendedFor: 'Resume sheet eject & card glide',
        character: 'Soft low-pass matte slide (~140ms)',
        play: playCardstockSlide,
      },
    ],
  },
  {
    tier: 'Tier 03 · Transitions, Audio & Confirmations',
    title: 'Modals, Narration Controls & Feedback Chimes',
    summary:
      'Refined tonal cues for lightbox transitions, case-study audio narration, clipboard copies, and calm notifications.',
    specs: [
      {
        id: 'tap',
        name: 'Surface Tap',
        fnName: 'playTap()',
        status: 'in-use',
        recommendedFor: 'Light secondary toggles & lightbox open',
        character: 'Muted felt tap (~34ms)',
        play: playTap,
      },
      {
        id: 'play-chime',
        name: 'Play Chime',
        fnName: 'playStartChime()',
        status: 'in-use',
        recommendedFor: 'Audio narration start',
        character: 'Warm soft chime',
        play: playStartChime,
      },
      {
        id: 'pause-tone',
        name: 'Pause Tone',
        fnName: 'playPauseTone()',
        status: 'in-use',
        recommendedFor: 'Audio narration pause & dismiss',
        character: 'Soft descending tone',
        play: playPauseTone,
      },
      {
        id: 'skip-back',
        name: 'Skip −15s',
        fnName: "playSkipTick('back')",
        status: 'in-use',
        recommendedFor: 'Audio narration rewind',
        character: 'Compact rewind pulse',
        play: () => playSkipTick('back'),
      },
      {
        id: 'skip-forward',
        name: 'Skip +15s',
        fnName: "playSkipTick('forward')",
        status: 'in-use',
        recommendedFor: 'Audio narration forward',
        character: 'Compact forward pulse',
        play: () => playSkipTick('forward'),
      },
      {
        id: 'success',
        name: 'Success Chord',
        fnName: 'playSuccessChime()',
        status: 'in-use',
        recommendedFor: 'Copy email, copy link, save decision',
        character: 'Gentle two-note harmonic fifth',
        play: playSuccessChime,
      },
      {
        id: 'bell',
        name: 'Bell Chime',
        fnName: 'playBellChime()',
        status: 'in-use',
        recommendedFor: 'Subtle notification accent',
        character: 'High overtone bell',
        play: playBellChime,
      },
      {
        id: 'glass-rise',
        name: 'Glass Sheet Rise',
        fnName: 'playGlassSheetRise()',
        status: 'option',
        recommendedFor: 'Recommended for ResumeLightbox & drawer open',
        character: 'Silky ascending tone (280→520Hz)',
        play: playGlassSheetRise,
      },
      {
        id: 'dismiss-whoosh',
        name: 'Soft Dismiss',
        fnName: 'playSoftDismissWhoosh()',
        status: 'option',
        recommendedFor: 'Recommended for Escape / backdrop modal close',
        character: 'Quiet descending sigh (~95ms)',
        play: playSoftDismissWhoosh,
      },
      {
        id: 'warm-copy-ping',
        name: 'Warm Copy Ping',
        fnName: 'playWarmCopyPing()',
        status: 'option',
        recommendedFor: 'Alternative to Success Chord for Copy Email',
        character: 'Clean D5→A5 sine interval',
        play: playWarmCopyPing,
      },
      {
        id: 'glass-bell-pure',
        name: 'Pure Glass Bell',
        fnName: 'playGlassBellPure()',
        status: 'option',
        recommendedFor: 'Alternative for toast confirmations & milestones',
        character: 'Airy C6 harmonic ring (~420ms)',
        play: playGlassBellPure,
      },
      {
        id: 'minimal-toast',
        name: 'Minimal Toast Ping',
        fnName: 'playMinimalToastPing()',
        status: 'option',
        recommendedFor: 'Subtle clipboard or bookmark toast',
        character: 'Short rising G5→B5 whisper',
        play: playMinimalToastPing,
      },
      {
        id: 'error-thud',
        name: 'Soft Error Thud',
        fnName: 'playSoftErrorThud()',
        status: 'option',
        recommendedFor: 'Form validation or blocked action feedback',
        character: 'Low muted triangle thud',
        play: playSoftErrorThud,
      },
      {
        id: 'portrait-hover',
        name: 'Portrait Rustle',
        fnName: 'playPortraitHover()',
        status: 'in-use',
        recommendedFor: 'Hovering About portrait card',
        character: 'Gentle matte paper tap',
        play: playPortraitHover,
      },
      {
        id: 'micro-hover',
        name: 'Micro Hover Whisper',
        fnName: 'playMicroHover()',
        status: 'in-use',
        recommendedFor: 'Ultra-quiet Life Moments gallery tiles',
        character: 'Feather-light 12ms air tick',
        play: playMicroHover,
      },
    ],
  },
];

export function SoundArchitectureSection() {
  const soundEnabled = useSoundEnabled();
  const [filter, setFilter] = useState<'all' | 'in-use' | 'option'>('all');
  const [lastPlayedId, setLastPlayedId] = useState<string | null>(null);

  const handleAudition = (spec: SoundSpec) => {
    if (!soundEnabled) {
      setSoundEnabled(true);
    }
    spec.play();
    setLastPlayedId(spec.id);
    window.setTimeout(() => {
      setLastPlayedId((prev) => (prev === spec.id ? null : prev));
    }, 320);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="type-eyebrow text-[var(--apple-label-tertiary)]">
            Sound Studio &amp; Architecture
          </p>
          <h1 className="type-title-1 mt-1">
            Tactile Sound Library
          </h1>
          <p className="type-body mt-2 text-[var(--apple-label-secondary)]">
            Unified view of every active sound in your portfolio plus 12 new curated Web Audio options tailored to your calm, physical aesthetic. Lucide Icons have been removed from this page so audio exploration stays focused.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) playTick();
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] px-4 py-2 text-[12.5px] font-medium text-[var(--apple-label-primary)] shadow-[var(--shadow-apple-subtle)] transition-colors hover:border-[var(--apple-separator-strong)]"
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>Global Sound: {soundEnabled ? 'Enabled' : 'Muted'}</span>
        </button>
      </div>

      {/* Filter pills: All / In Use / New Options */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['all', 'All Sounds (36)'],
            ['in-use', 'Currently In Use (16)'],
            ['option', 'Options to Try (20)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              playTick();
              setFilter(id);
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              filter === id
                ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                : 'border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-10">
        {SOUND_LIBRARY_GROUPS.map((group) => {
          const visibleSpecs = group.specs.filter((s) => filter === 'all' || s.status === filter);
          if (visibleSpecs.length === 0) return null;
          return (
            <section key={group.tier} className="space-y-4">
              <div className="border-b border-[var(--apple-separator-subtle)] pb-3">
                <p className="type-eyebrow text-[var(--apple-label-tertiary)]">
                  {group.tier}
                </p>
                <h2 className="type-title-3 mt-1">
                  {group.title}
                </h2>
                <p className="mt-1 text-[13.5px] text-[var(--apple-label-secondary)]">
                  {group.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleSpecs.map((spec) => {
                  const isPlaying = lastPlayedId === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => handleAudition(spec)}
                      className={`group flex cursor-pointer flex-col justify-between rounded-[16px] border p-4 text-left transition-all duration-200 active:scale-[0.985] ${
                        isPlaying
                          ? 'border-[var(--apple-label-primary)] bg-[var(--apple-surface-elevated)] shadow-[var(--shadow-apple-pill)]'
                          : 'border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-[14px] font-semibold text-[var(--apple-label-primary)]">
                              {spec.name}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-1.5 py-[1px] text-[10px] font-medium ${
                                spec.status === 'in-use'
                                  ? 'bg-[var(--apple-label-primary)]/10 text-[var(--apple-label-primary)]'
                                  : 'bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                              }`}
                            >
                              {spec.status === 'in-use' ? 'Live' : 'Option'}
                            </span>
                          </div>
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] transition-colors ${
                              isPlaying
                                ? 'border-[var(--apple-label-primary)] bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                                : 'border-[var(--apple-separator)] bg-[var(--apple-bg)] text-[var(--apple-label-secondary)] group-hover:text-[var(--apple-label-primary)]'
                            }`}
                            aria-hidden="true"
                          >
                            <Volume2 size={13} />
                          </span>
                        </div>
                        <p className="mt-1.5 text-[12.5px] leading-[1.45] text-[var(--apple-label-secondary)]">
                          {spec.recommendedFor}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--apple-separator-subtle)] pt-2.5 text-[11px]">
                        <span className="font-medium text-[var(--apple-label-primary)] tabular-nums">
                          {spec.fnName}
                        </span>
                        <span className="truncate text-[var(--apple-label-tertiary)]">
                          {spec.character}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
