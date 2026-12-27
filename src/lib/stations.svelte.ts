import { SvelteSet } from 'svelte/reactivity';
import { loadFavorites, saveFavorites } from './storage';
import type { Station } from './types';

function isValidStation(value: unknown): value is Station {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.text === 'string' &&
    Array.isArray(record.playlist)
  );
}

export class StationsStore {
  remoteStations = $state.raw<Station[]>([]);
  favorites = $state<string[]>(loadFavorites());
  searchQuery = $state('');
  favoritesOnly = $state(false);
  isLoading = $state(true);
  loadError = $state<string | null>(null);

  favoriteSet = $derived(new SvelteSet(this.favorites));

  filteredStations = $derived.by(() => {
    const query = this.searchQuery.trim().toLowerCase();
    const favs = this.favoriteSet;

    const matching = this.remoteStations.filter((station) => {
      if (this.favoritesOnly && !favs.has(station.id)) {
        return false;
      }
      if (!query) return true;
      if (station.text.toLowerCase().includes(query)) return true;
      if (station.id.toLowerCase().includes(query)) return true;
      return station.playlist.some((entry) => entry.name.toLowerCase().includes(query));
    });

    // Pin favorites to the top while preserving original relative order in each group
    const pinned: Station[] = [];
    const regular: Station[] = [];
    for (const station of matching) {
      if (favs.has(station.id)) {
        pinned.push(station);
      } else {
        regular.push(station);
      }
    }
    return [...pinned, ...regular];
  });

  async load(): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const response = await fetch('./static/radio.json');
      if (!response.ok) {
        throw new Error(`Failed to load stations (${response.status})`);
      }
      const data: unknown = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid station list format');
      }
      this.remoteStations = data.filter(isValidStation);
    } catch (error) {
      this.loadError = error instanceof Error ? error.message : 'Unable to load radio stations.';
      console.error('Failed to load radio.json:', error);
    } finally {
      this.isLoading = false;
    }
  }

  isFavorite(id: string): boolean {
    return this.favoriteSet.has(id);
  }

  toggleFavorite(id: string): void {
    if (this.favoriteSet.has(id)) {
      this.favorites = this.favorites.filter((favId) => favId !== id);
    } else {
      this.favorites = [...this.favorites, id];
    }
    saveFavorites(this.favorites);
  }

  findById(id: string): Station | undefined {
    return this.remoteStations.find((station) => station.id === id);
  }
}
