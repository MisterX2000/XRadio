<script lang="ts">
  import type { Attachment } from 'svelte/attachments';
  import { MonitorPlay, Search, Star, X } from '@lucide/svelte';
  import { cubicOut } from 'svelte/easing';
  import { scale } from 'svelte/transition';
  import { reducedMotion } from '../motion.svelte';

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

  let isHovered = $state(false);
  let isFocused = $state(false);
  let isPinnedOpen = $state(false);

  let isSearchExpanded = $derived(isHovered || isFocused || isPinnedOpen || searchQuery.length > 0);
  let isActive = $derived(isSearchExpanded || favoritesOnly || !isPlayerOpen);

  const trackHover: Attachment<HTMLElement> = (element) => {
    const onEnter = () => {
      isHovered = true;
    };
    const onLeave = () => {
      isHovered = false;
    };
    element.addEventListener('pointerenter', onEnter);
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointerenter', onEnter);
      element.removeEventListener('pointerleave', onLeave);
    };
  };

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
    'controls-safe controls-bar fixed z-30 flex min-h-8 items-center gap-1 transition-colors duration-150',
    isActive
      ? 'text-slate-100 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]'
      : 'text-slate-200/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] focus-within:text-white hover:text-white',
  ]}
>
  <search
    aria-label="Filter stations"
    data-expanded={isSearchExpanded ? 'true' : undefined}
    {@attach trackHover}
    class={[
      'search-pill flex min-h-8 items-center rounded-full border transition-colors duration-150',
      isSearchExpanded
        ? 'border-white/15 bg-slate-950/75 backdrop-blur-xl'
        : 'border-transparent bg-transparent',
    ]}
  >
    <button
      type="button"
      title="Search stations (/)"
      aria-label="Search stations"
      aria-expanded={isSearchExpanded}
      onclick={handleSearchButtonClick}
      class="touch-target flex size-[30px] shrink-0 items-center justify-center rounded-full transition-transform hover:text-sky-300 motion-safe:active:scale-90"
    >
      <Search class="size-4" aria-hidden="true" />
    </button>

    <div
      class={[
        'search-expand relative flex min-h-[30px] items-center overflow-hidden',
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
        class="search-input h-full w-full bg-transparent pr-8 pl-1 text-xs text-slate-50 placeholder:text-slate-300/75 focus:outline-none"
      />

      {#if searchQuery && isSearchExpanded}
        <button
          type="button"
          title="Clear search (Esc)"
          aria-label="Clear search"
          onclick={handleClear}
          class="touch-target absolute right-1 flex size-6 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white motion-safe:active:scale-90"
        >
          <X class="size-3.5" aria-hidden="true" />
        </button>
      {/if}
    </div>
  </search>

  <button
    type="button"
    title={favoritesOnly ? 'Show all stations' : 'Show favorite stations only'}
    aria-pressed={favoritesOnly}
    aria-label="Favorites only"
    onclick={onToggleFavoritesOnly}
    class={[
      'touch-target flex size-8 items-center justify-center rounded-full transition-colors hover:text-amber-300 motion-safe:active:scale-90',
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
      class="touch-target flex size-8 items-center justify-center rounded-full text-slate-200/85 transition-colors hover:text-sky-300 motion-safe:active:scale-90"
    >
      <MonitorPlay class="size-4" aria-hidden="true" />
    </button>
  {/if}
</div>
