<script lang="ts">
  import { MonitorPlay, Search, Star, X } from '@lucide/svelte';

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
    'fixed bottom-2 left-2 z-30 flex items-center gap-1 transition-colors duration-150',
    isActive
      ? 'text-slate-200/85'
      : 'text-slate-400/45 focus-within:text-slate-100 hover:text-slate-100',
  ]}
>
  <div
    class={[
      'flex items-center rounded-full transition-colors duration-150',
      isSearchExpanded && 'border border-white/15 bg-slate-950/70 pr-1.5 backdrop-blur-xl',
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
      aria-label="Search stations"
      aria-expanded={isSearchExpanded}
      onclick={handleSearchButtonClick}
      class="flex size-7 shrink-0 items-center justify-center rounded-full hover:text-sky-300"
    >
      <Search class="size-4" aria-hidden="true" />
    </button>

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
      class={[
        'search-expand bg-transparent text-xs text-slate-50 placeholder:text-slate-400/75 focus:outline-none',
        isSearchExpanded
          ? 'w-32 px-1 py-1 opacity-100 sm:w-40'
          : 'pointer-events-none w-0 p-0 opacity-0',
      ]}
    />

    {#if searchQuery && isSearchExpanded}
      <button
        type="button"
        aria-label="Clear search"
        onclick={handleClear}
        class="flex size-5 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <X class="size-3" aria-hidden="true" />
      </button>
    {/if}
  </div>

  <button
    type="button"
    aria-pressed={favoritesOnly}
    aria-label={favoritesOnly ? 'Show all stations' : 'Show favorite stations only'}
    onclick={onToggleFavoritesOnly}
    class={[
      'flex size-7 items-center justify-center rounded-full transition-colors hover:text-amber-300',
      favoritesOnly && 'text-amber-400',
    ]}
  >
    <Star class={['size-4', favoritesOnly && 'fill-current']} aria-hidden="true" />
  </button>

  {#if !isPlayerOpen}
    <button
      type="button"
      aria-label="Show Webamp player"
      onclick={onShowPlayer}
      class="flex size-7 items-center justify-center rounded-full text-slate-300/80 transition-colors hover:text-sky-300"
    >
      <MonitorPlay class="size-4" aria-hidden="true" />
    </button>
  {/if}
</div>
