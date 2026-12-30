import { useMemo, useState } from 'react';
import { Check, Copy, GripVertical, RotateCcw, Search } from 'lucide-react';
import { StickyNote, STICKY_COLOR_THEMES } from '../StickyNote';
import {
  STICKY_WALL_TESTIMONIALS,
  type StickyWallTestimonial,
} from '../../data/stickyTestimonials';
import {
  COLLABORATORS_DATABASE,
  COLLABORATOR_BY_NAME,
  type CollaboratorRecord,
} from '../../data/collaborators';

type AvatarStyle = 'square' | 'circle-zoom' | 'badge-border';
type InkPreset = 'soft-ink' | 'ballpoint' | 'graphite';
type V2Font = 'gochi' | 'kalam' | 'caveat' | 'patrick' | 'handlee';

const INK_OPTIONS: Record<InkPreset, { label: string; color: string; shadow: string }> = {
  'soft-ink': {
    label: 'Soft Ink',
    color: '#44403C',
    shadow: 'none',
  },
  ballpoint: {
    label: 'Blue Pen',
    color: '#2A4365',
    shadow: 'none',
  },
  graphite: {
    label: 'Pencil',
    color: '#52504B',
    shadow: 'none',
  },
};

const FONT_OPTIONS: { id: V2Font; label: string; family: string; scale: number }[] = [
  { id: 'kalam', label: 'Kalam', family: '"Kalam", cursive', scale: 1 },
  { id: 'caveat', label: 'Caveat', family: '"Caveat", cursive', scale: 1.24 },
  { id: 'patrick', label: 'Patrick', family: '"Patrick Hand", cursive', scale: 1.05 },
  { id: 'gochi', label: 'Gochi', family: '"Gochi Hand", cursive', scale: 1.02 },
  { id: 'handlee', label: 'Handlee', family: '"Handlee", cursive', scale: 1 },
];

const V2_PAPER_PALETTES: Record<
  StickyWallTestimonial['theme'],
  { bg: string; adhesive: string; highlight: string; edge: string }
> = {
  yellow: {
    bg: 'linear-gradient(155deg, #FFF7B2 0%, #FDF19B 55%, #F8E77D 100%)',
    adhesive: 'rgba(218, 196, 86, 0.22)',
    highlight: 'rgba(255, 165, 130, 0.36)',
    edge: 'rgba(182, 160, 56, 0.25)',
  },
  pink: {
    bg: 'linear-gradient(155deg, #FFE1EE 0%, #FFD4E6 55%, #FAC2DA 100%)',
    adhesive: 'rgba(219, 148, 180, 0.22)',
    highlight: 'rgba(255, 224, 118, 0.45)',
    edge: 'rgba(196, 118, 152, 0.22)',
  },
  blue: {
    bg: 'linear-gradient(155deg, #D9EEFF 0%, #CBE6FC 55%, #B8DCFA 100%)',
    adhesive: 'rgba(116, 165, 209, 0.22)',
    highlight: 'rgba(255, 232, 120, 0.44)',
    edge: 'rgba(92, 140, 186, 0.22)',
  },
  green: {
    bg: 'linear-gradient(155deg, #DEF7D1 0%, #D1F2C0 55%, #BCE8A6 100%)',
    adhesive: 'rgba(122, 179, 98, 0.22)',
    highlight: 'rgba(255, 230, 115, 0.45)',
    edge: 'rgba(95, 152, 74, 0.22)',
  },
};

function renderHighlightedQuote(quote: string, phrase: string | undefined, highlightBg: string) {
  if (!phrase) return quote;
  const idx = quote.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx === -1) return quote;
  const before = quote.slice(0, idx);
  const match = quote.slice(idx, idx + phrase.length);
  const after = quote.slice(idx + phrase.length);
  return (
    <>
      {before}
      <mark
        className="rounded-[3px] px-1 py-[1px] text-inherit"
        style={{
          background: `linear-gradient(102deg, transparent 0%, ${highlightBg} 6%, ${highlightBg} 94%, transparent 100%)`,
          boxDecorationBreak: 'clone',
          WebkitBoxDecorationBreak: 'clone',
        }}
      >
        {match}
      </mark>
      {after}
    </>
  );
}

function StickyNoteV2Card({
  note,
  avatarStyle,
  ink,
  font,
  showTape,
  showCurl,
  zoom,
  circleGap,
}: {
  note: StickyWallTestimonial;
  avatarStyle: AvatarStyle;
  ink: InkPreset;
  font: V2Font;
  showTape: boolean;
  showCurl: boolean;
  zoom: number;
  circleGap: number;
}) {
  const paper = V2_PAPER_PALETTES[note.theme];
  const inkSpec = INK_OPTIONS[ink];
  const fontSpec = FONT_OPTIONS.find((f) => f.id === font) ?? FONT_OPTIONS[0];
  const collab = COLLABORATOR_BY_NAME.get(note.authorName);
  const paperSolid =
    note.theme === 'yellow'
      ? '#FDF19B'
      : note.theme === 'pink'
        ? '#FFD4E6'
        : note.theme === 'blue'
          ? '#CBE6FC'
          : '#D1F2C0';
  const roleDisplay = collab
    ? `${collab.designation} @${collab.company}`
    : note.designation.replace(/,\s*/, ' @');

  return (
    <div
      className="group relative flex w-full max-w-[292px] flex-col justify-between transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0"
      style={{
        minHeight: '272px',
        padding: '28px 26px 24px',
        background: paper.bg,
        borderRadius: '2px 2px 3px 2px',
        transform: `rotate(${(note.restRotate * 0.72).toFixed(2)}deg)`,
        border: `1px solid ${paper.edge}`,
        boxShadow: showCurl
          ? '0 1px 1px rgba(0,0,0,0.06), 0 8px 18px -6px rgba(0,0,0,0.16), 10px 14px 20px -12px rgba(0,0,0,0.22)'
          : '0 1px 2px rgba(0,0,0,0.06), 0 6px 14px -6px rgba(0,0,0,0.14)',
      }}
    >
      {/* Subtle paper fiber grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 180 180\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
        }}
      />

      {/* Adhesive band along top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[34px]"
        style={{
          background: `linear-gradient(to bottom, ${paper.adhesive} 0%, transparent 100%)`,
          borderBottom: '1px solid rgba(0,0,0,0.03)',
        }}
      />

      {/* Optional translucent scotch tape piece */}
      {showTape && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-[20px] w-[72px] -translate-x-1/2 -rotate-1 rounded-[1px]"
          style={{
            background: 'rgba(255, 255, 255, 0.48)',
            backdropFilter: 'blur(2px)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            border: '1px solid rgba(255,255,255,0.55)',
          }}
        />
      )}

      {/* Subtle lifted bottom-right corner curl shadow */}
      {showCurl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-[36px] w-[36px]"
          style={{
            background:
              'linear-gradient(315deg, rgba(0,0,0,0.09) 0%, rgba(255,255,255,0.45) 48%, transparent 56%)',
          }}
        />
      )}

      {/* Handwritten Quote — softer ink, regular weight, generous line height */}
      <p
        className="relative z-10 text-left [text-wrap:pretty]"
        style={{
          fontFamily: fontSpec.family,
          fontSize: `${Math.round(16 * fontSpec.scale)}px`,
          fontWeight: 400,
          lineHeight: 1.44,
          letterSpacing: '0.014em',
          color: inkSpec.color,
          textShadow: inkSpec.shadow,
        }}
      >
        “{renderHighlightedQuote(note.quote, note.highlightPhrase, paper.highlight)}”
      </p>

      {/* Author Footer — dual-circle lockup (company circle behind person avatar with negative space) */}
      <div className="relative z-10 mt-6 flex items-center gap-3">
        {(() => {
          const initials = note.authorName
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const avatarInner = note.avatarUrl ? (
            <img
              src={note.avatarUrl}
              alt={note.authorName}
              className={`h-full w-full object-cover object-top ${
                avatarStyle === 'square'
                  ? 'rounded-[8px]'
                  : avatarStyle === 'badge-border'
                    ? 'rounded-[9px]'
                    : 'rounded-full'
              }`}
              style={{ transform: `scale(${zoom})` }}
            />
          ) : (
            <span
              aria-hidden="true"
              className={`flex h-full w-full items-center justify-center bg-black/10 text-[12px] font-semibold text-black/75 ${
                avatarStyle === 'square'
                  ? 'rounded-[8px]'
                  : avatarStyle === 'badge-border'
                    ? 'rounded-[9px]'
                    : 'rounded-full'
              }`}
            >
              {initials}
            </span>
          );

          const personFrame =
            avatarStyle === 'square' ? (
              <div className="relative z-10 h-[42px] w-[42px] shrink-0 overflow-hidden rounded-[8px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] ring-1 ring-black/10">
                {avatarInner}
              </div>
            ) : avatarStyle === 'badge-border' ? (
              <div className="relative z-10 h-[42px] w-[42px] shrink-0 overflow-hidden rounded-[11px] bg-white p-[2px] shadow-[0_2px_7px_rgba(0,0,0,0.12)] ring-1 ring-black/10">
                {avatarInner}
              </div>
            ) : (
              <div className="relative z-10 h-[42px] w-[42px] shrink-0 overflow-hidden rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] ring-1 ring-black/10">
                {avatarInner}
              </div>
            );

          if (!collab?.companyLogoUrl) {
            return personFrame;
          }

          return (
            <div className="flex shrink-0 items-center">
              {personFrame}
              <div
                style={{ marginLeft: `${circleGap}px` }}
                className="relative z-0 h-[42px] w-[42px] shrink-0 overflow-hidden rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.1)] ring-1 ring-black/10 transition-[margin] duration-150"
              >
                <img
                  src={collab.companyLogoUrl}
                  alt={collab.company}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          );
        })()}

        <div className="min-w-0 leading-tight">
          <p
            className="text-[13.5px] font-semibold tracking-[-0.015em]"
            style={{ color: inkSpec.color }}
          >
            {note.authorName}
          </p>
          <p
            className="mt-[2px] text-[11.5px] font-medium tracking-[-0.005em]"
            style={{ color: inkSpec.color, opacity: 0.78 }}
          >
            {roleDisplay}
          </p>
        </div>
      </div>
    </div>
  );
}

function CompanyBrandBadge({ record }: { record?: CollaboratorRecord }) {
  if (!record) return null;
  if (record.companyLogoUrl) {
    return (
      <span className="inline-flex items-center gap-1">
        <img
          src={record.companyLogoUrl}
          alt={record.company}
          className="h-4 w-4 shrink-0 rounded-[4px] object-cover ring-1 ring-black/10"
        />
        {record.secondaryLogoUrl && (
          <img
            src={record.secondaryLogoUrl}
            alt={record.company}
            className="h-4 w-4 shrink-0 rounded-[4px] bg-white object-contain ring-1 ring-black/10"
          />
        )}
      </span>
    );
  }
  if (record.companyBrandKey === 'microsoft') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-label="Microsoft" className="shrink-0">
        <rect x="1" y="1" width="6.2" height="6.2" fill="#F25022" />
        <rect x="8.8" y="1" width="6.2" height="6.2" fill="#7FBA00" />
        <rect x="1" y="8.8" width="6.2" height="6.2" fill="#00A4EF" />
        <rect x="8.8" y="8.8" width="6.2" height="6.2" fill="#FFB900" />
      </svg>
    );
  }
  if (record.companyBrandKey === 'citibank') {
    return (
      <span
        aria-label="Citibank"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-[#003B70] text-[9px] font-bold text-white"
      >
        c
      </span>
    );
  }
  if (record.companyBrandKey === 'stallsync') {
    return (
      <span
        aria-label="StallSync"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-[#0F3D2E] text-[9px] font-bold text-[#F6F2E8]"
      >
        S
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-black/10 text-[9px] font-semibold text-black/70"
    >
      {record.company[0]}
    </span>
  );
}

export function StickyNotesLabSection() {
  const [avatarStyle, setAvatarStyle] = useState<AvatarStyle>('square');
  const [ink, setInk] = useState<InkPreset>('soft-ink');
  const [font, setFont] = useState<V2Font>('gochi');
  const [showTape, setShowTape] = useState(true);
  const [showCurl, setShowCurl] = useState(true);
  const [avatarZoom, setAvatarZoom] = useState(1.18);
  const [circleGap, setCircleGap] = useState(-14);

  const [orderedIds, setOrderedIds] = useState<string[]>(() =>
    COLLABORATORS_DATABASE.map((c) => c.id),
  );
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [dbSearch, setDbSearch] = useState('');
  const [copiedOrder, setCopiedOrder] = useState(false);

  const orderedCollaborators = useMemo(() => {
    const byId = new Map(COLLABORATORS_DATABASE.map((c) => [c.id, c]));
    return orderedIds
      .map((id) => byId.get(id))
      .filter((c): c is CollaboratorRecord => Boolean(c));
  }, [orderedIds]);

  const filteredCollaborators = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    if (!q) return orderedCollaborators;
    return orderedCollaborators.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.designation.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q),
    );
  }, [orderedCollaborators, dbSearch]);

  const reorderRows = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setOrderedIds((prev) => {
      const fromIdx = prev.indexOf(sourceId);
      const toIdx = prev.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleCopyOrder = () => {
    const payload = orderedCollaborators.map((c, i) => ({
      order: i + 1,
      id: c.id,
      name: c.name,
      roleLine: `${c.designation} @${c.company}`,
      linkedinUrl: c.linkedinUrl ?? '',
    }));
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedOrder(true);
    window.setTimeout(() => setCopiedOrder(false), 1600);
  };

  const sampleNotes = STICKY_WALL_TESTIMONIALS.slice(0, 4);
  const featured = sampleNotes[0];
  const featuredV1Palette = STICKY_COLOR_THEMES[featured.theme];

  return (
    <div className="space-y-10 pb-16">
      <header className="space-y-2">
        <p className="text-[12px] font-medium tracking-wide text-[var(--apple-label-secondary)] uppercase">
          Exploration · Component Lab
        </p>
        <h1 className="type-title-1">Sticky Notes V2</h1>
        <p className="type-body max-w-[680px] text-[var(--apple-label-secondary)]">
          Refining the homepage testimonial notes for natural paper realism, stronger
          portrait legibility, and authentic ink &amp; handwriting rhythm. V1 stays untouched
          on the homepage while we lock V2 here.
        </p>
      </header>

      {/* Interactive Controls */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-secondary)]/70 p-4">
        {/* Avatar treatment */}
        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
            Avatar
          </span>
          {(
            [
              ['square', 'Square'],
              ['badge-border', 'Badge'],
              ['circle-zoom', 'Circle'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAvatarStyle(id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                avatarStyle === id
                  ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                  : 'bg-[var(--apple-bg)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Font selector */}
        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
            Hand
          </span>
          {FONT_OPTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFont(f.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                font === f.id
                  ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                  : 'bg-[var(--apple-bg)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Ink selector */}
        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[11.5px] font-medium text-[var(--apple-label-secondary)]">
            Ink
          </span>
          {(Object.keys(INK_OPTIONS) as InkPreset[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setInk(id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                ink === id
                  ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                  : 'bg-[var(--apple-bg)] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {INK_OPTIONS[id].label}
            </button>
          ))}
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTape((v) => !v)}
            className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
              showTape
                ? 'border-[var(--apple-label-primary)] text-[var(--apple-label-primary)]'
                : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
            }`}
          >
            Tape {showTape ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => setShowCurl((v) => !v)}
            className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
              showCurl
                ? 'border-[var(--apple-label-primary)] text-[var(--apple-label-primary)]'
                : 'border-[var(--apple-separator)] text-[var(--apple-label-secondary)]'
            }`}
          >
            Corner lift {showCurl ? 'On' : 'Off'}
          </button>
          <label className="ml-1 flex items-center gap-2 text-[11.5px] text-[var(--apple-label-secondary)]">
            Face crop
            <input
              type="range"
              min={1}
              max={1.55}
              step={0.05}
              value={avatarZoom}
              onChange={(e) => setAvatarZoom(parseFloat(e.target.value))}
              className="w-20 accent-[var(--apple-label-primary)]"
            />
          </label>
          <label className="ml-1 flex items-center gap-2 text-[11.5px] text-[var(--apple-label-secondary)]">
            Circle gap ({circleGap}px)
            <input
              type="range"
              min={-22}
              max={10}
              step={1}
              value={circleGap}
              onChange={(e) => setCircleGap(parseInt(e.target.value, 10))}
              className="w-20 accent-[var(--apple-label-primary)]"
            />
          </label>
        </div>
      </div>

      {/* V1 vs V2 Side-by-Side Comparison */}
      <section className="space-y-4">
        <h2 className="type-title-3">V1 (Current) vs. V2 (Refined)</h2>
        <div
          className="grid gap-8 rounded-3xl border border-[var(--apple-separator)] p-8 md:grid-cols-2"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--apple-separator-strong) 1.2px, transparent 1.2px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div className="flex flex-col items-center gap-4">
            <span className="rounded-full bg-[var(--apple-bg)] px-3 py-1 text-[11.5px] font-medium text-[var(--apple-label-secondary)] ring-1 ring-[var(--apple-separator)]">
              V1 · Current Homepage (32px avatar, SVG paper)
            </span>
            <div className="py-4">
              <StickyNote
                text={featured.quote}
                highlightPhrase={featured.highlightPhrase}
                theme={featured.theme}
                fontPreset={featured.fontPreset}
                fontSize={featured.fontSize}
                lineHeight={featured.lineHeight}
                letterSpacing={featured.letterSpacing}
                textAlign={featured.textAlign}
                verticalAlign={featured.verticalAlign}
                padding={featured.padding}
                curlSide={featured.curlSide}
                restCurl={featured.restCurl}
                hoverCurl={featured.hoverCurl}
                curlOpacity={featured.curlOpacity}
                paperContrast={featured.paperContrast}
                restRotate={featured.restRotate}
                hoverRotate={featured.hoverRotate}
                width={featured.width}
                height={featured.height}
                ruledLines={featured.ruledLines}
                paperGrain={featured.paperGrain}
                glueBand={featured.glueBand}
                footer={
                  <div className="flex flex-row items-center gap-2.5 text-left">
                    <img
                      src={featured.avatarUrl}
                      alt={featured.authorName}
                      className="h-[32px] w-[32px] shrink-0 rounded-full object-cover ring-1 ring-black/15"
                    />
                    <div>
                      <p
                        className="text-[12.5px] font-semibold leading-tight"
                        style={{ color: featuredV1Palette.suggestedText }}
                      >
                        {featured.authorName}
                      </p>
                      <p
                        className="text-[11px] font-medium leading-tight opacity-80"
                        style={{ color: featuredV1Palette.suggestedText }}
                      >
                        {featured.designation}
                      </p>
                    </div>
                  </div>
                }
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <span className="rounded-full bg-[var(--apple-label-primary)] px-3 py-1 text-[11.5px] font-medium text-[var(--apple-bg)]">
              V2 · Tactile Paper + Legible Portrait
            </span>
            <div className="py-4">
              <StickyNoteV2Card
                note={featured}
                avatarStyle={avatarStyle}
                ink={ink}
                font={font}
                showTape={showTape}
                showCurl={showCurl}
                zoom={avatarZoom}
                circleGap={circleGap}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full 4-Color Wall Preview */}
      <section className="space-y-4">
        <h2 className="type-title-3">All Four Paper Stocks (V2)</h2>
        <div
          className="grid gap-8 rounded-3xl border border-[var(--apple-separator)] p-8 sm:grid-cols-2 lg:grid-cols-4"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--apple-separator-strong) 1.2px, transparent 1.2px)',
            backgroundSize: '22px 22px',
          }}
        >
          {sampleNotes.map((note) => (
            <div key={note.id} className="flex justify-center py-2">
              <StickyNoteV2Card
                note={note}
                avatarStyle={avatarStyle}
                ink={ink}
                font={font}
                showTape={showTape}
                showCurl={showCurl}
                zoom={avatarZoom}
                circleGap={circleGap}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Collaborators Database — Ordered Interactive Table Grid */}
      <section className="space-y-4 border-t border-[var(--apple-separator)] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
              Verified Roster · {COLLABORATORS_DATABASE.length} Records
            </p>
            <h2 className="mt-1 font-display text-[22px] font-semibold tracking-[-0.022em] text-[var(--apple-label-primary)]">
              Collaborators &amp; Company Logo Database
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--apple-label-secondary)]">
              Click and drag any row to reorder the roster, filter by name or company, and copy the ordered list whenever ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={13.5}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--apple-label-tertiary)]"
              />
              <input
                type="search"
                value={dbSearch}
                onChange={(e) => setDbSearch(e.target.value)}
                placeholder="Filter by name or company..."
                className="w-52 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg)] py-1.5 pl-8 pr-3 text-[12.5px] text-[var(--apple-label-primary)] placeholder:text-[var(--apple-label-tertiary)] focus:border-[var(--apple-label-primary)] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setOrderedIds(COLLABORATORS_DATABASE.map((c) => c.id))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg)] px-3 py-1.5 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]"
            >
              <RotateCcw size={12.5} />
              <span>Reset order</span>
            </button>
            <button
              type="button"
              onClick={handleCopyOrder}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--apple-label-primary)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--apple-bg)] transition-opacity hover:opacity-90"
            >
              {copiedOrder ? <Check size={12.5} /> : <Copy size={12.5} />}
              <span>{copiedOrder ? 'Copied Order' : 'Copy Ordered List'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)] shadow-[var(--shadow-apple-subtle)]">
          <table className="w-full min-w-[960px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/75 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--apple-label-tertiary)]">
                <th className="w-16 px-3 py-2.5 text-center">#</th>
                <th className="px-3.5 py-2.5">Person</th>
                <th className="px-3.5 py-2.5">Designation</th>
                <th className="px-3.5 py-2.5">Company</th>
                <th className="px-3.5 py-2.5">LinkedIn (Record)</th>
                <th className="px-3.5 py-2.5">Assets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--apple-separator-subtle)]">
              {filteredCollaborators.map((person) => {
                const realIdx = orderedIds.indexOf(person.id);
                const isDragging = draggedId === person.id;
                const isDropTarget = dragOverId === person.id && draggedId !== person.id;
                return (
                  <tr
                    key={person.id}
                    draggable
                    onDragStart={(e) => {
                      setDraggedId(person.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', person.id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverId !== person.id) setDragOverId(person.id);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const source = draggedId || e.dataTransfer.getData('text/plain');
                      if (source) reorderRows(source, person.id);
                      setDraggedId(null);
                      setDragOverId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setDragOverId(null);
                    }}
                    className={`cursor-grab select-none transition-colors active:cursor-grabbing ${
                      isDragging
                        ? 'opacity-45 bg-[var(--apple-bg-secondary)]'
                        : isDropTarget
                          ? 'bg-[var(--apple-label-primary)]/[0.06] shadow-[inset_0_2px_0_var(--apple-label-primary)]'
                          : 'hover:bg-[var(--apple-bg-secondary)]/45'
                    }`}
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-center gap-1.5 text-[var(--apple-label-tertiary)]">
                        <GripVertical size={13} className="shrink-0 opacity-60" aria-hidden="true" />
                        <span className="w-5 text-center text-[11.5px] font-medium tabular-nums">
                          {String(realIdx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        {person.avatarUrl ? (
                          <img
                            src={person.avatarUrl}
                            alt={person.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                            style={{ objectPosition: person.avatarPosition ?? '50% 25%' }}
                          />
                        ) : (
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--apple-bg-secondary)] text-[11px] font-semibold text-[var(--apple-label-primary)] ring-1 ring-[var(--apple-separator)]">
                            {person.initials}
                          </span>
                        )}
                        <span className="whitespace-nowrap font-medium text-[var(--apple-label-primary)]">
                          {person.name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--apple-label-secondary)]">
                      {person.designation}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <div className="inline-flex items-center gap-2">
                        <CompanyBrandBadge record={person} />
                        <span className="font-medium text-[var(--apple-label-primary)]">
                          {person.company}
                        </span>
                      </div>
                    </td>
                    <td className="select-all whitespace-nowrap px-3.5 py-2.5 text-[12px] text-[var(--apple-label-tertiary)]">
                      {person.linkedinUrl ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <div className="inline-flex items-center gap-1.5 text-[10.5px]">
                        <span
                          className={`rounded-full px-2 py-0.5 font-medium ${
                            person.portraitStatus === 'uploaded'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          Photo
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-medium ${
                            person.logoStatus === 'uploaded' || person.logoStatus === 'vector'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          Logo
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
