/**
 * Self-contained archival stationery artwork (4:5 portrait ratio) rendered as a
 * crisp SVG data URI for the WebGL2 CrumpledPaper component so it never relies
 * on external URLs or missing public raster files.
 */

const ARCHIVAL_LETTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <defs>
    <linearGradient id="paperBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8f4ea" />
      <stop offset="55%" stop-color="#f3ede0" />
      <stop offset="100%" stop-color="#ebe3d2" />
    </linearGradient>
    <radialGradient id="warmWash" cx="72%" cy="18%" r="65%">
      <stop offset="0%" stop-color="#fffdf8" stop-opacity="0.65" />
      <stop offset="100%" stop-color="#e3d7c0" stop-opacity="0.22" />
    </radialGradient>
    <filter id="grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.34  0 0 0 0 0.28  0 0 0 0 0.20  0 0 0 0.08 0" />
    </filter>
  </defs>

  <rect width="800" height="1000" fill="url(#paperBg)" />
  <rect width="800" height="1000" fill="url(#warmWash)" />
  <rect width="800" height="1000" filter="url(#grain)" />

  <!-- Subtle archival stationery border & letterhead -->
  <rect x="44" y="44" width="712" height="912" fill="none" stroke="#c8bda8" stroke-width="1.2" opacity="0.6" />
  <line x1="78" y1="142" x2="722" y2="142" stroke="#c8bda8" stroke-width="1" opacity="0.7" />

  <!-- Subtle postal mark / studio emblem -->
  <g transform="translate(658, 92)" opacity="0.65">
    <circle cx="0" cy="0" r="30" fill="none" stroke="#8a3b2a" stroke-width="1.4" stroke-dasharray="3 2.5" />
    <circle cx="0" cy="0" r="22" fill="none" stroke="#8a3b2a" stroke-width="0.9" />
    <text x="0" y="-3" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" letter-spacing="1.6" fill="#8a3b2a">ARCHIVE</text>
    <text x="0" y="9" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8" letter-spacing="1" fill="#8a3b2a">NO. 04</text>
  </g>

  <!-- Letterhead -->
  <text x="78" y="96" font-family="Georgia, 'Times New Roman', serif" font-size="14" letter-spacing="3.5" fill="#706658">FIELD NOTES · STUDIO DISPATCH</text>
  <text x="78" y="122" font-family="ui-monospace, SFMono-Regular, monospace" font-size="11.5" letter-spacing="1.4" fill="#9a8f7e">HYDERABAD, IN · AUTUMN 2026</text>

  <!-- Delicate ruled writing lines -->
  <g stroke="#d5cab6" stroke-width="0.9" opacity="0.58">
    <line x1="78" y1="224" x2="722" y2="224" />
    <line x1="78" y1="274" x2="722" y2="274" />
    <line x1="78" y1="324" x2="722" y2="324" />
    <line x1="78" y1="374" x2="722" y2="374" />
    <line x1="78" y1="424" x2="722" y2="424" />
    <line x1="78" y1="474" x2="722" y2="474" />
    <line x1="78" y1="524" x2="722" y2="524" />
    <line x1="78" y1="574" x2="722" y2="574" />
    <line x1="78" y1="624" x2="722" y2="624" />
    <line x1="78" y1="674" x2="722" y2="674" />
    <line x1="78" y1="724" x2="722" y2="724" />
    <line x1="78" y1="774" x2="722" y2="774" />
    <line x1="78" y1="824" x2="722" y2="824" />
  </g>

  <!-- Vertical margin thread -->
  <line x1="112" y1="158" x2="112" y2="910" stroke="#c88d7c" stroke-width="0.9" opacity="0.35" />

  <!-- Editorial handwritten-style prose -->
  <g fill="#262c36" font-family="'Gochi Hand', 'Patrick Hand', 'Caveat', Georgia, serif">
    <text x="132" y="216" font-size="29" font-style="italic">On tactile interfaces,</text>

    <text x="132" y="316" font-size="25">The best digital objects borrow a quiet</text>
    <text x="132" y="366" font-size="25">kind of physics from the real desk:</text>
    <text x="132" y="416" font-size="25">a hinge that resists, paper that remembers</text>
    <text x="132" y="466" font-size="25">every crease, light grazing a matte grain.</text>

    <text x="132" y="566" font-size="25">Nothing has to shout when the craft</text>
    <text x="132" y="616" font-size="25">responds directly to the hand. Even a</text>
    <text x="132" y="666" font-size="25">discarded draft unfolds back into a note</text>
    <text x="132" y="716" font-size="25">worth keeping.</text>

    <text x="132" y="814" font-size="27" fill="#1e242e">Warmly,</text>
    <text x="132" y="868" font-size="34" fill="#1b2029">Rohit</text>
  </g>

  <!-- Subtle ink sketch flourish -->
  <path d="M 132 882 C 185 876, 232 874, 278 880" fill="none" stroke="#8a3b2a" stroke-width="2" stroke-linecap="round" opacity="0.7" />

  <!-- Footer index -->
  <text x="78" y="932" font-family="ui-monospace, SFMono-Regular, monospace" font-size="10.5" letter-spacing="1.6" fill="#9a8f7e">SHEET 01 / ARCHIVAL COTTON 120 GSM</text>
  <text x="722" y="932" text-anchor="end" font-family="ui-monospace, SFMono-Regular, monospace" font-size="10.5" letter-spacing="1.4" fill="#9a8f7e">4:5 · CRP1</text>
</svg>`;

export const DEFAULT_CRUMPLED_LETTER_DATA_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  ARCHIVAL_LETTER_SVG,
)}`;

const STUDIO_POSTCARD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e2736" />
      <stop offset="55%" stop-color="#35465e" />
      <stop offset="100%" stop-color="#c9956b" />
    </linearGradient>
    <radialGradient id="sun" cx="50%" cy="62%" r="34%">
      <stop offset="0%" stop-color="#fff0d4" stop-opacity="0.95" />
      <stop offset="45%" stop-color="#f2b880" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#c9956b" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="800" height="1000" fill="#f4efe6" />
  <rect x="44" y="44" width="712" height="690" fill="url(#sky)" />
  <rect x="44" y="44" width="712" height="690" fill="url(#sun)" />
  <path d="M 44 590 Q 220 515, 410 568 T 756 540 L 756 734 L 44 734 Z" fill="#232830" opacity="0.72" />
  <path d="M 44 652 Q 260 600, 480 648 T 756 620 L 756 734 L 44 734 Z" fill="#171a20" />
  <circle cx="400" cy="490" r="68" fill="#faebd2" opacity="0.92" />
  <text x="56" y="806" font-family="Georgia, serif" font-size="38" fill="#1d1b18">Deccan Dusk · Study 09</text>
  <text x="56" y="848" font-family="ui-monospace, monospace" font-size="14" letter-spacing="2.2" fill="#70695e">PRINT EDITION · MATTE RAG PAPER</text>
  <line x1="56" y1="882" x2="744" y2="882" stroke="#d0c6b6" stroke-width="1" />
  <text x="56" y="922" font-family="ui-monospace, monospace" font-size="12" letter-spacing="1.8" fill="#8b8275">ROHIT SAI · PORTFOLIO STUDIO</text>
  <text x="744" y="922" text-anchor="end" font-family="ui-monospace, monospace" font-size="12" letter-spacing="1.6" fill="#8b8275">2026</text>
</svg>`;

export const STUDIO_POSTCARD_DATA_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  STUDIO_POSTCARD_SVG,
)}`;
