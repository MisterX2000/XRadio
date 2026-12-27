<script lang="ts">
  import StationCard from './StationCard.svelte';
  import type { Station } from '../types';

  interface Props {
    stations: Station[];
    activeStationId: string | null;
    loadingStationId: string | null;
    errorStationId: string | null;
    isFavorite: (id: string) => boolean;
    onPlay: (station: Station) => void;
    onToggleFavorite: (id: string) => void;
  }

  let {
    stations,
    activeStationId,
    loadingStationId,
    errorStationId,
    isFavorite,
    onPlay,
    onToggleFavorite,
  }: Props = $props();
</script>

<ul
  role="list"
  class="grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] justify-items-center gap-4 lg:grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]"
>
  {#each stations as station (station.id)}
    <StationCard
      {station}
      isPlaying={activeStationId === station.id}
      isLoading={loadingStationId === station.id}
      hasError={errorStationId === station.id}
      isFavorite={isFavorite(station.id)}
      {onPlay}
      {onToggleFavorite}
    />
  {/each}
</ul>
