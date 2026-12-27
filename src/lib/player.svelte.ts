import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { Middleware, Preset } from 'webamp';
import type WebampType from 'webamp/butterchurn';
import { resolvePlaylistTracks } from './m3u';
import { loadVolume, saveVolume } from './storage';
import type { Station } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasAudioContextSupport(): boolean {
  if (typeof window === 'undefined') return true;
  const win = window as unknown as {
    AudioContext?: unknown;
    webkitAudioContext?: unknown;
  };
  return Boolean(win.AudioContext || win.webkitAudioContext);
}

export class RadioPlayer {
  activeStationId = $state<string | null>(null);
  loadingStationId = $state<string | null>(null);
  errorStationId = $state<string | null>(null);
  errorMessage = $state<string | null>(null);
  isOpen = $state(true);
  isPaused = $state(false);
  isReady = $state(false);
  isSupported = $state(true);

  #webamp: WebampType | null = null;
  #initialized = false;
  #container: HTMLElement | null = null;
  #unsubscribeClose: (() => void) | null = null;
  #playRequestId = 0;
  #errorTimeoutId: number | null = null;
  #disposed = false;
  #readyPromise: Promise<void> | null = null;
  #currentVolume = 20;
  #preMuteVolume: number | null = null;
  #isCompactViewport = false;
  #openAfterInit = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.isSupported = hasAudioContextSupport();
      this.#currentVolume = loadVolume();
      this.#isCompactViewport = window.matchMedia('(max-width: 639px)').matches;
      this.isOpen = !this.#isCompactViewport;
    }
  }

  mount: Attachment<HTMLElement> = (container) => {
    untrack(() => {
      this.#disposed = false;
      this.#container = container;
      this.#isCompactViewport = window.matchMedia('(max-width: 639px)').matches;

      if (!this.isSupported) {
        console.error('This browser does not support Webamp audio playback.');
        return;
      }

      if (this.#isCompactViewport) {
        // Defer the ~2 MB Webamp + Butterchurn bundle on mobile until user interaction
        this.isOpen = false;
      } else {
        void this.#ensureInitialized();
      }
    });

    return () => {
      this.#disposed = true;
      this.#container = null;
      this.#readyPromise = null;
      this.#clearErrorTimer();
      this.#unsubscribeClose?.();
      this.#unsubscribeClose = null;
      this.#webamp?.dispose();
      this.#webamp = null;
      this.#initialized = false;
      this.isReady = false;
    };
  };

  async #ensureInitialized(options: { openAfterInit?: boolean } = {}): Promise<void> {
    if (this.#initialized && this.#webamp) return;
    if (options.openAfterInit) {
      this.#openAfterInit = true;
    }
    if (this.#readyPromise) {
      await this.#readyPromise;
      return;
    }

    const container = this.#container;
    if (!container || !this.isSupported) return;

    this.#readyPromise = (async () => {
      const { default: Webamp } = await import('webamp/butterchurn');
      if (this.#disposed || !this.#container) return;

      if (!Webamp.browserIsSupported()) {
        this.isSupported = false;
        throw new Error('This browser does not support Webamp audio playback.');
      }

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

      this.#unsubscribeClose = webamp.onClose(() => {
        this.isOpen = false;
        this.isPaused = false;
        this.activeStationId = null;
        document.title = 'XRadio';
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      });

      await webamp.renderWhenReady(this.#container);
      if (this.#disposed) {
        this.#unsubscribeClose?.();
        this.#unsubscribeClose = null;
        webamp.dispose();
        return;
      }

      if (
        isCompactViewport &&
        !this.#openAfterInit &&
        !this.activeStationId &&
        !this.loadingStationId
      ) {
        webamp.close();
        this.isOpen = false;
      } else {
        this.isOpen = true;
      }

      this.#openAfterInit = false;
      this.#initialized = true;
      this.isReady = true;
    })().catch((error: unknown) => {
      this.#unsubscribeClose?.();
      this.#unsubscribeClose = null;
      this.#webamp?.dispose();
      this.#webamp = null;
      this.#initialized = false;
      this.isReady = false;
      this.#readyPromise = null;
      this.#openAfterInit = false;
      console.error('Failed to initialize Webamp:', error);
    });

    await this.#readyPromise;
  }

  async waitUntilReady(options: { openAfterInit?: boolean } = {}): Promise<void> {
    if (this.#initialized && this.#webamp) return;
    await this.#ensureInitialized(options);
  }

  async playStation(station: Station, options: { updateHash?: boolean } = {}): Promise<void> {
    const requestId = ++this.#playRequestId;
    this.loadingStationId = station.id;
    this.#clearErrorTimer();
    this.errorStationId = null;
    this.errorMessage = null;

    try {
      await this.waitUntilReady({ openAfterInit: true });
      if (requestId !== this.#playRequestId) return;

      const webamp = this.#webamp;
      if (!webamp) {
        throw new Error('Player is not ready yet.');
      }

      const { tracks, failedCount, failedNames } = await resolvePlaylistTracks(station.playlist);
      if (requestId !== this.#playRequestId) return;

      if (tracks.length === 0) {
        console.error(`Could not load any playable stream for "${station.text}".`);
        this.#markStationError(station.id, station.text);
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
      this.#markStationError(station.id, station.text);
    } finally {
      if (requestId === this.#playRequestId) {
        this.loadingStationId = null;
      }
    }
  }

  reopen(): void {
    if (!this.#webamp) {
      void this.#ensureInitialized({ openAfterInit: true }).then(() => {
        if (!this.#disposed && this.#webamp) {
          this.#webamp.reopen();
          this.isOpen = true;
        }
      });
      return;
    }
    this.#webamp.reopen();
    this.isOpen = true;
  }

  dismissError(): void {
    this.#clearErrorTimer();
    this.errorStationId = null;
    this.errorMessage = null;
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

  #markStationError(stationId: string, stationName: string): void {
    this.#clearErrorTimer();
    this.errorStationId = stationId;
    this.errorMessage = `Could not load "${stationName}".`;
    this.#errorTimeoutId = window.setTimeout(() => {
      if (this.errorStationId === stationId) {
        this.errorStationId = null;
        this.errorMessage = null;
      }
      this.#errorTimeoutId = null;
    }, 4000);
  }

  #clearErrorTimer(): void {
    if (this.#errorTimeoutId !== null) {
      window.clearTimeout(this.#errorTimeoutId);
      this.#errorTimeoutId = null;
    }
  }
}
