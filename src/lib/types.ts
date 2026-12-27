export interface PlaylistEntry {
  name: string;
  url: string;
}

export interface Station {
  id: string;
  img?: string;
  text: string;
  playlist: PlaylistEntry[];
}
