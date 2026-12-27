<script lang="ts">
  import { Radio, SearchX, Star, TriangleAlert, X } from '@lucide/svelte';
  import { cubicOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';
  import FloatingControls from './lib/components/FloatingControls.svelte';
  import StationGrid from './lib/components/StationGrid.svelte';
  import { reducedMotion } from './lib/motion.svelte';
  import { RadioPlayer } from './lib/player.svelte';
  import { StationsStore } from './lib/stations.svelte';
  import type { Station } from './lib/types';

  const stations = new StationsStore();
  const player = new RadioPlayer();

  let searchInputEl = $state<HTMLInputElement | null>(null);
  let statusAnnouncement = $state('');
  let pendingSearchFocus = false;
  let searchAnnounceTimer: number | null = null;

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
      if (searchAnnounceTimer !== null) {
        window.clearTimeout(searchAnnounceTimer);
        searchAnnounceTimer = null;
      }
    };
  });

  function handleSearchChange(value: string) {
    stations.searchQuery = value;
    if (searchAnnounceTimer !== null) {
      window.clearTimeout(searchAnnounceTimer);
      searchAnnounceTimer = null;
    }

    const query = value.trim();
    searchAnnounceTimer = window.setTimeout(() => {
      const count = stations.filteredStations.length;
      if (!query) {
        statusAnnouncement = `Showing ${count} ${count === 1 ? 'station' : 'stations'}.`;
      } else if (count === 0) {
        statusAnnouncement = `No stations match "${query}".`;
      } else {
        statusAnnouncement = `${count} ${count === 1 ? 'station' : 'stations'} matching "${query}".`;
      }
      searchAnnounceTimer = null;
    }, 350);
  }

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

  function handleToggleFavorite(id: string) {
    const station = stations.findById(id);
    const wasFavorite = stations.isFavorite(id);
    stations.toggleFavorite(id);
    if (station) {
      statusAnnouncement = wasFavorite
        ? `${station.text} removed from favorites.`
        : `${station.text} added to favorites.`;
    }
  }

  function handleToggleFavoritesOnly() {
    const next = !stations.favoritesOnly;
    stations.favoritesOnly = next;
    const count = stations.filteredStations.length;
    statusAnnouncement = next
      ? `Showing ${count} favorite ${count === 1 ? 'station' : 'stations'}.`
      : `Showing all ${count} ${count === 1 ? 'station' : 'stations'}.`;
  }

  function handleResetFilters() {
    if (searchAnnounceTimer !== null) {
      window.clearTimeout(searchAnnounceTimer);
      searchAnnounceTimer = null;
    }
    stations.searchQuery = '';
    stations.favoritesOnly = false;
    statusAnnouncement = `Showing all ${stations.remoteStations.length} stations.`;
  }
</script>

<svelte:window
  onhashchange={handleWindowHashChange}
  onkeydown={handleWindowKeyDown}
  onkeyup={handleWindowKeyUp}
  onblur={handleWindowBlur}
/>

<a href="#station-grid" class="visually-hidden skip-link">Skip to stations</a>

<p role="status" aria-live="polite" aria-atomic="true" class="visually-hidden">
  {statusAnnouncement}
</p>

{#if player.errorMessage}
  <div
    role="alert"
    transition:fly={{ duration: reducedMotion.current ? 0 : 180, y: -8, easing: cubicOut }}
    class="toast-safe frosted-pill fixed left-1/2 z-40 inline-flex max-w-[min(92vw,28rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-rose-400/35 bg-slate-950/85 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg backdrop-blur-xl"
  >
    <TriangleAlert class="size-4 shrink-0 text-rose-400" aria-hidden="true" />
    <span class="truncate">{player.errorMessage}</span>
    <button
      type="button"
      title="Dismiss error"
      aria-label="Dismiss error"
      onclick={() => player.dismissError()}
      class="touch-target -mr-1.5 flex size-6 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white motion-safe:active:scale-90"
    >
      <X class="size-3.5" aria-hidden="true" />
    </button>
  </div>
{/if}

<main id="station-grid" tabindex="-1" class="main-safe min-h-dvh outline-none">
  <h1 class="visually-hidden">XRadio</h1>

  {#if stations.isLoading}
    <div class="flex min-h-32 items-center justify-center">
      <progress class="loading-spinner" aria-label="Loading stations"></progress>
    </div>
  {:else if stations.filteredStations.length === 0}
    <div class="mt-6 flex justify-center">
      <div
        class="frosted-pill inline-flex max-w-[min(92vw,28rem)] items-center gap-2.5 rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg backdrop-blur-xl"
      >
        {#if stations.favoritesOnly && !stations.searchQuery}
          <Star class="size-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>No favorite stations yet.</span>
        {:else if stations.searchQuery}
          <SearchX class="size-4 shrink-0 text-sky-400" aria-hidden="true" />
          <span class="truncate">No stations match "{stations.searchQuery}".</span>
        {:else}
          <Radio class="size-4 shrink-0 text-slate-300" aria-hidden="true" />
          <span>{stations.loadError ?? 'No stations available.'}</span>
        {/if}

        {#if stations.favoritesOnly || stations.searchQuery}
          <button
            type="button"
            onclick={handleResetFilters}
            class="touch-target min-h-6 shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-300 transition-colors hover:bg-white/15 hover:text-sky-200 motion-safe:active:scale-95"
          >
            Reset
          </button>
        {/if}
      </div>
    </div>
  {:else}
    <StationGrid
      stations={stations.filteredStations}
      activeStationId={player.activeStationId}
      loadingStationId={player.loadingStationId}
      errorStationId={player.errorStationId}
      isPaused={player.isPaused}
      isFavorite={(id) => stations.isFavorite(id)}
      onPlay={handlePlayStation}
      onToggleFavorite={handleToggleFavorite}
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
  onSearchChange={handleSearchChange}
  onToggleFavoritesOnly={handleToggleFavoritesOnly}
  onShowPlayer={() => player.reopen()}
/>

<footer
  class="footer-safe fixed z-10 hidden text-right font-sans text-xs text-slate-200/80 transition-colors duration-100 [text-shadow:0_1px_3px_rgba(0,0,0,0.95)] focus-within:text-sky-300 hover:text-sky-300 sm:block"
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
