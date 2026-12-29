<script lang="ts">
  import { LoaderCircle, Radio, Star, TriangleAlert } from '@lucide/svelte';
  import { cubicOut } from 'svelte/easing';
  import { scale } from 'svelte/transition';
  import { reducedMotion } from '../motion.svelte';
  import type { Station } from '../types';

  interface Props {
    station: Station;
    eager?: boolean;
    isPlaying: boolean;
    isLoading: boolean;
    hasError: boolean;
    isPaused: boolean;
    isFavorite: boolean;
    onPlay: (station: Station) => void;
    onToggleFavorite: (id: string) => void;
  }

  let {
    station,
    eager = false,
    isPlaying,
    isLoading,
    hasError,
    isPaused,
    isFavorite,
    onPlay,
    onToggleFavorite,
  }: Props = $props();

  let imageFailed = $state(false);
  let justFavorited = $state(false);

  function handleFavoriteClick() {
    if (!isFavorite && !reducedMotion.current) {
      justFavorited = true;
    }
    onToggleFavorite(station.id);
  }
</script>

<div
  data-playing={isPlaying ? 'true' : undefined}
  data-error={hasError ? 'true' : undefined}
  class={[
    'station-card group relative w-full rounded-lg bg-white/[0.03] p-1 backdrop-blur-xl transition-[background-color,box-shadow,translate,scale] duration-150 ease-out hover:bg-white/15 hover:shadow-lg hover:shadow-black/30 active:bg-white/20 active:shadow-sm active:duration-75 motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.94]',
    isPlaying
      ? 'ring-1 ring-sky-400/65 hover:ring-sky-400/90'
      : hasError
        ? 'ring-1 ring-rose-400/75 hover:ring-rose-400/95'
        : 'ring-1 ring-transparent hover:ring-white/25',
  ]}
>
  <button
    type="button"
    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    aria-pressed={isFavorite}
    aria-label={`Favorite ${station.text}`}
    onclick={handleFavoriteClick}
    class={[
      'card-fav-btn touch-target absolute top-1 left-1 z-10 flex size-7 items-center justify-center rounded-md transition-opacity duration-150 motion-safe:active:scale-90',
      isFavorite
        ? 'text-amber-400 opacity-100'
        : 'text-slate-200/80 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:text-amber-300 focus-visible:opacity-100',
    ]}
  >
    <span
      class={['inline-flex', justFavorited && 'star-pop']}
      onanimationend={() => {
        justFavorited = false;
      }}
    >
      <Star
        class={['size-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]', isFavorite && 'fill-current']}
        aria-hidden="true"
      />
    </span>
  </button>

  {#if hasError}
    <span
      transition:scale={{
        duration: reducedMotion.current ? 0 : 180,
        start: 0.35,
        easing: cubicOut,
      }}
      class="pointer-events-none absolute top-2 right-2 z-10 flex size-4 items-center justify-center text-rose-400 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <TriangleAlert class="size-3.5" />
    </span>
  {:else if isLoading}
    <span
      transition:scale={{
        duration: reducedMotion.current ? 0 : 180,
        start: 0.35,
        easing: cubicOut,
      }}
      class="pointer-events-none absolute top-2 right-2 z-10 flex size-4 items-center justify-center text-sky-400 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <LoaderCircle class="spin-slow size-3.5" />
    </span>
  {:else if isPlaying}
    <span
      transition:scale={{
        duration: reducedMotion.current ? 0 : 180,
        start: 0.35,
        easing: cubicOut,
      }}
      class="pointer-events-none absolute top-2 right-2 z-10 flex size-3.5 items-center justify-center"
      aria-hidden="true"
    >
      {#if !isPaused}
        <span class="playing-ping absolute inline-flex size-full rounded-full bg-sky-400"></span>
      {/if}
      <span
        class={[
          'playing-dot relative inline-flex size-2.5 rounded-full transition-colors duration-150',
          isPaused ? 'bg-sky-400/55' : 'bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.65)]',
        ]}
      ></span>
    </span>
  {/if}

  <a
    href="#{encodeURIComponent(station.id)}"
    aria-current={isPlaying ? 'true' : undefined}
    aria-busy={isLoading ? 'true' : undefined}
    onclick={(event) => {
      event.preventDefault();
      onPlay(station);
    }}
    class="block rounded-md"
  >
    <div
      class="isolate m-1 flex aspect-square items-center justify-center overflow-hidden rounded-lg"
    >
      {#if station.img && !imageFailed}
        <img
          src={station.img}
          alt=""
          width="112"
          height="112"
          loading={eager ? undefined : 'lazy'}
          decoding="async"
          onerror={() => {
            imageFailed = true;
          }}
          class="size-full object-cover object-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:scale-[1.07]"
        />
      {:else}
        <Radio class="size-7 text-sky-300/80" aria-hidden="true" />
      {/if}
    </div>

    <span
      class="mt-1 line-clamp-2 block text-center font-sans text-[0.75rem] leading-tight font-medium [text-wrap:balance] break-words text-slate-50 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]"
    >
      {station.text}
    </span>
  </a>
</div>
