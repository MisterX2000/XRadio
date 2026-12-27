<script lang="ts">
  import { LoaderCircle, Radio, Star } from '@lucide/svelte';
  import type { Station } from '../types';

  interface Props {
    station: Station;
    isPlaying: boolean;
    isLoading: boolean;
    hasError: boolean;
    isFavorite: boolean;
    onPlay: (station: Station) => void;
    onToggleFavorite: (id: string) => void;
  }

  let { station, isPlaying, isLoading, hasError, isFavorite, onPlay, onToggleFavorite }: Props =
    $props();

  let imageFailed = $state(false);
</script>

<li
  class={[
    'card-lift group relative w-20 rounded-lg p-1 backdrop-blur-xl hover:bg-white/5 lg:w-28',
    isPlaying && 'ring-1 ring-sky-400/60',
    hasError && 'ring-1 ring-rose-400/75',
  ]}
>
  <button
    type="button"
    aria-pressed={isFavorite}
    aria-label={isFavorite ? `Remove ${station.text} from favorites` : `Favorite ${station.text}`}
    onclick={() => onToggleFavorite(station.id)}
    class={[
      'absolute top-1 left-1 z-10 flex size-7 items-center justify-center rounded-md transition-opacity duration-150',
      isFavorite
        ? 'text-amber-400 opacity-100'
        : 'text-slate-200/80 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:text-amber-300 focus-visible:opacity-100',
    ]}
  >
    <Star
      class={['size-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]', isFavorite && 'fill-current']}
      aria-hidden="true"
    />
  </button>

  {#if isLoading}
    <span
      class="pointer-events-none absolute top-2 right-2 z-10 flex size-4 items-center justify-center text-sky-400 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <LoaderCircle class="spin-slow size-3.5" />
    </span>
  {:else if isPlaying}
    <span
      class="pointer-events-none absolute top-2 right-2 z-10 flex size-3.5 items-center justify-center"
      aria-hidden="true"
    >
      <span class="playing-ping absolute inline-flex size-full rounded-full bg-sky-400"></span>
      <span class="relative inline-flex size-2.5 rounded-full bg-sky-500"></span>
    </span>
  {/if}

  <a
    href="#{encodeURIComponent(station.id)}"
    aria-current={isPlaying ? 'true' : undefined}
    onclick={(event) => {
      event.preventDefault();
      onPlay(station);
    }}
    class="block rounded-md"
  >
    <div
      class="m-1 flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-slate-900/40"
    >
      {#if station.img && !imageFailed}
        <img
          src={station.img}
          alt=""
          width="112"
          height="112"
          loading="lazy"
          decoding="async"
          onerror={() => {
            imageFailed = true;
          }}
          class="size-full object-cover object-center transition-opacity duration-150 group-hover:opacity-75"
        />
      {:else}
        <Radio class="size-7 text-sky-300/80" aria-hidden="true" />
      {/if}
    </div>

    <span
      class="mt-1 line-clamp-2 block text-center font-sans text-[11px] leading-tight font-medium break-words text-slate-50 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] sm:text-xs lg:text-[13px]"
    >
      {station.text}
    </span>
  </a>
</li>
