export const categories = ['movies', 'tv', 'anime', 'manga'] as const;
export type Category = (typeof categories)[number];

export const statuses = ['want', 'completed'] as const;
export type Status = (typeof statuses)[number];

export type SortOption = 'name' | 'newest';

export interface MediaItem {
  id: string;
  title: string;
  category: Category;
  imageUrl: string;
  genres: string[];
  status: Status;
  whereToWatch: string;
  synopsis: string;
  note: string;
  favorite: boolean;
  createdAt: string;
}

export const categoryMeta: Record<Category, { label: string; route: string; emoji: string }> = {
  movies: { label: 'Filmes', route: '/movies', emoji: '🎬' },
  tv: { label: 'Séries', route: '/tv', emoji: '📺' },
  anime: { label: 'Animes', route: '/anime', emoji: '🎌' },
  manga: { label: 'Mangás', route: '/manga', emoji: '📖' },
};

export const statusMeta: Record<Status, { label: string; short: string; tone: string }> = {
  want: { label: 'Quero Assistir / Ler', short: 'Quero', tone: 'status-want' },
  completed: { label: 'Assistido / Lido', short: 'Assistido', tone: 'status-completed' },
};
