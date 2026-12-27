<script lang="ts">
  import { MonitorPlay, Search, Star, X } from '@lucide/svelte';
  import { cubicOut } from 'svelte/easing';
  import { MediaQuery } from 'svelte/reactivity';
  import { scale } from 'svelte/transition';

  interface Props {
    searchQuery: string;
    favoritesOnly: boolean;
    isPlayerOpen: boolean;
    searchInputEl?: HTMLInputElement | null;
    onSearchChange: (value: string) => void;
    onToggleFavoritesOnly: () => void;
    onShowPlayer: () => void;
  }

  let {
    searchQuery,
    favoritesOnly,
    isPlayerOpen,
    searchInputEl = $bindable(null),
    onSearchChange,
    onToggleFavoritesOnly,
    onShowPlayer,
  }: Props = $props();

  const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');

  let isHovered = $state(false);
  let isFocused = $state(false);
  let isPinnedOpen = $state(false);

  let isSearchExpanded = $derived(isHovered || isFocused || isPinnedOpen || searchQuery.length > 0);
  let isActive = $derived(isSearchExpanded || favoritesOnly || !isPlayerOpen);

  function handleSearchButtonClick() {
    isPinnedOpen = true;
    queueMicrotask(() => {
      searchInputEl?.focus();
    });
  }

  function handleSearchKeyDown(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      if (searchQuery) {
        onSearchChange('');
      }
      isPinnedOpen = false;
      isHovered = false;
      isFocused = false;
      (event.currentTarget as HTMLInputElement).blur();
    }
  }

  function handleSearchBlur() {
    isFocused = false;
    if (!searchQuery) {
      isPinnedOpen = false;
    }
  }

  function handleClear() {
    onSearchChange('');
    searchInputEl?.focus();
  }
</script>

<div
  class={[
    'fixed bottom-2 left-2 z-30 flex h-8 items-center gap-1 transition-colors duration-150',
    isActive
      ? 'text-slate-200/85'
      : 'text-slate-400/45 focus-within:text-slate-100 hover:text-slate-100',
  ]}
>
  <div
    class={[
      'flex h-8 items-center rounded-full border transition-colors duration-150',
      isSearchExpanded
        ? 'border-white/15 bg-slate-950/70 backdrop-blur-xl'
        : 'border-transparent bg-transparent',
    ]}
    role="search"
    aria-label="Filter stations"
    onpointerenter={() => {
      isHovered = true;
    }}
    onpointerleave={() => {
      isHovered = false;
    }}
  >
    <button
      type="button"
      title="Search stations (/)"
      aria-label="Search stations"
      aria-expanded={isSearchExpanded}
      onclick={handleSearchButtonClick}
      class="flex size-[30px] shrink-0 items-center justify-center rounded-full transition-transform hover:text-sky-300 motion-safe:active:scale-90"
    >
      <Search class="size-4" aria-hidden="true" />
    </button>

    <div
      class={[
        'search-expand relative flex h-full items-center overflow-hidden',
        isSearchExpanded ? 'w-36 opacity-100 sm:w-44' : 'pointer-events-none w-0 opacity-0',
      ]}
    >
      <label for="station-search" class="visually-hidden">Filter stations</label>
      <input
        bind:this={searchInputEl}
        id="station-search"
        type="search"
        value={searchQuery}
        placeholder="Search… (/)"
        autocomplete="off"
        tabindex={isSearchExpanded ? 0 : -1}
        onfocus={() => {
          isFocused = true;
        }}
        onblur={handleSearchBlur}
        onkeydown={handleSearchKeyDown}
        oninput={(event) => onSearchChange(event.currentTarget.value)}
        class="h-full w-full bg-transparent pr-7 pl-1 text-xs text-slate-50 placeholder:text-slate-400/75 focus:outline-none"
      />

      {#if searchQuery && isSearchExpanded}
        <button
          type="button"
          title="Clear search (Esc)"
          aria-label="Clear search"
          onclick={handleClear}
          class="absolute right-1 flex size-5 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white motion-safe:active:scale-90"
        >
          <X class="size-3" aria-hidden="true" />
        </button>
      {/if}
    </div>
  </div>

  <button
    type="button"
    title={favoritesOnly ? 'Show all stations' : 'Show favorite stations only'}
    aria-pressed={favoritesOnly}
    aria-label={favoritesOnly ? 'Show all stations' : 'Show favorite stations only'}
    onclick={onToggleFavoritesOnly}
    class={[
      'flex size-8 items-center justify-center rounded-full transition-colors hover:text-amber-300 motion-safe:active:scale-90',
      favoritesOnly && 'text-amber-400',
    ]}
  >
    <Star class={['size-4', favoritesOnly && 'fill-current']} aria-hidden="true" />
  </button>

  {#if !isPlayerOpen}
    <button
      type="button"
      title="Show Webamp player"
      aria-label="Show Webamp player"
      transition:scale={{ duration: reducedMotion.current ? 0 : 160, start: 0.7, easing: cubicOut }}
      onclick={onShowPlayer}
      class="flex size-8 items-center justify-center rounded-full text-slate-300/80 transition-colors hover:text-sky-300 motion-safe:active:scale-90"
    >
      <MonitorPlay class="size-4" aria-hidden="true" />
    </button>
  {/if}
</div>
