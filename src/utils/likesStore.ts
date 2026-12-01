const LIKES_STORAGE_KEY = 'rohit_portfolio_likes_v1';

export interface LikeEntry {
  count: number;
  liked: boolean;
}

type LikesMap = Record<string, LikeEntry>;
type LikesListener = () => void;

const listeners = new Set<LikesListener>();
let memoryCache: LikesMap | null = null;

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

function readLikesMap(): LikesMap {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') {
    memoryCache = {};
    return memoryCache;
  }
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) {
      memoryCache = {};
      return memoryCache;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      memoryCache = parsed as LikesMap;
      return memoryCache;
    }
  } catch {
    // Ignore malformed storage and fall back to fresh map
  }
  memoryCache = {};
  return memoryCache;
}

function writeLikesMap(next: LikesMap): void {
  memoryCache = next;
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
  const map = readLikesMap();
  const existing = map[id];
  if (existing && typeof existing.count === 'number') {
    return existing;
  }
  return {
    count: getSeedCount(id),
    liked: false,
  };
}

/**
 * One-way like increment: once liked, subsequent clicks are no-ops.
 */
export function incrementLike(id: string): LikeEntry {
  const current = getLikeEntry(id);
  if (current.liked) {
    return current;
  }
  const updated: LikeEntry = {
    count: current.count + 1,
    liked: true,
  };
  const nextMap: LikesMap = {
    ...readLikesMap(),
    [id]: updated,
  };
  writeLikesMap(nextMap);
  return updated;
}

export function subscribeLikes(listener: LikesListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
