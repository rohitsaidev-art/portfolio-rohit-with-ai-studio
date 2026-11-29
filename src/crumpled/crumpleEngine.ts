import { CRUMPLE_MESH_B64 } from './crumpleData';

export interface CrumpleMeshData {
  N: number;
  F: number;
  K: number;
  rest: Float32Array;
  faces: Uint16Array;
  relief: Float32Array;
  keys: Float32Array;
  crumple: Float32Array;
  center: Float32Array;
}

export interface CrumpleSceneOptions {
  width: number;
  height: number;
  margin: number;
  dpr: number;
  creases: number;
  creaseAngle: number;
  lift: number;
  ballSize: number;
  paper: string;
  gloss: number;
  grain: number;
  rakeElev: number;
  inset: [number, number, number, number];
  radii: [number, number, number, number];
  shadow: string;
  shadowAmt: number;
  ao: number;
  show: number;
  keyDir: [number, number, number];
  fillDir: [number, number, number];
  seed: number;
}

export interface CrumpleRenderItem {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  progress: number;
  tiltAxis: number;
  tilt: number;
  spin: number;
  flatRot: number;
  offX: number;
  offY: number;
  curl: number[];
  rake: number;
  rakeAngle: number;
  focus: [number, number];
  flip: [number, number];
  hoverLift: number;
  fold: number;
  foldJitter: [number, number, number];
}

export interface SharedWebGLContext {
  scene: CrumpleScene;
  canvas: HTMLCanvasElement;
  users: number;
  lost: boolean;
  listeners: Set<() => void>;
}

const YIELD_BUDGET_UNITS = 6000;

export function parseColorRgba(
  input: string | undefined,
  fallback: [number, number, number, number]
): [number, number, number, number] {
  if (!input || typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (trimmed[0] === '#') {
    let hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    const a = hex.length >= 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    if ([r, g, b, a].some((v) => Number.isNaN(v))) return fallback;
    return [r, g, b, a];
  }
  const match = trimmed.match(/rgba?\(([^)]+)\)/i);
  if (match) {
    const parts = match[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map((s) => parseFloat(s));
    if (parts.length >= 3) {
      return [
        parts[0] / 255,
        parts[1] / 255,
        parts[2] / 255,
        parts.length > 3 ? parts[3] : 1,
      ];
    }
  }
  return fallback;
}

export function seededRand(seed: number, idx: number): number {
  const n = Math.sin(seed * 127.1 + idx * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function createMulberry32(seed: number): () => number {
  let t = seed | 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function* delaunay2d(xs: number[], ys: number[]): Generator<void, number[], unknown> {
  const n = xs.length;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < n; i++) {
    if (xs[i] < minX) minX = xs[i];
    if (ys[i] < minY) minY = ys[i];
    if (xs[i] > maxX) maxX = xs[i];
    if (ys[i] > maxY) maxY = ys[i];
  }

  const span = Math.max(maxX - minX, maxY - minY, 1e-6) * 20;
  const px = xs.concat([minX - span, minX + span * 2, minX - span]);
  const py = ys.concat([minY - span, minY - span, minY + span * 2]);

  const t0: number[] = [];
  const t1: number[] = [];
  const t2: number[] = [];
  const cx: number[] = [];
  const cy: number[] = [];
  const r2: number[] = [];
  const alive: number[] = [];

  const gridN = Math.max(1, Math.round(Math.sqrt(n) / 1.6));
  const cellW = (maxX - minX) / gridN || 1;
  const cellH = (maxY - minY) / gridN || 1;
  const bins: number[][] = Array.from({ length: gridN * gridN }, () => []);

  const addTri = (a: number, b: number, c: number) => {
    const ax = px[a];
    const ay = py[a];
    const bx = px[b];
    const by = py[b];
    const cxp = px[c];
    const cyp = py[c];
    const d = 2 * (ax * (by - cyp) + bx * (cyp - ay) + cxp * (ay - by)) || 1e-12;
    const ux =
      ((ax * ax + ay * ay) * (by - cyp) +
        (bx * bx + by * by) * (cyp - ay) +
        (cxp * cxp + cyp * cyp) * (ay - by)) /
      d;
    const uy =
      ((ax * ax + ay * ay) * (cxp - bx) +
        (bx * bx + by * by) * (ax - cxp) +
        (cxp * cxp + cyp * cyp) * (bx - ax)) /
      d;
    const radSq = (ax - ux) * (ax - ux) + (ay - uy) * (ay - uy);
    const id = t0.length;
    t0.push(a);
    t1.push(b);
    t2.push(c);
    cx.push(ux);
    cy.push(uy);
    r2.push(radSq);
    alive.push(1);

    const rad = Math.sqrt(radSq);
    const x0 = Math.max(0, Math.floor((ux - rad - minX) / cellW));
    const x1 = Math.min(gridN - 1, Math.floor((ux + rad - minX) / cellW));
    const y0 = Math.max(0, Math.floor((uy - rad - minY) / cellH));
    const y1 = Math.min(gridN - 1, Math.floor((uy + rad - minY) / cellH));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        bins[gy * gridN + gx].push(id);
      }
    }
  };

  addTri(n, n + 1, n + 2);

  const bad: number[] = [];
  const edgeA: number[] = [];
  const edgeB: number[] = [];

  for (let i = 0; i < n; i++) {
    if (i % 64 === 63) yield;
    const x = px[i];
    const y = py[i];
    const gx = Math.min(gridN - 1, Math.max(0, Math.floor((x - minX) / cellW)));
    const gy = Math.min(gridN - 1, Math.max(0, Math.floor((y - minY) / cellH)));
    const bin = bins[gy * gridN + gx];
    bad.length = 0;
    let keep = 0;
    for (let j = 0; j < bin.length; j++) {
      const id = bin[j];
      if (!alive[id]) continue;
      bin[keep++] = id;
      const dx = x - cx[id];
      const dy = y - cy[id];
      if (dx * dx + dy * dy <= r2[id]) bad.push(id);
    }
    bin.length = keep;
    edgeA.length = 0;
    edgeB.length = 0;
    for (const id of bad) {
      alive[id] = 0;
      const a = t0[id];
      const b = t1[id];
      const c = t2[id];
      edgeA.push(a, b, c);
      edgeB.push(b, c, a);
    }
    const len = edgeA.length;
    for (let j = 0; j < len; j++) {
      const a = edgeA[j];
      const b = edgeB[j];
      let shared = false;
      for (let k = 0; k < len; k++) {
        if (k !== j && edgeA[k] === b && edgeB[k] === a) {
          shared = true;
          break;
        }
      }
      if (!shared) addTri(a, b, i);
    }
  }

  const out: number[] = [];
  for (let i = 0; i < t0.length; i++) {
    if (!alive[i]) continue;
    const a = t0[i];
    const b = t1[i];
    const c = t2[i];
    if (a < n && b < n && c < n) out.push(a, b, c);
  }
  return out;
}

function* generateCreaseMap(
  width: number,
  height: number,
  seed: number
): Generator<void, Uint8Array, unknown> {
  const total = width * height;
  let budget = 0;
  const slopeX = new Float32Array(total);
  const slopeY = new Float32Array(total);
  const foldArr = new Float32Array(total);
  const crackArr = new Float32Array(total);
  const rand = createMulberry32(seed);
  const maxDim = Math.max(width, height);
  const scale = maxDim / 640;

  const blobs: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 6; i++) {
    blobs.push([rand() * width, rand() * height, (0.12 + 0.2 * rand()) * maxDim, 0.7 + 1.5 * rand()]);
  }

  const densityRaw = (x: number, y: number) => {
    let acc = 0.4;
    for (const blob of blobs) {
      const dx = x - blob[0];
      const dy = y - blob[1];
      acc += blob[3] * Math.exp(-(dx * dx + dy * dy) / (blob[2] * blob[2]));
    }
    return acc;
  };

  let meanDensity = 0;
  for (let i = 0; i < 400; i++) meanDensity += densityRaw(rand() * width, rand() * height);
  meanDensity /= 400;

  const densityAt = (x: number, y: number) =>
    densityRaw(Math.min(width, Math.max(0, x)), Math.min(height, Math.max(0, y))) / meanDensity;

  let maxDensity = 1;
  for (let i = 0; i < 400; i++) {
    maxDensity = Math.max(maxDensity, densityAt(rand() * width, rand() * height));
  }
  maxDensity *= 1.25;

  const addLayer = function* (
    targetCount: number,
    reliefAmp: number,
    variableDensity: boolean,
    ridgeWidth: number,
    ridgeAmp: number,
    crackAmp: number
  ): Generator<void, void, unknown> {
    const pad = maxDim * 0.12;
    const x0 = -pad;
    const y0 = -pad;
    const spanW = width + 2 * pad;
    const spanH = height + 2 * pad;
    const cell = Math.sqrt((spanW * spanH) / targetCount);
    const densFn = (x: number, y: number) => (variableDensity ? densityAt(x, y) : 1);
    const minDist = 0.6 * cell;
    const binSize = minDist / Math.sqrt(variableDensity ? maxDensity : 1);
    const cols = Math.ceil(spanW / binSize) + 1;
    const rows = Math.ceil(spanH / binSize) + 1;
    const grid: Array<number[] | undefined> = Array(cols * rows);
    const ptsX: number[] = [];
    const ptsY: number[] = [];
    let tries = 0;

    while (ptsX.length < targetCount && tries < targetCount * 40) {
      tries++;
      if (tries % 512 === 0) yield;
      const x = x0 + rand() * spanW;
      const y = y0 + rand() * spanH;
      const dens = densFn(x, y);
      if (variableDensity && rand() * maxDensity > dens) continue;

      const minR = minDist / Math.sqrt(dens);
      const gx = Math.floor((x - x0) / binSize);
      const gy = Math.floor((y - y0) / binSize);
      const reach = Math.ceil(minR / binSize);
      let ok = true;

      for (let ny = Math.max(0, gy - reach); ok && ny <= Math.min(rows - 1, gy + reach); ny++) {
        for (let nx = Math.max(0, gx - reach); nx <= Math.min(cols - 1, gx + reach); nx++) {
          const list = grid[ny * cols + nx];
          if (list) {
            for (const idx of list) {
              const dx = ptsX[idx] - x;
              const dy = ptsY[idx] - y;
              if (dx * dx + dy * dy < minR * minR) {
                ok = false;
                break;
              }
            }
            if (!ok) break;
          }
        }
      }
      if (!ok) continue;

      const cellIdx = gy * cols + gx;
      (grid[cellIdx] || (grid[cellIdx] = [])).push(ptsX.length);
      ptsX.push(x);
      ptsY.push(y);
    }

    yield;

    const ptCount = ptsX.length;
    const zVals = new Float32Array(ptCount);
    for (let i = 0; i < ptCount; i++) {
      zVals[i] = (rand() * 2 - 1) * reliefAmp * (cell / Math.sqrt(densFn(ptsX[i], ptsY[i])));
    }

    const tris = yield* delaunay2d(ptsX, ptsY);
    yield;

    const triCount = tris.length / 3;
    const triGx = new Float32Array(triCount);
    const triGy = new Float32Array(triCount);

    for (let t = 0; t < triCount; t++) {
      const ia = tris[t * 3];
      const ib = tris[t * 3 + 1];
      const ic = tris[t * 3 + 2];
      const ax = ptsX[ia];
      const ay = ptsY[ia];
      const bx = ptsX[ib];
      const by = ptsY[ib];
      const cxp = ptsX[ic];
      const cyp = ptsY[ic];
      const area2 = (bx - ax) * (cyp - ay) - (cxp - ax) * (by - ay);
      if (Math.abs(area2) < 1e-9) continue;

      const dz1 = zVals[ib] - zVals[ia];
      const dz2 = zVals[ic] - zVals[ia];
      const gx = (dz1 * (cyp - ay) - dz2 * (by - ay)) / area2;
      const gy = (dz2 * (bx - ax) - dz1 * (cyp - ay)) / area2;
      triGx[t] = gx;
      triGy[t] = gy;

      const minPy = Math.min(ay, by, cyp);
      const maxPy = Math.max(ay, by, cyp);
      const yStart = Math.max(0, Math.ceil(minPy - 0.5));
      const yEnd = Math.min(height - 1, Math.ceil(maxPy - 0.5) - 1);

      for (let py = yStart; py <= yEnd; py++) {
        const sy = py + 0.5;
        let xLeft = Infinity;
        let xRight = -Infinity;
        for (let e = 0; e < 3; e++) {
          let ex0 = e === 0 ? ax : e === 1 ? bx : cxp;
          let ey0 = e === 0 ? ay : e === 1 ? by : cyp;
          let ex1 = e === 0 ? bx : e === 1 ? cxp : ax;
          let ey1 = e === 0 ? by : e === 1 ? cyp : ay;
          if (ey0 > ey1 || (ey0 === ey1 && ex0 > ex1)) {
            [ex0, ey0, ex1, ey1] = [ex1, ey1, ex0, ey0];
          }
          if (sy < ey0 || sy >= ey1) continue;
          const ix = ex0 + ((sy - ey0) * (ex1 - ex0)) / (ey1 - ey0);
          if (ix < xLeft) xLeft = ix;
          if (ix > xRight) xRight = ix;
        }
        if (!(xRight > xLeft)) continue;
        const xStart = Math.max(0, Math.ceil(xLeft - 0.5));
        const xEnd = Math.min(width - 1, Math.ceil(xRight - 0.5) - 1);
        budget += xEnd - xStart + 8;
        let baseIdx = py * width + xStart;
        for (let px = xStart; px <= xEnd; px++, baseIdx++) {
          slopeX[baseIdx] += gx;
          slopeY[baseIdx] += gy;
        }
        if (budget > YIELD_BUDGET_UNITS) {
          budget = 0;
          yield;
        }
      }
    }

    if (ridgeAmp <= 0) return;
    yield;

    const edgeMap = new Map<number, number>();
    const ridgeR = ridgeWidth * scale;
    const crackR = Math.max(0.55, ridgeWidth * 0.42 * scale);
    const slopeNorm = 1.5 * reliefAmp;

    for (let t = 0; t < triCount; t++) {
      for (let e = 0; e < 3; e++) {
        const v0 = tris[t * 3 + e];
        const v1 = tris[t * 3 + ((e + 1) % 3)];
        const key = v0 < v1 ? v0 * ptCount + v1 : v1 * ptCount + v0;
        const prev = edgeMap.get(key);
        if (prev === undefined) {
          edgeMap.set(key, t * 3 + e);
          continue;
        }
        edgeMap.delete(key);

        const prevTri = Math.floor(prev / 3);
        const prevEdge = prev % 3;
        const oppV = tris[prevTri * 3 + ((prevEdge + 2) % 3)];

        const x0e = ptsX[v0];
        const y0e = ptsY[v0];
        const x1e = ptsX[v1];
        const y1e = ptsY[v1];

        if (
          Math.max(x0e, x1e) < -ridgeR ||
          Math.min(x0e, x1e) > width + ridgeR ||
          Math.max(y0e, y1e) < -ridgeR ||
          Math.min(y0e, y1e) > height + ridgeR
        ) {
          continue;
        }

        const dx = x1e - x0e;
        const dy = y1e - y0e;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1e-6) continue;

        let nx = -dy / segLen;
        let ny = dx / segLen;
        if ((ptsX[oppV] - x0e) * nx + (ptsY[oppV] - y0e) * ny > 0) {
          nx = -nx;
          ny = -ny;
        }

        const dihedral = (triGx[t] - triGx[prevTri]) * nx + (triGy[t] - triGy[prevTri]) * ny;
        const strength = Math.min(1.5, Math.abs(dihedral) / slopeNorm);
        if (strength < 0.04) continue;

        const sign = dihedral < 0 ? 1 : -1;
        const ridgeSignAmp = sign * strength * ridgeAmp;
        const crackStrength =
          sign > 0 && crackAmp > 0 && rand() < 0.45
            ? crackAmp * Math.min(1, Math.max(0, (strength - 0.5) * 2))
            : 0;

        const wobCount = Math.ceil(segLen / (22 * scale)) + 2;
        const wobPts: number[] = [];
        for (let k = 0; k < wobCount; k++) wobPts.push(rand());

        const invLenSq = 1 / (segLen * segLen);
        const horiz = Math.abs(dx) >= Math.abs(dy);
        const padR = ridgeR + 1.5;
        const crossSpan = padR / (horiz ? Math.abs(dx) / segLen : Math.abs(dy) / segLen);
        const mStart = Math.max(
          0,
          Math.floor((horiz ? Math.min(x0e, x1e) : Math.min(y0e, y1e)) - padR)
        );
        const mEnd = Math.min(
          (horiz ? width : height) - 1,
          Math.ceil((horiz ? Math.max(x0e, x1e) : Math.max(y0e, y1e)) + padR)
        );

        for (let m = mStart; m <= mEnd; m++) {
          const mid = m + 0.5;
          let u = horiz ? (mid - x0e) / dx : (mid - y0e) / dy;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const centerCross = horiz ? y0e + dy * u : x0e + dx * u;
          const cStart = Math.max(0, Math.floor(centerCross - crossSpan));
          const cEnd = Math.min((horiz ? height : width) - 1, Math.ceil(centerCross + crossSpan));
          budget += cEnd - cStart + 4;
          if (budget > YIELD_BUDGET_UNITS) {
            budget = 0;
            yield;
          }
          for (let c = cStart; c <= cEnd; c++) {
            const px = horiz ? m : c;
            const py = horiz ? c : m;
            const cxp = px + 0.5;
            const cyp = py + 0.5;
            let proj = ((cxp - x0e) * dx + (cyp - y0e) * dy) * invLenSq;
            proj = proj < 0 ? 0 : proj > 1 ? 1 : proj;
            const vx = cxp - (x0e + dx * proj);
            const vy = cyp - (y0e + dy * proj);
            const dist = Math.sqrt(vx * vx + vy * vy);
            if (dist >= ridgeR + 0.5) continue;

            let falloff = 1 - dist / (ridgeR + 0.5);
            falloff *= falloff;
            const pixIdx = py * width + px;
            const wt = proj * (wobCount - 1);
            const wi = Math.min(wobCount - 2, Math.floor(wt));
            let wf = wt - wi;
            wf = wf * wf * (3 - 2 * wf);
            const wob = wobPts[wi] * (1 - wf) + wobPts[wi + 1] * wf;
            const tipFade = Math.min(1, (Math.min(proj, 1 - proj) * segLen) / (7 * scale));

            foldArr[pixIdx] +=
              ridgeSignAmp * falloff * (0.4 + 0.6 * wob) * (0.35 + 0.65 * tipFade);

            if (crackStrength > 0 && dist < crackR + 1.5) {
              const cw = Math.min(1, Math.max(0, (wob - 0.3) / 0.45));
              const signedDist = (vx * dy - vy * dx) / segLen;
              const jitter =
                (wobPts[(wi + 1) % wobCount] - 0.5) * 1.2 * scale * Math.sin(wf * 3.1416);
              const dCrack = Math.abs(signedDist - jitter);
              if (dCrack >= crackR + 0.5) continue;
              const val = crackStrength * cw * cw * (3 - 2 * cw) * tipFade * (1 - dCrack / (crackR + 0.5));
              if (val > crackArr[pixIdx]) crackArr[pixIdx] = val;
            }
          }
        }
      }
    }
  };

  yield;
  yield* addLayer(16, 0.05, false, 1.7, 0.85, 0.8);
  yield* addLayer(80, 0.075, false, 1.4, 0.7, 0.5);
  yield* addLayer(380, 0.09, true, 1.1, 0.32, 0.15);
  yield* addLayer(1400, 0.075, true, 0.9, 0.14, 0);
  yield;

  const rgba = new Uint8Array(total * 4);
  for (let i = 0; i < total; i++) {
    if (i % 8192 === 8191) yield;
    const sx = Math.max(-1, Math.min(1, slopeX[i] * 2));
    const sy = Math.max(-1, Math.min(1, -slopeY[i] * 2));
    const fld = Math.max(-1, Math.min(1, foldArr[i]));
    rgba[i * 4] = Math.round((sx * 0.5 + 0.5) * 255);
    rgba[i * 4 + 1] = Math.round((sy * 0.5 + 0.5) * 255);
    rgba[i * 4 + 2] = Math.round((fld * 0.5 + 0.5) * 255);
    rgba[i * 4 + 3] = Math.round(Math.min(1, crackArr[i]) * 255);
  }
  return rgba;
}

async function decodeCrumpleMesh(b64: string): Promise<CrumpleMeshData> {
  const bin = atob(b64);
  const compressed = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) compressed[i] = bin.charCodeAt(i);

  const Decomp = globalThis.DecompressionStream;
  if (!Decomp) throw new Error('DecompressionStream unavailable');
  const stream = new Blob([compressed]).stream().pipeThrough(new Decomp('deflate-raw'));
  const raw = new Uint8Array(await new Response(stream).arrayBuffer());
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);

  if (String.fromCharCode(raw[0], raw[1], raw[2], raw[3]) !== 'CRP1') {
    throw new Error('Unknown crumple mesh format');
  }

  let off = 4;
  const N = view.getUint16(off, true);
  const F = view.getUint16(off + 2, true);
  const K = view.getUint16(off + 4, true);
  const quantBits = view.getUint16(off + 6, true);
  const stepScale = view.getUint16(off + 8, true);
  off += 16;

  const restQ = new Uint16Array(N * 2);
  for (let i = 0; i < N * 2; i++, off += 2) restQ[i] = view.getUint16(off, true);

  const faceByteLen = view.getUint32(off, true);
  off += 4;
  let ptr = off;
  const readVarUint = () => {
    let v = 0;
    let mul = 1;
    let b = 0;
    do {
      b = raw[ptr++];
      v += (b & 127) * mul;
      mul *= 128;
    } while (b & 128);
    return v;
  };

  const faces = new Uint16Array(F * 3);
  let curV = 0;
  for (let i = 0; i < F; i++) {
    curV += readVarUint();
    faces[i * 3] = curV;
    faces[i * 3 + 1] = curV + readVarUint();
    faces[i * 3 + 2] = curV + readVarUint();
  }
  off += faceByteLen;

  const relief = new Float32Array(N);
  for (let i = 0; i < N; i++, off += 2) relief[i] = view.getInt16(off, true) / 32767;

  const edges: number[] = [];
  for (let f = 0; f < F; f++) {
    for (let e = 0; e < 3; e++) {
      const a = faces[f * 3 + e];
      const b = faces[f * 3 + ((e + 1) % 3)];
      edges.push(a < b ? a * 65536 + b : b * 65536 + a);
    }
  }
  edges.sort((a, b) => a - b);
  const uniqEdges: number[] = [];
  for (let i = 0; i < edges.length; i++) {
    if (i === 0 || edges[i] !== edges[i - 1]) uniqEdges.push(edges[i]);
  }
  off += Math.ceil(uniqEdges.length / 8);

  const deg = new Int32Array(N + 1);
  for (const e of uniqEdges) deg[(e % 65536) + 1]++;
  for (let i = 0; i < N; i++) deg[i + 1] += deg[i];
  const adj = new Int32Array(deg[N]);
  const writePtr = deg.slice(0, N);
  for (const e of uniqEdges) adj[writePtr[e % 65536]++] = Math.floor(e / 65536);

  ptr = off;
  const readZigZag = () => {
    const v = readVarUint();
    return v % 2 === 0 ? v / 2 : -(v + 1) / 2;
  };

  const quantScale = 2 ** quantBits;
  const qKeys = new Int32Array(K * N * 3);
  for (let i = 0; i < N; i++) {
    qKeys[i * 3] = Math.floor((restQ[i * 2] * quantScale + 32767) / 65535) - quantScale / 2;
    qKeys[i * 3 + 1] =
      Math.floor((restQ[i * 2 + 1] * quantScale + 32767) / 65535) - quantScale / 2;
  }

  const residuals = new Int32Array(N * 3);
  const predicted = new Int32Array(N * 3);
  for (let k = 1; k < K; k++) {
    const mult = k <= 2 || k >= K - 3 ? 1 : stepScale;
    for (let c = 0; c < 3; c++) {
      for (let v = 0; v < N; v++) residuals[v * 3 + c] = readZigZag();
    }
    for (let v = 0; v < N; v++) {
      const aStart = deg[v];
      const aEnd = deg[v + 1];
      const count = aEnd - aStart;
      for (let c = 0; c < 3; c++) {
        let base = 0;
        if (count > 0) {
          let sum = 0;
          for (let j = aStart; j < aEnd; j++) sum += predicted[adj[j] * 3 + c];
          base = Math.floor((2 * sum + count) / (2 * count));
        }
        predicted[v * 3 + c] = base + residuals[v * 3 + c] * mult;
      }
    }
    const dst = k * N * 3;
    const prev1 = (k - 1) * N * 3;
    const prev2 = (k - 2) * N * 3;
    for (let j = 0; j < N * 3; j++) {
      const base = k < 2 ? qKeys[prev1 + j] : 2 * qKeys[prev1 + j] - qKeys[prev2 + j];
      qKeys[dst + j] = base + predicted[j];
    }
  }

  const keys = new Float32Array(K * N * 3);
  for (let i = 0; i < keys.length; i++) keys[i] = qKeys[i] / quantScale;

  const rest = new Float32Array(N * 2);
  for (let i = 0; i < N * 2; i++) rest[i] = restQ[i] / 65535;

  const spanArr = new Float32Array(K);
  const center = new Float32Array(K * 2);
  for (let k = 0; k < K; k++) {
    let x0 = 1e9;
    let x1 = -1e9;
    let y0 = 1e9;
    let y1 = -1e9;
    for (let v = 0; v < N; v++) {
      const vx = keys[(k * N + v) * 3];
      const vy = keys[(k * N + v) * 3 + 1];
      if (vx < x0) x0 = vx;
      if (vx > x1) x1 = vx;
      if (vy < y0) y0 = vy;
      if (vy > y1) y1 = vy;
    }
    spanArr[k] = Math.max(x1 - x0, y1 - y0);
    center[k * 2] = (x0 + x1) / 2;
    center[k * 2 + 1] = (y0 + y1) / 2;
  }

  let minSpan = spanArr[0];
  for (let k = 0; k < K; k++) minSpan = Math.min(minSpan, spanArr[k]);
  const crumple = new Float32Array(K);
  for (let k = 0; k < K; k++) {
    crumple[k] = Math.min(1, Math.max(0, (spanArr[0] - spanArr[k]) / (spanArr[0] - minSpan)));
  }

  return { N, F, K, rest, faces, relief, keys, crumple, center };
}

const PAPER_VS = `#version 300 es
in vec3 aPos; in vec3 aNormal; in vec2 aRest; in float aAO;
uniform vec2 uHalf; uniform vec2 uCenter; uniform float uD;
out vec3 vPos; out vec3 vNormal; out vec2 vRest; out float vAO;
void main(){
  vPos=aPos; vNormal=aNormal; vRest=aRest; vAO=aAO;
  float k = uD/(uD - aPos.z);
  vec2 s = uCenter + (aPos.xy - uCenter)*k;
  gl_Position = vec4(s/uHalf, -aPos.z/uD, 1.0);
}`;

const PAPER_FS = `#version 300 es
precision highp float;
in vec3 vPos; in vec3 vNormal; in vec2 vRest; in float vAO;
uniform sampler2D uImage; uniform sampler2D uCrease;
uniform vec4 uCover; uniform vec4 uInset; uniform float uHasImage; uniform vec3 uPaper;
uniform vec3 uKey; uniform vec3 uFill; uniform vec3 uRake;
uniform float uRakeAmt; uniform float uGloss; uniform float uGrain; uniform float uCrumple;
uniform vec3 uEye; uniform vec2 uSheetPx; uniform vec4 uRadii; uniform float uShow;
uniform float uCreaseAmt; uniform float uCrack; uniform vec2 uFlip; uniform float uImgFade;
uniform vec3 uKeyD; uniform float uFoldAmt; uniform vec4 uLetter; uniform float uLetterTilt;
out vec4 outColor;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
vec3 toLinear(vec3 c){ return pow(max(c,0.0), vec3(2.2)); }
vec3 toSRGB(vec3 c){ return pow(max(c,0.0), vec3(1.0/2.2)); }
float lightAt(vec3 n){
  return max(dot(n,uKey),0.0)*0.78 + max(dot(n,uFill),0.0)*0.14 + 0.16 + 0.2*(n.z*0.5+0.5);
}

void main(){
  vec2 sp = (vRest-0.5)*uSheetPx;
  float r = sp.x < 0.0 ? (sp.y > 0.0 ? uRadii.x : uRadii.w) : (sp.y > 0.0 ? uRadii.y : uRadii.z);
  vec2 q = abs(sp) - (0.5*uSheetPx - vec2(r));
  float sd = length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r;
  float aa = clamp(0.5 - sd, 0.0, 1.0);
  if (aa <= 0.0) discard;

  vec3 n = normalize(vNormal);
  bool front = gl_FrontFacing;
  if (!front) n = -n;
  vec3 nG = n;

  vec2 cuv = vec2(vRest.x, 1.0 - vRest.y);
  cuv = mix(cuv, 1.0 - cuv, uFlip);
  vec4 cm = texture(uCrease, cuv);
  vec2 slope = (cm.rg * 2.0 - 1.0) * 0.5 * mix(vec2(1.0), vec2(-1.0), uFlip) * uCreaseAmt;
  float fold = (cm.b * 2.0 - 1.0) * uFoldAmt * (front ? 1.0 : -1.0);
  float crack = cm.a * uCrack;

  float lf = 0.0;
  float lip = 0.0;
  if (uLetter.x > 0.5) {
    float yy = vRest.y * uSheetPx.y;
    float xx = (vRest.x - 0.5) * uSheetPx.x;
    float tw = max(fwidth(yy), 0.35);
    float s1 = yy - (uLetter.y * uSheetPx.y + xx * uLetterTilt);
    float s2 = yy - (uLetter.z * uSheetPx.y - xx * uLetterTilt * 0.7);
    float wob = vnoise(vec2(xx * 0.05, 3.7)) * 0.6 + 0.4;
    float l1 = 1.0 - smoothstep(0.15 * tw, 0.9 * tw + 0.35, abs(s1));
    float b1 = smoothstep(-2.5, 2.5, s1) * 2.0 - 1.0;
    lip = (1.0 - smoothstep(0.0, 1.6 * tw + 0.8, abs(s1 - 1.4 * tw - 0.6)));
    if (uLetter.x < 1.5) {
      slope.y += b1 * uLetter.w;
      lf = l1 * wob;
    } else {
      float l2 = 1.0 - smoothstep(0.15 * tw, 0.9 * tw + 0.35, abs(s2));
      float b2 = smoothstep(-2.5, 2.5, s2);
      slope.y += (b1 * 0.5 - 0.5) * uLetter.w + b2 * uLetter.w;
      lf = max(l1, l2) * wob;
      lip = max(lip, 1.0 - smoothstep(0.0, 1.6 * tw + 0.8, abs(s2 - 1.4 * tw - 0.6)));
    }
  }
  vec2 pert = -slope;
  vec3 dp1 = dFdx(vPos), dp2 = dFdy(vPos);
  vec2 du1 = dFdx(vRest), du2 = dFdy(vRest);
  vec3 dp2perp = cross(dp2, n), dp1perp = cross(n, dp1);
  vec3 T = dp2perp * du1.x + dp1perp * du2.x;
  vec3 B = dp2perp * du1.y + dp1perp * du2.y;
  float invmax = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-20));
  n = normalize(n + (T * pert.x + B * pert.y) * invmax * (front ? 1.0 : -1.0));

  vec2 gp = vRest*uSheetPx*0.9;
  float grain = (vnoise(gp*0.55)*0.6 + vnoise(gp*1.7+17.0)*0.4) - 0.5;

  vec2 img = vec2((vRest.x-uInset.x)/(uInset.z-uInset.x), ((1.0-vRest.y)-uInset.y)/(uInset.w-uInset.y));
  vec2 pp = vec2(vRest.x, 1.0-vRest.y) * uSheetPx;
  vec2 r0 = uInset.xy * uSheetPx, r1 = uInset.zw * uSheetPx;
  vec2 dd = max(r0 - pp, pp - r1);
  float dimg = max(dd.x, dd.y);
  float inImg = clamp(0.5 - dimg / max(fwidth(dimg), 1e-4), 0.0, 1.0) * uHasImage * uImgFade;
  vec3 paper = toLinear(uPaper);
  vec3 albedo = paper;
  if (front) {
    vec3 ic = toLinear(texture(uImage, uCover.xy + clamp(img,0.0,1.0)*uCover.zw).rgb);
    albedo = mix(paper, ic, inImg);
    float wht = crack + max(fold, 0.0) * 0.015 + lf * 0.16 * uFoldAmt;
    albedo = mix(albedo, paper * 1.02, clamp(wht, 0.0, 0.6) * inImg);
  } else {
    vec2 mimg = vec2(1.0-img.x, img.y);
    vec3 ic = toLinear(texture(uImage, uCover.xy + clamp(mimg,0.0,1.0)*uCover.zw).rgb);
    float lum = dot(ic, vec3(0.3,0.59,0.11));
    albedo = paper * mix(1.0, 0.82 + 0.18*lum/max(dot(paper,vec3(0.3,0.59,0.11)),0.01), uShow*inImg);
  }
  albedo *= 1.0 + grain*uGrain*mix(0.06, 0.09, 1.0-inImg);

  vec3 nFlat = vec3(0.0,0.0,1.0);
  float L = lightAt(n)/lightAt(nFlat);
  L += (max(dot(n,uKeyD),0.0) - max(dot(nG,uKeyD),0.0)) * 0.6;
  L *= 1.0 - max(-fold, 0.0) * 0.22 - lf * 0.3 * min(uFoldAmt * 2.0, 1.0);
  L += max(fold, 0.0) * 0.07 + lip * 0.05 * min(uFoldAmt * 2.0, 1.0);
  float rake = (max(dot(n,uRake),0.0) - max(dot(nFlat,uRake),0.0)*(1.0-uCrumple)) * uRakeAmt * 1.6;
  vec3 V = normalize(uEye - vPos);
  vec3 H = normalize(uKey + V);
  float shin = mix(18.0, 110.0, uGloss);
  float ks = mix(0.012, 0.16, uGloss);
  float spec = pow(max(dot(n,H),0.0), shin) * ks;
  float specR = pow(max(dot(n,normalize(uRake + V)),0.0), shin*0.7) * mix(0.01, 0.14, uGloss) * uRakeAmt;
  float flatSpec = pow(max(dot(nFlat,H),0.0), shin) * ks * (1.0-uCrumple);
  float lum = dot(albedo, vec3(0.3,0.59,0.11));
  float sheen = mix(0.22, 1.0, clamp(lum*2.2, 0.0, 1.0));
  vec3 col = albedo * (L*vAO + rake) + vec3((spec + specR - flatSpec*0.7) * sheen);
  outColor = vec4(toSRGB(col)*aa, aa);
}`;

const MASK_VS = `#version 300 es
in vec3 aPos;
uniform vec3 uDir; uniform vec2 uHalf;
void main(){ vec2 p = aPos.xy - uDir.xy/uDir.z*aPos.z; gl_Position = vec4(p/uHalf, 0.0, 1.0); }`;

const MASK_FS = `#version 300 es
precision mediump float;
uniform vec4 uCol; out vec4 o; void main(){ o = uCol; }`;

const QUAD_VS = `#version 300 es
in vec2 aQ; out vec2 vUV;
void main(){ vUV = aQ*0.5+0.5; gl_Position = vec4(aQ,0.0,1.0); }`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform vec2 uStepA; uniform vec2 uStepB; out vec4 o;
void main(){
  vec2 acc = vec2(0.0); float wsum = 0.0;
  for (int i=-12;i<=12;i++){ float x=float(i); float w=exp(-x*x/72.0);
    acc.x += texture(uTex, vUV+uStepA*x).r*w; acc.y += texture(uTex, vUV+uStepB*x).g*w; wsum += w; }
  o = vec4(acc/wsum, 0.0, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform vec3 uShadow; uniform vec2 uAmt; out vec4 o;
void main(){ vec2 m = texture(uTex, vUV).rg; float a = clamp(m.r*uAmt.x + m.g*uAmt.y, 0.0, 1.0);
  o = vec4(uShadow*a, a); }`;

const GL_CTX_OPTS: WebGLContextAttributes = {
  antialias: true,
  premultipliedAlpha: true,
  alpha: true,
};

interface ProgramBundle {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
}

interface SceneItemGPU {
  vao: WebGLVertexArrayObject | null;
  maskVao: WebGLVertexArrayObject | null;
  bPos: WebGLBuffer | null;
  bNrm: WebGLBuffer | null;
  bAO: WebGLBuffer | null;
  tex: WebGLTexture | null;
  imgW: number;
  imgH: number;
  hasImage: number;
  img: TexImageSource | null;
  fadeStart: number;
  soupPos: Float32Array;
  soupNrm: Float32Array;
  soupAO: Float32Array;
  built: string;
  c: number;
}

interface CreaseCacheEntry {
  tex: WebGLTexture | null;
  ready: boolean;
  used: number;
  seed: number;
}

interface CreaseJob {
  key: string;
  w: number;
  h: number;
  job: Generator<void, Uint8Array, unknown>;
  data: Uint8Array | null;
}

interface ShadowRT {
  w: number;
  h: number;
  used: number;
  a: { t: WebGLTexture | null; fb: WebGLFramebuffer | null };
  b: { t: WebGLTexture | null; fb: WebGLFramebuffer | null };
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vsSrc],
    [gl.FRAGMENT_SHADER, fsSrc],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  return prog;
}

function introspectProgram(gl: WebGL2RenderingContext, p: WebGLProgram): ProgramBundle {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = (gl.getAttachedShaders(p) || [])
      .map((s) => gl.getShaderInfoLog(s) || '')
      .join('\n');
    throw new Error((gl.getProgramInfoLog(p) || 'link error') + '\n' + log);
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(p, i);
    if (info) u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

function compilePrograms(gl: WebGL2RenderingContext): WebGLProgram[] {
  return [
    linkProgram(gl, PAPER_VS, PAPER_FS),
    linkProgram(gl, MASK_VS, MASK_FS),
    linkProgram(gl, QUAD_VS, BLUR_FS),
    linkProgram(gl, QUAD_VS, SHADOW_FS),
  ];
}

export class CrumpleScene {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  d: CrumpleMeshData;
  paperProg: ProgramBundle;
  maskProg: ProgramBundle;
  blurProg: ProgramBundle;
  shadowProg: ProgramBundle;
  fanStart: Int32Array;
  fan: Int32Array;
  pos: Float32Array;
  fn: Float32Array;
  fu: Float32Array;
  ao: Float32Array;
  bRest: WebGLBuffer | null;
  quadVao: WebGLVertexArrayObject | null;
  neutralTex: WebGLTexture | null;
  creaseMaps = new Map<string, CreaseCacheEntry>();
  creaseQueue: CreaseJob[] = [];
  pumpFrame = -1;
  pumpSpent = 0;
  maxTexture = 4096;
  items = new Map<string, SceneItemGPU>();
  shadowRTs = new Map<string, ShadowRT>();

  constructor(
    canvas: HTMLCanvasElement,
    mesh: CrumpleMeshData,
    precompiled?: { gl: WebGL2RenderingContext; programs: WebGLProgram[] }
  ) {
    this.canvas = canvas;
    this.d = mesh;
    const gl = precompiled ? precompiled.gl : canvas.getContext('webgl2', GL_CTX_OPTS);
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    const progs = precompiled ? precompiled.programs : compilePrograms(gl);
    this.paperProg = introspectProgram(gl, progs[0]);
    this.maskProg = introspectProgram(gl, progs[1]);
    this.blurProg = introspectProgram(gl, progs[2]);
    this.shadowProg = introspectProgram(gl, progs[3]);
    this.maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;

    const { N, F, faces, rest } = mesh;
    const fanStart = new Int32Array(N + 1);
    for (let i = 0; i < F * 3; i++) fanStart[faces[i] + 1]++;
    for (let i = 0; i < N; i++) fanStart[i + 1] += fanStart[i];
    const fan = new Int32Array(F * 3);
    const write = fanStart.slice(0, N);
    for (let f = 0; f < F; f++) {
      for (let e = 0; e < 3; e++) fan[write[faces[f * 3 + e]]++] = f;
    }

    this.fanStart = fanStart;
    this.fan = fan;
    this.pos = new Float32Array(N * 3);
    this.fn = new Float32Array(F * 3);
    this.fu = new Float32Array(F * 3);
    this.ao = new Float32Array(N);

    const restSoup = new Float32Array(F * 6);
    for (let i = 0; i < F * 3; i++) {
      restSoup[i * 2] = rest[faces[i] * 2];
      restSoup[i * 2 + 1] = rest[faces[i] * 2 + 1];
    }
    this.bRest = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bRest);
    gl.bufferData(gl.ARRAY_BUFFER, restSoup, gl.STATIC_DRAW);

    this.quadVao = gl.createVertexArray();
    gl.bindVertexArray(this.quadVao);
    const qBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    for (const prog of [this.blurProg, this.shadowProg]) {
      const loc = gl.getAttribLocation(prog.p, 'aQ');
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
    }
    gl.bindVertexArray(null);

    this.neutralTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.neutralTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([128, 128, 128, 0])
    );
  }

  creasePending() {
    return this.creaseQueue.length > 0;
  }

  pumpCrease(budgetMs: number, frameTime?: number) {
    const nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const start = nowFn();
    if (frameTime !== undefined) {
      if (frameTime !== this.pumpFrame) {
        this.pumpFrame = frameTime;
        this.pumpSpent = 0;
      }
      budgetMs -= this.pumpSpent;
      if (budgetMs <= 0) return;
    }

    const gl = this.gl;
    try {
      while (this.creaseQueue.length) {
        const job = this.creaseQueue[0];
        const entry = this.creaseMaps.get(job.key);
        if (!entry || start - entry.used > 1000) {
          this.creaseQueue.shift();
          if (entry) {
            gl.deleteTexture(entry.tex);
            this.creaseMaps.delete(job.key);
          }
        } else {
          if (!job.data) {
            let step = job.job.next();
            while (!step.done && nowFn() - start < budgetMs) step = job.job.next();
            if (!step.done) return;
            job.data = step.value;
            if (nowFn() - start >= budgetMs * 0.5) return;
          }
          this.creaseQueue.shift();
          gl.bindTexture(gl.TEXTURE_2D, entry.tex);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            job.w,
            job.h,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            job.data
          );
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          entry.ready = true;
          job.data = null;
          if (nowFn() - start >= budgetMs) return;
        }
      }
    } finally {
      if (frameTime !== undefined) this.pumpSpent += nowFn() - start;
    }
  }

  private creaseKey(w: number, h: number, dpr: number, seed: number) {
    const scale = Math.min(1, 1024 / Math.max(w * dpr, h * dpr, 1));
    const cw = Math.max(64, Math.round((w * dpr * scale) / 32) * 32);
    const ch = Math.max(64, Math.round((h * dpr * scale) / 32) * 32);
    return { w: cw, h: ch, key: `${cw}x${ch}:${seed}` };
  }

  creaseReady(w: number, h: number, dpr: number, seed: number) {
    this.creaseFor(w, h, dpr, seed);
    const entry = this.creaseMaps.get(this.creaseKey(w, h, dpr, seed).key);
    return !!entry && entry.ready;
  }

  private creaseFor(w: number, h: number, dpr: number, seed: number) {
    const { w: cw, h: ch, key } = this.creaseKey(w, h, dpr, seed);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let entry = this.creaseMaps.get(key);
    if (!entry) {
      if (this.creaseMaps.size >= 4) {
        let oldestKey = '';
        let oldestTime = Infinity;
        for (const [k, v] of this.creaseMaps) {
          if (v.ready && v.used < oldestTime) {
            oldestTime = v.used;
            oldestKey = k;
          }
        }
        const evict = oldestKey ? this.creaseMaps.get(oldestKey) : undefined;
        if (evict) {
          this.gl.deleteTexture(evict.tex);
          this.creaseMaps.delete(oldestKey);
        }
      }
      entry = { tex: this.gl.createTexture(), ready: false, used: now, seed };
      this.creaseMaps.set(key, entry);
      this.creaseQueue.push({
        key,
        w: cw,
        h: ch,
        job: generateCreaseMap(cw, ch, seed),
        data: null,
      });
    }
    entry.used = now;
    if (entry.ready) return entry.tex;
    let fallback: CreaseCacheEntry | null = null;
    for (const v of this.creaseMaps.values()) {
      if (v.ready && v.seed === seed && (!fallback || v.used > fallback.used)) fallback = v;
    }
    return fallback ? fallback.tex : this.neutralTex;
  }

  private item(key: string): SceneItemGPU {
    let it = this.items.get(key);
    if (it) return it;
    const gl = this.gl;
    const F = this.d.F;
    const soupPos = new Float32Array(F * 9);
    const soupNrm = new Float32Array(F * 9);
    const soupAO = new Float32Array(F * 3);
    const prog = this.paperProg.p;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const makeBuf = (arr: Float32Array, name: string, size: number) => {
      const buf = gl.createBuffer();
      const loc = gl.getAttribLocation(prog, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      }
      return buf;
    };

    const bPos = makeBuf(soupPos, 'aPos', 3);
    const bNrm = makeBuf(soupNrm, 'aNormal', 3);
    const bAO = makeBuf(soupAO, 'aAO', 1);

    const restLoc = gl.getAttribLocation(prog, 'aRest');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bRest);
    if (restLoc >= 0) {
      gl.enableVertexAttribArray(restLoc);
      gl.vertexAttribPointer(restLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const maskVao = gl.createVertexArray();
    gl.bindVertexArray(maskVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
    const maskLoc = gl.getAttribLocation(this.maskProg.p, 'aPos');
    gl.enableVertexAttribArray(maskLoc);
    gl.vertexAttribPointer(maskLoc, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([240, 238, 232, 255])
    );

    it = {
      vao,
      maskVao,
      bPos,
      bNrm,
      bAO,
      tex,
      imgW: 1,
      imgH: 1,
      hasImage: 0,
      img: null,
      fadeStart: 0,
      soupPos,
      soupNrm,
      soupAO,
      built: '',
      c: 0,
    };
    this.items.set(key, it);
    return it;
  }

  removeItem(key: string) {
    const it = this.items.get(key);
    if (!it) return;
    const gl = this.gl;
    gl.deleteVertexArray(it.vao);
    gl.deleteVertexArray(it.maskVao);
    gl.deleteBuffer(it.bPos);
    gl.deleteBuffer(it.bNrm);
    gl.deleteBuffer(it.bAO);
    gl.deleteTexture(it.tex);
    this.items.delete(key);
  }

  setImage(key: string, img: TexImageSource | null, fade = true) {
    const gl = this.gl;
    const it = this.item(key);
    if (it.img === img) return;
    it.img = img;
    gl.bindTexture(gl.TEXTURE_2D, it.tex);
    if (!img) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([240, 238, 232, 255])
      );
      it.hasImage = 0;
      return;
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);

    const anyImg = img as HTMLImageElement;
    it.imgW = anyImg.naturalWidth || anyImg.width || 1;
    it.imgH = anyImg.naturalHeight || anyImg.height || 1;
    const prevHas = it.hasImage;
    it.hasImage = 1;
    if (fade || !prevHas) {
      it.fadeStart = typeof performance !== 'undefined' ? performance.now() : 0;
    }
  }

  fading(key?: string) {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    if (key !== undefined) {
      const it = this.items.get(key);
      return !!it && !!it.hasImage && now - it.fadeStart < 450;
    }
    for (const it of this.items.values()) {
      if (it.hasImage && now - it.fadeStart < 450) return true;
    }
    return false;
  }

  private ensureShadowRT(w: number, h: number): ShadowRT {
    const gl = this.gl;
    const key = `${w}x${h}`;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const existing = this.shadowRTs.get(key);
    if (existing) {
      existing.used = now;
      return existing;
    }
    if (this.shadowRTs.size >= 4) {
      let oldestKey = '';
      let oldestTime = Infinity;
      for (const [k, v] of this.shadowRTs) {
        if (v.used < oldestTime) {
          oldestTime = v.used;
          oldestKey = k;
        }
      }
      const evict = this.shadowRTs.get(oldestKey);
      if (evict) {
        for (const buf of [evict.a, evict.b]) {
          gl.deleteTexture(buf.t);
          gl.deleteFramebuffer(buf.fb);
        }
        this.shadowRTs.delete(oldestKey);
      }
    }
    const makePair = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, fb };
    };
    const rt: ShadowRT = { w, h, used: now, a: makePair(), b: makePair() };
    this.shadowRTs.set(key, rt);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return rt;
  }

  private build(gpuItem: SceneItemGPU, item: CrumpleRenderItem, opts: CrumpleSceneOptions) {
    const { N, F, K, keys, faces, relief, crumple, center, rest } = this.d;
    const kf = Math.min(1, Math.max(0, item.progress)) * (K - 1);
    const k1 = Math.min(K - 2, Math.floor(kf));
    const t = kf - k1;
    const k0 = Math.max(0, k1 - 1);
    const k2 = k1 + 1;
    const k3 = Math.min(K - 1, k1 + 2);
    const t2 = t * t;
    const t3 = t2 * t;
    const w0 = -0.5 * t3 + t2 - 0.5 * t;
    const w1 = 1.5 * t3 - 2.5 * t2 + 1;
    const w2 = -1.5 * t3 + 2 * t2 + 0.5 * t;
    const w3 = 0.5 * t3 - 0.5 * t2;
    const cr = crumple[k1] * (1 - t) + crumple[k2] * t;
    gpuItem.c = cr;

    const tw = item.w;
    const th = item.h;
    const diag = Math.sqrt(tw * th);
    const bScale = 1 + (opts.ballSize - 1) * cr;
    const sx = (tw + (diag - tw) * cr) * bScale;
    const sy = (th + (diag - th) * cr) * bScale;
    const cx = (center[k1 * 2] * (1 - t) + center[k2 * 2] * t) * cr;
    const cy = (center[k1 * 2 + 1] * (1 - t) + center[k2 * 2 + 1] * t) * cr;

    const pos = this.pos;
    const o0 = k0 * N * 3;
    const o1 = k1 * N * 3;
    const o2 = k2 * N * 3;
    const o3 = k3 * N * 3;

    const tiltAmt = item.tilt * cr * cr;
    const ax = Math.cos(item.tiltAxis);
    const ay = Math.sin(item.tiltAxis);
    const ct = Math.cos(tiltAmt);
    const st = Math.sin(tiltAmt);
    const spin = item.flatRot + (item.spin - item.flatRot) * cr;
    const cs = Math.cos(spin);
    const ss = Math.sin(spin);

    let meanZ = 0;
    for (let i = 0; i < N; i++) {
      meanZ += keys[o1 + i * 3 + 2] * (1 - t) + keys[o2 + i * 3 + 2] * t;
    }
    meanZ = (meanZ / N) * diag * bScale;

    let minZ = 1e9;
    for (let i = 0; i < N; i++) {
      const idx = i * 3;
      const px =
        (w0 * keys[o0 + idx] + w1 * keys[o1 + idx] + w2 * keys[o2 + idx] + w3 * keys[o3 + idx] - cx) *
        sx;
      const py =
        (w0 * keys[o0 + idx + 1] +
          w1 * keys[o1 + idx + 1] +
          w2 * keys[o2 + idx + 1] +
          w3 * keys[o3 + idx + 1] -
          cy) *
        sy;
      const pz =
        Math.max(
          0,
          w0 * keys[o0 + idx + 2] +
            w1 * keys[o1 + idx + 2] +
            w2 * keys[o2 + idx + 2] +
            w3 * keys[o3 + idx + 2]
        ) *
          diag *
          bScale -
        meanZ;

      const proj = ax * px + ay * py;
      const rx = px * ct + ay * pz * st + ax * proj * (1 - ct);
      const ry = py * ct - ax * pz * st + ay * proj * (1 - ct);
      const rz = pz * ct + (ax * py - ay * px) * st;

      pos[idx] = rx * cs - ry * ss;
      pos[idx + 1] = rx * ss + ry * cs;
      pos[idx + 2] = rz;
      if (rz < minZ) minZ = rz;
    }

    const flatFactor = (1 - cr) ** 3;
    const reliefScale = opts.creases * 0.02 * diag * flatFactor;
    const curlScale = opts.creases * 0.03 * diag * flatFactor;
    const liftZ = opts.lift * diag + item.hoverLift * diag * 0.035 * flatFactor;
    const offX = item.x + tw / 2 - opts.width / 2 + item.offX * item.w * cr;
    const offY = -(item.y + th / 2 - opts.height / 2) - item.offY * item.h * cr;
    const curl = item.curl;

    for (let i = 0; i < N; i++) {
      const idx = i * 3;
      const rx = rest[i * 2];
      const ry = rest[i * 2 + 1];
      const c0 = Math.max(0, 1 - Math.hypot(rx, 1 - ry) / 0.42);
      const c1 = Math.max(0, 1 - Math.hypot(1 - rx, 1 - ry) / 0.42);
      const c2 = Math.max(0, 1 - Math.hypot(1 - rx, ry) / 0.42);
      const c3 = Math.max(0, 1 - Math.hypot(rx, ry) / 0.42);
      const curlVal =
        Math.max(0, curl[0]) * c0 * c0 * c0 +
        Math.max(0, curl[1]) * c1 * c1 * c1 +
        Math.max(0, curl[2]) * c2 * c2 * c2 +
        Math.max(0, curl[3]) * c3 * c3 * c3;
      pos[idx] += offX;
      pos[idx + 1] += offY;
      pos[idx + 2] += -minZ + (relief[i] + 0.4) * reliefScale + curlVal * curlScale + liftZ;
    }

    const fn = this.fn;
    const fu = this.fu;
    for (let f = 0; f < F; f++) {
      const i0 = faces[f * 3] * 3;
      const i1 = faces[f * 3 + 1] * 3;
      const i2 = faces[f * 3 + 2] * 3;
      const ax = pos[i1] - pos[i0];
      const ay = pos[i1 + 1] - pos[i0 + 1];
      const az = pos[i1 + 2] - pos[i0 + 2];
      const bx = pos[i2] - pos[i0];
      const by = pos[i2 + 1] - pos[i0 + 1];
      const bz = pos[i2 + 2] - pos[i0 + 2];
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      fn[f * 3] = nx;
      fn[f * 3 + 1] = ny;
      fn[f * 3 + 2] = nz;
      const mag = Math.hypot(nx, ny, nz) || 1;
      fu[f * 3] = nx / mag;
      fu[f * 3 + 1] = ny / mag;
      fu[f * 3 + 2] = nz / mag;
    }

    let mx = 0;
    let my = 0;
    let mz = 0;
    for (let i = 0; i < N; i++) {
      mx += pos[i * 3];
      my += pos[i * 3 + 1];
      mz += pos[i * 3 + 2];
    }
    mx /= N;
    my /= N;
    mz /= N;

    const aoArr = this.ao;
    let maxDist = 1e-6;
    for (let i = 0; i < N; i++) {
      const dist = Math.hypot(pos[i * 3] - mx, pos[i * 3 + 1] - my, pos[i * 3 + 2] - mz);
      aoArr[i] = dist;
      if (dist > maxDist) maxDist = dist;
    }
    const aoStrength = opts.ao * cr * cr;
    for (let i = 0; i < N; i++) {
      let u = (aoArr[i] / maxDist - 0.45) / 0.5;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      u = u * u * (3 - 2 * u);
      aoArr[i] = 1 - aoStrength * (1 - u) * 0.75;
    }

    const creaseCos = Math.cos((opts.creaseAngle * Math.PI) / 180);
    const fanStart = this.fanStart;
    const fan = this.fan;
    const soupPos = gpuItem.soupPos;
    const soupNrm = gpuItem.soupNrm;
    const soupAO = gpuItem.soupAO;

    for (let f = 0; f < F; f++) {
      const ux = fu[f * 3];
      const uy = fu[f * 3 + 1];
      const uz = fu[f * 3 + 2];
      for (let e = 0; e < 3; e++) {
        const vIdx = faces[f * 3 + e];
        let sxn = 0;
        let syn = 0;
        let szn = 0;
        for (let k = fanStart[vIdx]; k < fanStart[vIdx + 1]; k++) {
          const nf = fan[k];
          if (fu[nf * 3] * ux + fu[nf * 3 + 1] * uy + fu[nf * 3 + 2] * uz >= creaseCos) {
            sxn += fn[nf * 3];
            syn += fn[nf * 3 + 1];
            szn += fn[nf * 3 + 2];
          }
        }
        const inv = Math.hypot(sxn, syn, szn) || 1;
        const dst = (f * 3 + e) * 3;
        soupNrm[dst] = sxn / inv;
        soupNrm[dst + 1] = syn / inv;
        soupNrm[dst + 2] = szn / inv;
        soupPos[dst] = pos[vIdx * 3];
        soupPos[dst + 1] = pos[vIdx * 3 + 1];
        soupPos[dst + 2] = pos[vIdx * 3 + 2];
        soupAO[f * 3 + e] = aoArr[vIdx];
      }
    }

    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, gpuItem.bPos);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, soupPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, gpuItem.bNrm);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, soupNrm);
    gl.bindBuffer(gl.ARRAY_BUFFER, gpuItem.bAO);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, soupAO);
  }

  render(opts: CrumpleSceneOptions, items: CrumpleRenderItem[]) {
    const gl = this.gl;
    const margin = opts.margin;
    const totalW = opts.width + 2 * margin;
    const totalH = opts.height + 2 * margin;
    const pw = Math.max(1, Math.round(totalW * opts.dpr));
    const ph = Math.max(1, Math.round(totalH * opts.dpr));
    if (this.canvas.width < pw || this.canvas.height < ph) {
      this.canvas.width = Math.max(this.canvas.width, pw);
      this.canvas.height = Math.max(this.canvas.height, ph);
    }

    const halfW = totalW / 2;
    const halfH = totalH / 2;

    if (!items.length) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { pw, ph };
    }

    const iw = items[0].w;
    const ih = items[0].h;
    const creaseTex = this.creaseFor(iw, ih, opts.dpr, opts.seed);
    const optsKey = [
      opts.width,
      opts.height,
      opts.creases,
      opts.creaseAngle,
      opts.lift,
      opts.ballSize,
      opts.ao,
    ].join('|');

    for (const it of items) {
      const gpuIt = this.item(it.key);
      const buildKey =
        optsKey +
        '|' +
        [
          it.x,
          it.y,
          it.w,
          it.h,
          it.progress.toFixed(5),
          it.tilt,
          it.tiltAxis,
          it.spin,
          it.flatRot,
          it.offX,
          it.offY,
          it.curl.join(','),
          it.hoverLift.toFixed(4),
        ].join('|');
      if (gpuIt.built !== buildKey) {
        this.build(gpuIt, it, opts);
        gpuIt.built = buildKey;
      }
    }

    const diag = Math.sqrt(iw * ih);
    const camD = Math.max(iw, ih) * 2.6;
    const rtW = Math.max(64, Math.round(totalW / 3));
    const rtH = Math.max(64, Math.round(totalH / 3));
    const rt = this.ensureShadowRT(rtW, rtH);

    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.a.fb);
    gl.viewport(0, 0, rtW, rtH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.blendEquation(gl.MAX);
    gl.useProgram(this.maskProg.p);
    gl.uniform2f(this.maskProg.u.uHalf, halfW, halfH);

    const keyDir = opts.keyDir;
    for (const it of items) {
      const gpuIt = this.item(it.key);
      gl.bindVertexArray(gpuIt.maskVao);
      gl.colorMask(true, false, false, false);
      gl.uniform3f(this.maskProg.u.uDir, 0, 0, 1);
      gl.uniform4f(this.maskProg.u.uCol, 1, 0, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, this.d.F * 3);
      gl.colorMask(false, true, false, false);
      gl.uniform3f(this.maskProg.u.uDir, keyDir[0], keyDir[1], keyDir[2]);
      gl.uniform4f(this.maskProg.u.uCol, 0, 1, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, this.d.F * 3);
    }

    gl.colorMask(true, true, true, true);
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    gl.useProgram(this.blurProg.p);
    gl.bindVertexArray(this.quadVao);

    const blurA = (diag * 0.026) / 18;
    const blurB = (diag * 0.012) / 18;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.b.fb);
    gl.bindTexture(gl.TEXTURE_2D, rt.a.t);
    gl.uniform1i(this.blurProg.u.uTex, 0);
    gl.uniform2f(this.blurProg.u.uStepA, blurA / rtW, 0);
    gl.uniform2f(this.blurProg.u.uStepB, blurB / rtW, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.a.fb);
    gl.bindTexture(gl.TEXTURE_2D, rt.b.t);
    gl.uniform2f(this.blurProg.u.uStepA, 0, blurA / rtH);
    gl.uniform2f(this.blurProg.u.uStepB, 0, blurB / rtH);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.shadowProg.p);
    gl.bindTexture(gl.TEXTURE_2D, rt.a.t);
    gl.uniform1i(this.shadowProg.u.uTex, 0);

    const shadowRgba = parseColorRgba(opts.shadow, [0.1, 0.08, 0.05, 0.4]);
    gl.uniform3f(this.shadowProg.u.uShadow, shadowRgba[0], shadowRgba[1], shadowRgba[2]);
    const shAlpha = shadowRgba[3] * opts.shadowAmt;
    gl.uniform2f(this.shadowProg.u.uAmt, shAlpha * 0.55, shAlpha * 0.5);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.paperProg.p);

    const u = this.paperProg.u;
    gl.uniform2f(u.uHalf, halfW, halfH);
    gl.uniform1f(u.uD, camD);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, creaseTex);
    gl.uniform1i(u.uCrease, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uImage, 0);

    const paperRgba = parseColorRgba(opts.paper, [0.96, 0.95, 0.92, 1]);
    gl.uniform3f(u.uPaper, paperRgba[0], paperRgba[1], paperRgba[2]);
    gl.uniform3f(u.uKey, keyDir[0], keyDir[1], keyDir[2]);
    const az = Math.atan2(keyDir[1], keyDir[0]);
    const el = (38 * Math.PI) / 180;
    gl.uniform3f(u.uKeyD, Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el));
    gl.uniform3f(u.uFill, opts.fillDir[0], opts.fillDir[1], opts.fillDir[2]);
    gl.uniform1f(u.uGloss, opts.gloss);
    gl.uniform1f(u.uGrain, opts.grain);
    gl.uniform1f(u.uShow, opts.show);

    for (const it of items) {
      const gpuIt = this.item(it.key);
      const w = it.w;
      const h = it.h;
      const cx = it.x + w / 2 - opts.width / 2;
      const cy = -(it.y + h / 2 - opts.height / 2);
      gl.uniform2f(u.uCenter, cx, cy);
      gl.uniform3f(u.uEye, cx, cy, camD);
      gl.bindTexture(gl.TEXTURE_2D, gpuIt.tex);

      const ins = opts.inset;
      const l = Math.min(0.45, ins[3] / w);
      const t = Math.min(0.45, ins[0] / h);
      const r = Math.max(l + 0.05, 1 - ins[1] / w);
      const b = Math.max(t + 0.05, 1 - ins[2] / h);
      gl.uniform4f(u.uInset, l, t, r, b);

      const boxRatio = ((r - l) * w) / ((b - t) * h);
      const imgRatio = gpuIt.imgW / gpuIt.imgH;
      let covW = 1;
      let covH = 1;
      if (imgRatio > boxRatio) covW = boxRatio / imgRatio;
      else covH = imgRatio / boxRatio;
      gl.uniform4f(u.uCover, (1 - covW) * it.focus[0], (1 - covH) * it.focus[1], covW, covH);
      gl.uniform1f(u.uHasImage, gpuIt.hasImage);

      const re = opts.rakeElev;
      gl.uniform3f(
        u.uRake,
        Math.cos(it.rakeAngle) * Math.cos(re),
        Math.sin(it.rakeAngle) * Math.cos(re),
        Math.sin(re)
      );
      gl.uniform1f(u.uRakeAmt, it.rake);
      gl.uniform1f(u.uCrumple, gpuIt.c);
      gl.uniform2f(u.uSheetPx, w, h);

      const maxR = Math.min(w, h) / 2;
      gl.uniform4f(
        u.uRadii,
        Math.min(opts.radii[0], maxR),
        Math.min(opts.radii[1], maxR),
        Math.min(opts.radii[2], maxR),
        Math.min(opts.radii[3], maxR)
      );

      const flatness = 1 - gpuIt.c;
      gl.uniform1f(u.uCreaseAmt, opts.creases * 1.05 * (0.35 + 0.65 * flatness));
      gl.uniform1f(u.uFoldAmt, Math.min(1, opts.creases * 1.4) * (0.4 + 0.6 * flatness));
      gl.uniform1f(u.uCrack, Math.min(1, opts.creases * 1.2) * 0.32 * flatness);

      const jit = it.foldJitter || [0, 0, 0];
      const foldS = 0.11 * flatness ** 3;
      if (it.fold === 1) gl.uniform4f(u.uLetter, 1, 0.5 + jit[0] * 0.015, 0, foldS);
      else if (it.fold === 2) {
        gl.uniform4f(u.uLetter, 2, 1 / 3 + jit[0] * 0.015, 2 / 3 + jit[1] * 0.015, foldS);
      } else {
        gl.uniform4f(u.uLetter, 0, 0, 0, 0);
      }
      gl.uniform1f(u.uLetterTilt, jit[2] * 0.012);
      gl.uniform2f(u.uFlip, it.flip[0], it.flip[1]);

      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      const fade = gpuIt.hasImage ? Math.min(1, (now - gpuIt.fadeStart) / 450) : 0;
      gl.uniform1f(u.uImgFade, fade * fade * (3 - 2 * fade));

      gl.bindVertexArray(gpuIt.vao);
      gl.drawArrays(gl.TRIANGLES, 0, this.d.F * 3);
    }

    gl.bindVertexArray(null);
    return { pw, ph };
  }

  dispose() {
    const ext = this.gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
  }
}

let cachedMeshPromise: Promise<CrumpleMeshData> | null = null;
let sharedCtx: SharedWebGLContext | null = null;
let sharedCtxPromise: Promise<SharedWebGLContext> | null = null;

function getMesh(): Promise<CrumpleMeshData> {
  if (!cachedMeshPromise) {
    cachedMeshPromise = decodeCrumpleMesh(CRUMPLE_MESH_B64).catch((err) => {
      cachedMeshPromise = null;
      throw err;
    });
  }
  return cachedMeshPromise;
}

function initSharedContext(): Promise<SharedWebGLContext> {
  if (!sharedCtxPromise) {
    sharedCtxPromise = (async () => {
      const mesh = await getMesh();
      await new Promise<void>((r) => setTimeout(r, 0));
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', GL_CTX_OPTS);
      if (!gl) throw new Error('WebGL2 unavailable');
      const progs = compilePrograms(gl);
      const parallelExt = gl.getExtension('KHR_parallel_shader_compile');
      if (parallelExt) {
        const t0 = Date.now();
        while (
          !progs.every((p) => gl.getProgramParameter(p, parallelExt.COMPLETION_STATUS_KHR) !== false) &&
          Date.now() - t0 < 4000
        ) {
          await new Promise<void>((r) => setTimeout(r, 8));
        }
      }
      const scene = new CrumpleScene(canvas, mesh, { gl, programs: progs });
      const ctx: SharedWebGLContext = {
        scene,
        canvas,
        users: 0,
        lost: false,
        listeners: new Set(),
      };
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        ctx.lost = true;
        ctx.listeners.forEach((cb) => cb());
      });
      sharedCtx = ctx;
      return ctx;
    })();
    const clearPending = () => {
      sharedCtxPromise = null;
    };
    sharedCtxPromise.then(clearPending, clearPending);
  }
  return sharedCtxPromise;
}

export async function acquireSharedContext(): Promise<SharedWebGLContext> {
  const ctx = sharedCtx && !sharedCtx.lost ? sharedCtx : await initSharedContext();
  ctx.users++;
  return ctx;
}

export function releaseSharedContext(ctx: SharedWebGLContext) {
  ctx.users--;
  if (ctx.users <= 0) {
    window.setTimeout(() => {
      if (ctx.users <= 0 && sharedCtx === ctx) {
        ctx.scene.dispose();
        sharedCtx = null;
      }
    }, 4000);
  }
}

export interface TweenTransition {
  type?: 'tween' | 'spring';
  duration?: number;
  ease?: [number, number, number, number] | number[];
  delay?: number;
  stiffness?: number;
  damping?: number;
}

function solveCubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const sampleDx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-6) return sampleY(u);
      const d = sampleDx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = x;
    while (hi - lo > 1e-6) {
      if (sampleX(u) < x) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
    return sampleY(u);
  };
}

/** Lightweight zero-dependency animation helper compatible with Framer's transition config */
export function animateProgress(
  from: number,
  to: number,
  options: TweenTransition & {
    onUpdate: (v: number) => void;
    onComplete?: () => void;
  }
): { stop: () => void } {
  const delayMs = Math.max(0, (options.delay ?? 0) * 1000);
  const durationMs = Math.max(1, (options.duration ?? 1.2) * 1000);
  const easeArr = Array.isArray(options.ease) && options.ease.length === 4 ? options.ease : [0.3, 0, 0.2, 1];
  const easeFn = solveCubicBezier(easeArr[0], easeArr[1], easeArr[2], easeArr[3]);

  let stopped = false;
  let rafId = 0;
  let startAt = performance.now() + delayMs;
  let startedSpring = false;
  let pos = from;
  let vel = 0;
  let lastT = startAt;

  const isSpring = options.type === 'spring';
  const stiffness = options.stiffness ?? 180;
  const damping = options.damping ?? 24;

  const tick = (now: number) => {
    if (stopped) return;
    if (now < startAt) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    if (isSpring) {
      if (!startedSpring) {
        startedSpring = true;
        lastT = now;
      }
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      const force = -stiffness * (pos - to) - damping * vel;
      vel += force * dt;
      pos += vel * dt;
      options.onUpdate(pos);
      if (Math.abs(pos - to) < 0.001 && Math.abs(vel) < 0.005) {
        options.onUpdate(to);
        options.onComplete?.();
        return;
      }
      rafId = requestAnimationFrame(tick);
      return;
    }

    const u = Math.min(1, Math.max(0, (now - startAt) / durationMs));
    const v = from + (to - from) * easeFn(u);
    options.onUpdate(v);
    if (u < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      options.onUpdate(to);
      options.onComplete?.();
    }
  };

  rafId = requestAnimationFrame(tick);
  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
    },
  };
}
