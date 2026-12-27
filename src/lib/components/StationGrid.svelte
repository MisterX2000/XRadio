<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { reducedMotion } from '../motion.svelte';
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
</script>

<ul
  role="list"
  class="grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] justify-items-center gap-4 lg:grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]"
>
  {#each stations as station, index (station.id)}
    <li
      animate:flip={{ duration: reducedMotion.current ? 0 : 220, easing: cubicOut }}
      class="w-[5.25rem] lg:w-[7.5rem]"
    >
      <StationCard
        {station}
        eager={index < 12}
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
