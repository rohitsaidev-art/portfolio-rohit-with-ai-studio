const LIKES_STORAGE_KEY = 'rohit_portfolio_likes_counts_v1';

export interface LikeEntry {
  count: number;
  liked: boolean;
}

type CountsMap = Record<string, number>;
type LikesListener = () => void;

const listeners = new Set<LikesListener>();
const likedThisPageLoad = new Set<string>();
let countsCache: CountsMap | null = null;

function hashId(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic, subtle initial count so every case study, image, and
 * experiment starts with a realistic baseline before backend sync is wired.
 */
function getSeedCount(id: string): number {
  const hash = hashId(id);
  if (id.startsWith('case-study:')) {
    return 18 + (hash % 31); // 18–48
  }
  if (id.startsWith('play:')) {
    return 9 + (hash % 24); // 9–32
  }
  return 5 + (hash % 18); // 5–22 for case study media
}

function readCountsMap(): CountsMap {
  if (countsCache) return countsCache;
  if (typeof window === 'undefined') {
    countsCache = {};
    return countsCache;
  }
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) {
      countsCache = {};
      return countsCache;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      countsCache = parsed as CountsMap;
      return countsCache;
    }
  } catch {
    // Ignore malformed storage and fall back to fresh map
  }
  countsCache = {};
  return countsCache;
}

function writeCountsMap(next: CountsMap): void {
  countsCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function getLikeEntry(id: string): LikeEntry {
  const map = readCountsMap();
  const storedCount = map[id];
  return {
    count: typeof storedCount === 'number' ? storedCount : getSeedCount(id),
    liked: likedThisPageLoad.has(id),
  };
}

/**
 * One-way like increment per page load: once clicked, cannot unlike during
 * the current view, while refreshing resets the click lock and keeps the count.
 */
export function incrementLike(id: string): LikeEntry {
  const current = getLikeEntry(id);
  if (current.liked) {
    return current;
  }
  likedThisPageLoad.add(id);
  const nextCount = current.count + 1;
  const nextMap: CountsMap = {
    ...readCountsMap(),
    [id]: nextCount,
  };
  writeCountsMap(nextMap);
  return {
    count: nextCount,
    liked: true,
  };
}

export function subscribeLikes(listener: LikesListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
