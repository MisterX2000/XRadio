<script lang="ts">
  import { LoaderCircle } from '@lucide/svelte';
  import FloatingControls from './lib/components/FloatingControls.svelte';
  import StationGrid from './lib/components/StationGrid.svelte';
  import { RadioPlayer } from './lib/player.svelte';
  import { StationsStore } from './lib/stations.svelte';
  import type { Station } from './lib/types';

  const stations = new StationsStore();
  const player = new RadioPlayer();

  let searchInputEl = $state<HTMLInputElement | null>(null);
  let pendingSearchFocus = false;

  $effect(() => {
    let active = true;

    void (async () => {
      await stations.load();
      if (!active) return;

      const hashId = decodeHashId();
      if (!hashId) return;

      const match = stations.findById(hashId);
      if (match) {
        await player.playStation(match, { updateHash: false });
      }
    })();

    return () => {
      active = false;
    };
  });

  function decodeHashId(): string {
    const raw = window.location.hash.slice(1);
    if (!raw) return '';
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }

  function handleWindowHashChange() {
    const hashId = decodeHashId();
    if (!hashId) return;
    const match = stations.findById(hashId);
    if (match && match.id !== player.activeStationId) {
      void player.playStation(match, { updateHash: false });
    }
  }

  function handleWindowKeyDown(event: KeyboardEvent) {
    const target = event.target;
    const isEditable =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT');

    if (isEditable) {
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) {
      pendingSearchFocus = false;
      return;
    }

    if (event.key === '/') {
      event.preventDefault();
      event.stopPropagation();
      pendingSearchFocus = true;
      return;
    }

    if (pendingSearchFocus) {
      pendingSearchFocus = false;
    }

    if (event.key === ' ') {
      const isInteractiveControl =
        target instanceof HTMLElement &&
        Boolean(target.closest('button, a, [role="button"], summary'));
      if (isInteractiveControl) return;
      event.preventDefault();
      player.togglePlayPause();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      player.adjustVolume(5);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      player.adjustVolume(-5);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      player.nextTrack();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      player.previousTrack();
    } else if (event.key.toLowerCase() === 'm') {
      event.preventDefault();
      player.toggleMute();
    }
  }

  function handleWindowKeyUp(event: KeyboardEvent) {
    if (pendingSearchFocus && event.key === '/') {
      pendingSearchFocus = false;
      searchInputEl?.focus();
    }
  }

  function handleWindowBlur() {
    pendingSearchFocus = false;
  }

  function handlePlayStation(station: Station) {
    void player.playStation(station);
  }
</script>

<svelte:window
  onhashchange={handleWindowHashChange}
  onkeydown={handleWindowKeyDown}
  onkeyup={handleWindowKeyUp}
  onblur={handleWindowBlur}
/>

<a href="#station-grid" class="visually-hidden skip-link">Skip to stations</a>

<main id="station-grid" tabindex="-1" class="min-h-dvh p-4 pb-12 outline-none">
  <h1 class="visually-hidden">XRadio</h1>

  {#if stations.isLoading}
    <div class="flex min-h-32 items-center justify-center text-slate-200/80">
      <LoaderCircle class="spin-slow size-5 text-sky-400" aria-hidden="true" />
      <span class="visually-hidden">Loading stations…</span>
    </div>
  {:else if stations.filteredStations.length === 0}
    <p class="mt-12 text-center font-sans text-sm text-slate-200/75">
      {#if stations.favoritesOnly && !stations.searchQuery}
        No favorite stations yet.
      {:else if stations.searchQuery}
        No stations match "{stations.searchQuery}".
      {:else if stations.loadError}
        {stations.loadError}
      {:else}
        No stations available.
      {/if}
    </p>
  {:else}
    <StationGrid
      stations={stations.filteredStations}
      activeStationId={player.activeStationId}
      loadingStationId={player.loadingStationId}
      errorStationId={player.errorStationId}
      isPaused={player.isPaused}
      isFavorite={(id) => stations.isFavorite(id)}
      onPlay={handlePlayStation}
      onToggleFavorite={(id) => stations.toggleFavorite(id)}
    />
  {/if}
</main>

<div
  id="winampContainer"
  class="pointer-events-none fixed inset-x-0 top-0 bottom-0 z-20 sm:top-24"
  {@attach player.mount}
></div>

<FloatingControls
  searchQuery={stations.searchQuery}
  favoritesOnly={stations.favoritesOnly}
  isPlayerOpen={player.isOpen}
  bind:searchInputEl
  onSearchChange={(value) => {
    stations.searchQuery = value;
  }}
  onToggleFavoritesOnly={() => {
    stations.favoritesOnly = !stations.favoritesOnly;
  }}
  onShowPlayer={() => player.reopen()}
/>

<footer
  class="fixed right-2 bottom-2 z-10 hidden text-right font-sans text-xs text-slate-400/35 transition-colors duration-100 focus-within:text-sky-400/80 hover:text-sky-400/80 sm:block"
>
  <a
    href="https://github.com/MisterX2000"
    target="_blank"
    rel="noopener noreferrer"
    class="no-underline hover:underline"
  >
    Developed by Mister X
  </a>
  using
  <a
    href="https://github.com/captbaritone/webamp"
    target="_blank"
    rel="noopener noreferrer"
    class="no-underline hover:underline"
  >
    Webamp
  </a>
  &amp;
  <a
    href="https://pexels.com/photo/1389429"
    target="_blank"
    rel="noopener noreferrer"
    class="no-underline hover:underline"
  >
    Background
  </a>
  ·
  <a
    href="https://github.com/MisterX2000/XRadio/releases/tag/v{__APP_VERSION__}"
    target="_blank"
    rel="noopener noreferrer"
    class="no-underline hover:underline"
  >
    v{__APP_VERSION__}
  </a>
</footer>
