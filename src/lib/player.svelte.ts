import Webamp from 'webamp/butterchurn';
import type { Attachment } from 'svelte/attachments';
import type { Middleware, Preset } from 'webamp';
import { resolvePlaylistTracks } from './m3u';
import { loadVolume, saveVolume } from './storage';
import type { Station } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export class RadioPlayer {
  activeStationId = $state<string | null>(null);
  loadingStationId = $state<string | null>(null);
  errorStationId = $state<string | null>(null);
  isOpen = $state(true);
  isPaused = $state(false);
  isReady = $state(false);
  isSupported = $state(true);

  #webamp: Webamp | null = null;
  #playRequestId = 0;
  #errorTimeoutId: number | null = null;
  #disposed = false;
  #readyPromise: Promise<void> | null = null;
  #currentVolume = 20;
  #preMuteVolume: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.isSupported = Webamp.browserIsSupported();
      this.#currentVolume = loadVolume();
    }
  }

  mount: Attachment<HTMLElement> = (container) => {
    this.#disposed = false;

    if (!this.isSupported) {
      console.error('This browser does not support Webamp audio playback.');
      return;
    }

    let unsubscribeClose: (() => void) | null = null;

    this.#readyPromise = (async () => {
      const isCompactViewport = window.matchMedia('(max-width: 639px)').matches;

      const stateMiddleware: Middleware = () => (next) => (action) => {
        const result = next(action);
        if (isRecord(action)) {
          if (action.type === 'SET_VOLUME' && typeof action.volume === 'number') {
            const clamped = Math.round(Math.min(100, Math.max(0, action.volume)));
            this.#currentVolume = clamped;
            if (clamped > 0) {
              this.#preMuteVolume = null;
            }
            saveVolume(clamped);
          } else if (action.type === 'PLAY' || action.type === 'IS_PLAYING') {
            this.isPaused = false;
          } else if (
            action.type === 'PAUSE' ||
            action.type === 'STOP' ||
            action.type === 'IS_STOPPED' ||
            action.type === 'CLOSE_WINAMP'
          ) {
            this.isPaused = true;
          }
        }
        return result;
      };

      const webamp = new Webamp({
        enableDoubleSizeMode: false,
        enableHotkeys: false,
        enableMediaSession: true,
        windowLayout: isCompactViewport
          ? {
              main: { position: { top: 0, left: 0 } },
              equalizer: { position: { top: 116, left: 0 }, closed: true },
              playlist: {
                position: { top: 116, left: 0 },
                size: { extraWidth: 0, extraHeight: 2 },
              },
              milkdrop: {
                position: { top: 0, left: 0 },
                size: { extraWidth: 0, extraHeight: 0 },
                closed: true,
              },
            }
          : {
              main: { position: { top: 0, left: 0 } },
              equalizer: { position: { top: 116, left: 0 } },
              playlist: {
                position: { top: 232, left: 0 },
                size: { extraWidth: 0, extraHeight: 4 },
              },
              milkdrop: {
                position: { top: 0, left: 275 },
                size: { extraWidth: 7, extraHeight: 12 },
              },
            },
        requireButterchurnPresets: async (): Promise<Preset[]> => {
          const mod = await import('butterchurn-presets');
          const presets = mod.default.getPresets();
          return Object.keys(presets).map((name) => ({
            name,
            butterchurnPresetObject: presets[name],
          }));
        },
        __customMiddlewares: [stateMiddleware],
      });

      this.#webamp = webamp;
      this.#currentVolume = loadVolume();
      webamp.setVolume(this.#currentVolume);

      unsubscribeClose = webamp.onClose(() => {
        this.isOpen = false;
        this.isPaused = false;
        this.activeStationId = null;
        document.title = 'XRadio';
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      });

      await webamp.renderWhenReady(container);
      if (this.#disposed) {
        unsubscribeClose?.();
        webamp.dispose();
        return;
      }

      if (isCompactViewport && !this.activeStationId && !this.loadingStationId) {
        webamp.close();
        this.isOpen = false;
      }

      this.isReady = true;
    })().catch((error: unknown) => {
      console.error('Failed to initialize Webamp:', error);
    });

    return () => {
      this.#disposed = true;
      this.#clearErrorTimer();
      unsubscribeClose?.();
      this.#webamp?.dispose();
      this.#webamp = null;
      this.isReady = false;
    };
  };

  async waitUntilReady(): Promise<void> {
    if (this.isReady) return;
    await this.#readyPromise;
  }

  async playStation(station: Station, options: { updateHash?: boolean } = {}): Promise<void> {
    const requestId = ++this.#playRequestId;
    this.loadingStationId = station.id;
    this.#clearErrorTimer();
    this.errorStationId = null;

    try {
      await this.waitUntilReady();
      if (requestId !== this.#playRequestId) return;

      const webamp = this.#webamp;
      if (!webamp) {
        throw new Error('Player is not ready yet.');
      }

      const { tracks, failedCount, failedNames } = await resolvePlaylistTracks(station.playlist);
      if (requestId !== this.#playRequestId) return;

      if (tracks.length === 0) {
        console.error(`Could not load any playable stream for "${station.text}".`);
        this.#markStationError(station.id);
        return;
      }

      if (failedCount > 0) {
        console.warn(
          `${station.text}: skipped ${failedCount} unavailable channel(s):`,
          failedNames.join(', '),
        );
      }

      webamp.reopen();
      this.isOpen = true;
      this.isPaused = false;
      webamp.setTracksToPlay(tracks);
      this.activeStationId = station.id;
      document.title = `${station.text} | XRadio`;

      if (options.updateHash !== false) {
        const nextHash = `#${encodeURIComponent(station.id)}`;
        if (window.location.hash !== nextHash) {
          history.replaceState(null, '', nextHash);
        }
      }
    } catch (error) {
      if (requestId !== this.#playRequestId) return;
      console.error(`Failed to play "${station.text}":`, error);
      this.#markStationError(station.id);
    } finally {
      if (requestId === this.#playRequestId) {
        this.loadingStationId = null;
      }
    }
  }

  reopen(): void {
    if (!this.#webamp) return;
    this.#webamp.reopen();
    this.isOpen = true;
  }

  togglePlayPause(): void {
    const webamp = this.#webamp;
    if (!webamp) return;
    if (webamp.getMediaStatus() === 'PLAYING') {
      webamp.pause();
    } else if (webamp.getPlaylistTracks().length > 0) {
      if (!this.isOpen) {
        webamp.reopen();
        this.isOpen = true;
      }
      webamp.play();
    }
  }

  adjustVolume(delta: number): void {
    const webamp = this.#webamp;
    if (!webamp) return;
    const next = Math.min(100, Math.max(0, this.#currentVolume + delta));
    this.#preMuteVolume = null;
    webamp.setVolume(next);
  }

  toggleMute(): void {
    const webamp = this.#webamp;
    if (!webamp) return;
    if (this.#currentVolume > 0) {
      this.#preMuteVolume = this.#currentVolume;
      webamp.setVolume(0);
    } else {
      const target = this.#preMuteVolume && this.#preMuteVolume > 0 ? this.#preMuteVolume : 20;
      this.#preMuteVolume = null;
      webamp.setVolume(target);
    }
  }

  nextTrack(): void {
    const webamp = this.#webamp;
    if (!webamp || webamp.getPlaylistTracks().length === 0) return;
    webamp.nextTrack();
  }

  previousTrack(): void {
    const webamp = this.#webamp;
    if (!webamp || webamp.getPlaylistTracks().length === 0) return;
    webamp.previousTrack();
  }

  #markStationError(stationId: string): void {
    this.#clearErrorTimer();
    this.errorStationId = stationId;
    this.#errorTimeoutId = window.setTimeout(() => {
      if (this.errorStationId === stationId) {
        this.errorStationId = null;
      }
      this.#errorTimeoutId = null;
    }, 3500);
  }

  #clearErrorTimer(): void {
    if (this.#errorTimeoutId !== null) {
      window.clearTimeout(this.#errorTimeoutId);
      this.#errorTimeoutId = null;
    }
  }
}
