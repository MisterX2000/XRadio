<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { MediaQuery } from 'svelte/reactivity';
  import StationCard from './StationCard.svelte';
  import type { Station } from '../types';

  interface Props {
    stations: Station[];
    activeStationId: string | null;
    loadingStationId: string | null;
    errorStationId: string | null;
    isPaused: boolean;
    isFavorite: (id: string) => boolean;
    onPlay: (station: Station) => void;
    onToggleFavorite: (id: string) => void;
  }

  let {
    stations,
    activeStationId,
    loadingStationId,
    errorStationId,
    isPaused,
    isFavorite,
    onPlay,
    onToggleFavorite,
  }: Props = $props();

  const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');
</script>

<ul
  role="list"
  class="grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] justify-items-center gap-4 lg:grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]"
>
  {#each stations as station (station.id)}
    <li
      animate:flip={{ duration: reducedMotion.current ? 0 : 220, easing: cubicOut }}
      class="w-20 lg:w-28"
    >
      <StationCard
        {station}
        isPlaying={activeStationId === station.id}
        isLoading={loadingStationId === station.id}
        hasError={errorStationId === station.id}
        {isPaused}
        isFavorite={isFavorite(station.id)}
        {onPlay}
        {onToggleFavorite}
      />
    </li>
  {/each}
</ul>
