const ARCHIVED_STICKERS = [
  {
    id: 'hills',
    label: 'Slow miles & hills',
    file: '/images/stickers/archive-rohit/sticker-hills.png',
    raw: '/images/stickers/archive-rohit/sticker-hills.jpg',
    dims: '729 × 784 PNG',
  },
  {
    id: 'charminar',
    label: 'Based in Hyderabad',
    file: '/images/stickers/archive-rohit/sticker-charminar.png',
    raw: '/images/stickers/archive-rohit/sticker-charminar.jpg',
    dims: '574 × 731 PNG',
  },
  {
    id: 'dog-studio',
    label: 'M.Des · Product Design',
    file: '/images/stickers/archive-rohit/sticker-dog-studio.png',
    raw: '/images/stickers/archive-rohit/sticker-dog-studio.jpg',
    dims: '780 × 739 PNG',
  },
  {
    id: 'mats',
    label: 'Maxxing on the mats',
    file: '/images/stickers/archive-rohit/sticker-mats.png',
    raw: '/images/stickers/archive-rohit/sticker-mats.jpg',
    dims: '649 × 568 PNG',
  },
] as const;

export function AboutStickersArchiveSection() {
  return (
    <div className="space-y-8 pb-16">
      <header className="space-y-2">
        <p className="text-[12px] font-medium tracking-wide text-[var(--apple-label-secondary)] uppercase">
          Exploration · Archived Assets
        </p>
        <h1 className="type-title-1">About Stickers Archive</h1>
        <p className="type-body max-w-[680px] text-[var(--apple-label-secondary)]">
          Custom watercolor die-cut stickers generated earlier for Rohit&apos;s About
          section, saved here for future reference while the homepage evaluates the
          horizontal reference layout.
        </p>
      </header>

      <div
        className="grid gap-8 rounded-3xl border border-[var(--apple-separator)] p-8 sm:grid-cols-2 lg:grid-cols-4"
        style={{
          backgroundImage:
            'radial-gradient(circle, var(--apple-separator-strong) 1.2px, transparent 1.2px)',
          backgroundSize: '22px 22px',
        }}
      >
        {ARCHIVED_STICKERS.map((sticker) => (
          <figure
            key={sticker.id}
            className="flex flex-col items-center rounded-2xl bg-[var(--apple-bg)]/80 p-5 ring-1 ring-[var(--apple-separator)]"
          >
            <img
              src={sticker.file}
              alt={sticker.label}
              className="h-[220px] w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.09)]"
            />
            <figcaption className="mt-4 w-full text-center">
              <p
                style={{ fontFamily: '"Gochi Hand", cursive' }}
                className="text-[17px] text-[var(--apple-label-primary)]"
              >
                {sticker.label}
              </p>
              <p className="mt-0.5 text-[11.5px] text-[var(--apple-label-secondary)]">
                {sticker.dims}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Archived Hover Signifier Explorations */}
      <section className="space-y-4">
        <div>
          <h2 className="type-title-3">Archived Hover Signifiers (Life Moments)</h2>
          <p className="type-footnote mt-1 text-[var(--apple-label-secondary)]">
            Previous non-hand hover signifier explorations saved here while the homepage tests Hand-only variations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--apple-separator)] bg-[var(--apple-surface-secondary)]/50 p-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-3.5 py-1.5 text-[12px] font-medium text-white shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Dark Pill · Hover any moment ↓</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-[var(--apple-bg)] px-2.5 py-1 text-[16px] text-[var(--apple-label-primary)] ring-1 ring-[var(--apple-separator)]" style={{ fontFamily: '"Gochi Hand", cursive' }}>
            Sketch · hover a photo for notes ↘
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-bg)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--apple-label-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--apple-link)]" />
            <span>Pulse Glass · Hover to peek notes</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--apple-separator-strong)] bg-[var(--apple-bg)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--apple-label-primary)]">
            <kbd className="rounded bg-[var(--apple-surface-secondary)] px-1.5 py-0.5 font-mono text-[10.5px]">HOVER</kbd>
            <span className="text-[var(--apple-label-secondary)]">Keycap · for doodles &amp; notes ↓</span>
          </div>
        </div>
      </section>
    </div>
  );
}
