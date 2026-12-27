const VOLUME_KEY = 'volume';
const FAVORITES_KEY = 'xradio:favorites';

const DEFAULT_VOLUME = 20;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadVolume(): number {
  const raw = readStorage(VOLUME_KEY);
  if (raw === null) return DEFAULT_VOLUME;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_VOLUME;
  return Math.min(100, Math.max(0, parsed));
}

export function saveVolume(volume: number): void {
  if (!Number.isFinite(volume)) return;
  const clamped = Math.round(Math.min(100, Math.max(0, volume)));
  writeStorage(VOLUME_KEY, String(clamped));
}

export function loadFavorites(): string[] {
  const raw = readStorage(FAVORITES_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  writeStorage(FAVORITES_KEY, JSON.stringify(ids));
}
