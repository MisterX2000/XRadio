import type { PlaylistEntry } from './types';

export interface ResolvedTrack {
  url: string;
  defaultName: string;
  duration: number;
}

export interface PlaylistResolutionResult {
  tracks: ResolvedTrack[];
  failedCount: number;
  failedNames: string[];
}

export function isPlaylistUrl(url: string): boolean {
  try {
    const pathname = new URL(url, window.location.href).pathname.toLowerCase();
    return pathname.endsWith('.m3u') || pathname.endsWith('.m3u8');
  } catch {
    return /\.m3u8?(?:$|[?#])/i.test(url);
  }
}

export function parseM3uFirstUrl(text: string, baseUrl: string): string | null {
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    try {
      const resolved = new URL(line, baseUrl);
      if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
        return resolved.href;
      }
    } catch {
      continue;
    }
  }
  return null;
}

export async function resolveStreamUrl(url: string): Promise<string> {
  if (!isPlaylistUrl(url)) {
    return url;
  }

  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Playlist request failed (${response.status})`);
  }

  const text = await response.text();
  const streamUrl = parseM3uFirstUrl(text, response.url || url);
  if (!streamUrl) {
    throw new Error('No playable stream URL found in playlist');
  }

  return streamUrl;
}

export async function resolvePlaylistTracks(
  playlist: PlaylistEntry[],
): Promise<PlaylistResolutionResult> {
  const results = await Promise.allSettled(
    playlist.map(async (entry) => ({
      url: await resolveStreamUrl(entry.url),
      defaultName: entry.name,
      duration: 0,
    })),
  );

  const tracks: ResolvedTrack[] = [];
  const failedNames: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      tracks.push(result.value);
    } else {
      failedNames.push(playlist[index]?.name ?? `Track ${index + 1}`);
    }
  });

  return {
    tracks,
    failedCount: failedNames.length,
    failedNames,
  };
}
