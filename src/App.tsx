import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import {
  ArrowUpDown,
  BadgePlus,
  BookOpen,
  BookmarkCheck,
  Clapperboard,
  Heart,
  LayoutDashboard,
  PencilLine,
  Search,
  Sparkles,
  Star,
  Trash2,
  Tv2,
  X,
} from 'lucide-react';
import { mediaSeedItems } from './data/seed';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import {
  categoryMeta,
  categories,
  statuses,
  statusMeta,
  type Category,
  type MediaItem,
  type SortOption,
  type Status,
} from './types';

const STORAGE_KEY = 'mywatchlist-items-v2-empty';

type FormState = {
  title: string;
  category: Category;
  genres: string;
  status: Status;
  whereToWatch: string;
  synopsis: string;
  note: string;
};

const EMPTY_FORM: FormState = {
  title: '',
  category: 'movies',
  genres: '',
  status: 'want',
  whereToWatch: '',
  synopsis: '',
  note: '',
};

const sortLabels: Record<SortOption, string> = {
  name: 'Nome (A–Z)',
  newest: 'Data de adição',
};

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/movies', label: 'Filmes', icon: Clapperboard },
  { to: '/tv', label: 'Séries', icon: Tv2 },
  { to: '/anime', label: 'Animes', icon: Sparkles },
  { to: '/manga', label: 'Mangás', icon: BookOpen },
  { to: '/favorites', label: 'Favoritos', icon: Heart },
] as const;

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

function AppShell() {
  const [items, setItems] = useLocalStorageState<MediaItem[]>(STORAGE_KEY, mediaSeedItems);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Migrates statuses from previous versions to the new flow: want/completed.
    setItems((current) =>
      current.map((entry) => {
        const rawStatus = (entry as { status?: string }).status;
        const normalizedStatus = rawStatus === 'completed' ? 'completed' : 'want';
        const normalizedWhereToWatch =
          typeof (entry as { whereToWatch?: unknown }).whereToWatch === 'string'
            ? ((entry as { whereToWatch?: string }).whereToWatch ?? '')
            : '';

        return entry.status === normalizedStatus && entry.whereToWatch === normalizedWhereToWatch
          ? entry
          : { ...entry, status: normalizedStatus, whereToWatch: normalizedWhereToWatch };
      }),
    );
  }, [setItems]);

  const openCreateModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: MediaItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const saveItem = (draft: FormState) => {
    const normalized: MediaItem = {
      id: editingItem?.id ?? crypto.randomUUID(),
      title: draft.title.trim(),
      category: draft.category,
      imageUrl: editingItem?.imageUrl ?? '',
      genres: draft.genres
        .split(',')
        .map((genre) => genre.trim())
        .filter(Boolean),
      status: draft.status,
      whereToWatch: draft.whereToWatch.trim(),
      synopsis: draft.synopsis.trim(),
      note: draft.note.trim(),
      favorite: editingItem?.favorite ?? false,
      createdAt: editingItem?.createdAt ?? new Date().toISOString(),
    };

    setItems((current) => {
      const exists = current.some((entry) => entry.id === normalized.id);
      if (exists) {
        return current.map((entry) => (entry.id === normalized.id ? normalized : entry));
      }
      return [normalized, ...current];
    });

    closeModal();
  };

  const removeItem = (id: string) => {
    const confirmed = window.confirm('Excluir este item da sua lista?');
    if (!confirmed) {
      return;
    }

    setItems((current) => current.filter((entry) => entry.id !== id));
  };

  const toggleFavorite = (id: string) => {
    setItems((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, favorite: !entry.favorite } : entry)),
    );
  };

  const featuredItem = useMemo(() => {
    return (
      [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] ??
      items[0] ??
      mediaSeedItems[0]
    );
  }, [items]);

  return (
    <div className="app-shell">
      <Header search={search} setSearch={setSearch} onAdd={openCreateModal} />

      <main className="page-shell">
        <Routes>
          <Route
            index
            element={
              <DashboardPage
                items={items}
                search={search}
                onAdd={openCreateModal}
                featuredItem={featuredItem}
                isBooting={isBooting}
              />
            }
          />
          <Route
            path="movies"
            element={
              <CollectionPage
                title="Filmes"
                subtitle="Sua lista de filmes que voce quer assistir e ainda nao assistiu."
                category="movies"
                items={items}
                search={search}
                isBooting={isBooting}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onDelete={removeItem}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="tv"
            element={
              <CollectionPage
                title="Séries"
                subtitle="Acompanhe temporadas, progresso e aquele suspense de maratona."
                category="tv"
                items={items}
                search={search}
                isBooting={isBooting}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onDelete={removeItem}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="anime"
            element={
              <CollectionPage
                title="Animes"
                subtitle="Da estreia ao episódio final, tudo organizado no mesmo lugar."
                category="anime"
                items={items}
                search={search}
                isBooting={isBooting}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onDelete={removeItem}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="manga"
            element={
              <CollectionPage
                title="Mangás"
                subtitle="Registre leituras, pausas e próximas leituras sem perder o ritmo."
                category="manga"
                items={items}
                search={search}
                isBooting={isBooting}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onDelete={removeItem}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="favorites"
            element={
              <CollectionPage
                title="Favoritos"
                subtitle="Os destaques da sua lista, independentemente da categoria."
                favoritesOnly
                items={items}
                search={search}
                isBooting={isBooting}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onDelete={removeItem}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <MediaModal
        open={isModalOpen}
        item={editingItem}
        onClose={closeModal}
        onSave={saveItem}
      />
    </div>
  );
}

function Header({
  search,
  setSearch,
  onAdd,
}: {
  search: string;
  setSearch: (value: string) => void;
  onAdd: () => void;
}) {
  return (
    <header className="header-shell">
      <NavLink to="/" className="brand">
        <span className="brand-mark">
          <Star size={18} fill="currentColor" />
        </span>
        <span>
          <strong>MyWatchlist</strong>
          <small>Filmes, séries, animes e mangás</small>
        </span>
      </NavLink>

      <nav className="nav-pills" aria-label="Categorias da watchlist">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-pill ${isActive ? 'is-active' : ''}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="header-actions">
        <label className="search-box" aria-label="Buscar título">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar título..."
            type="search"
          />
        </label>

        <button className="primary-button" type="button" onClick={onAdd}>
          <BadgePlus size={16} />
          Adicionar
        </button>
      </div>
    </header>
  );
}

function DashboardPage({
  items,
  search,
  onAdd,
  featuredItem,
  isBooting,
}: {
  items: MediaItem[];
  search: string;
  onAdd: () => void;
  featuredItem: MediaItem;
  isBooting: boolean;
}) {
  const query = search.trim().toLowerCase();
  const topItems = [...items]
    .filter((item) => (query ? item.title.toLowerCase().includes(query) : true))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const recentItems = [...items]
    .filter((item) => (query ? item.title.toLowerCase().includes(query) : true))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const heroItem = query
    ? [...items].find((item) => item.title.toLowerCase().includes(query)) ?? featuredItem
    : featuredItem;

  return (
    <div className="page-stack">
      <HeroBanner item={heroItem} onAdd={onAdd} />
      <StatsPanel items={items} />

      <section className="section-card">
        <SectionHeader
          eyebrow="Top 3"
          title="Adicionados por último"
          subtitle="Os 3 itens mais recentes da sua biblioteca pessoal."
        />
        <div className="top-rated-list">
          {topItems.length > 0 ? (
            topItems.map((item, index) => <CompactMediaRow key={item.id} item={item} rank={index + 1} />)
          ) : (
            <EmptyState
              title="Sem itens ainda"
              description="Adicione o primeiro item para começar sua watchlist."
            />
          )}
        </div>
      </section>

      <section className="section-card">
        <SectionHeader
          eyebrow="Recentes"
          title="Adicionados recentemente"
          subtitle="Últimos itens salvos na sua watchlist."
        />
        <MediaGrid items={recentItems} isBooting={isBooting} />
      </section>
    </div>
  );
}

function CollectionPage({
  title,
  subtitle,
  category,
  favoritesOnly = false,
  items,
  search,
  isBooting,
  onAdd,
  onEdit,
  onDelete,
  onToggleFavorite,
}: {
  title: string;
  subtitle: string;
  category?: Category;
  favoritesOnly?: boolean;
  items: MediaItem[];
  search?: string;
  isBooting: boolean;
  onAdd: () => void;
  onEdit: (item: MediaItem) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = category ? item.category === category : true;
      const matchesFavorite = favoritesOnly ? item.favorite : true;
      const matchesSearch = search ? item.title.toLowerCase().includes(search.toLowerCase()) : true;
      const matchesStatus = statusFilter === 'all' ? true : item.status === statusFilter;
      const matchesGenre = genreFilter === 'all' ? true : item.genres.includes(genreFilter);

      return matchesCategory && matchesFavorite && matchesSearch && matchesStatus && matchesGenre;
    });
  }, [category, favoritesOnly, genreFilter, items, search, statusFilter]);

  const allGenres = useMemo(() => {
    const source = items.filter((item) => {
      const matchesCategory = category ? item.category === category : true;
      const matchesFavorite = favoritesOnly ? item.favorite : true;
      return matchesCategory && matchesFavorite;
    });

    return Array.from(new Set(source.flatMap((item) => item.genres))).sort((a, b) => a.localeCompare(b));
  }, [category, favoritesOnly, items]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      if (sortBy === 'name') {
        return a.title.localeCompare(b.title, 'pt-BR');
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [filteredItems, sortBy]);

  const sectionLabel = category ? categoryMeta[category].label : 'Todos';

  return (
    <div className="page-stack">
      <section className="page-hero section-card">
        <div>
          <p className="eyebrow">{favoritesOnly ? 'Coleção salva' : sectionLabel}</p>
          <h1>{title}</h1>
          <p className="hero-copy">{subtitle}</p>
        </div>
        <div className="hero-actions">
          <div className="hero-metric">
            <strong>{sortedItems.length}</strong>
            <span>resultados</span>
          </div>
          <button className="primary-button" type="button" onClick={onAdd}>
            <BadgePlus size={16} />
            Novo item
          </button>
        </div>
      </section>

      <section className="section-card filters-bar">
        <div className="filters-row">
          <FilterGroup label="Status">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | Status)}>
              <option value="all">Todos</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusMeta[status].label}
                </option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup label="Ordenar por">
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortOption)}>
              {Object.entries(sortLabels).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup label="Gênero">
            <div className="chip-scroll">
              <button
                type="button"
                className={`chip ${genreFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setGenreFilter('all')}
              >
                Todos
              </button>
              {allGenres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  className={`chip ${genreFilter === genre ? 'is-active' : ''}`}
                  onClick={() => setGenreFilter(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </FilterGroup>
        </div>

        <div className="filters-summary">
          <span>
            <ArrowUpDown size={14} /> {sortedItems.length} resultados
          </span>
          <button
            type="button"
            className="ghost-button"
            onClick={() => {
              setStatusFilter('all');
              setGenreFilter('all');
              setSortBy('newest');
            }}
          >
            Limpar filtros
          </button>
        </div>
      </section>

      <MediaGrid
        items={sortedItems}
        isBooting={isBooting}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggleFavorite={onToggleFavorite}
        onAdd={onAdd}
      />
    </div>
  );
}

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="section-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <p className="section-subtitle">{subtitle}</p>
    </div>
  );
}

function StatsPanel({ items }: { items: MediaItem[] }) {
  const totalsByCategory = categories.map((category) => ({
    category,
    label: categoryMeta[category].label,
    total: items.filter((item) => item.category === category).length,
    completed: items.filter((item) => item.category === category && item.status === 'completed').length,
  }));

  const statusCounts = statuses.map((status) => ({
    status,
    count: items.filter((item) => item.status === status).length,
  }));

  const completedCount = statusCounts.find((entry) => entry.status === 'completed')?.count ?? 0;
  const queueCount = statusCounts.find((entry) => entry.status === 'want')?.count ?? 0;
  const favoriteCount = items.filter((item) => item.favorite).length;

  return (
    <section className="section-card stats-card">
      <SectionHeader
        eyebrow="Dashboard"
        title="Resumo geral"
        subtitle="Foco no que voce quer assistir/ler e no que ja foi assistido/lido."
      />

      <div className="stats-matrix">
        <StatTile label="Total de itens" value={items.length} icon={<BookmarkCheck size={18} />} />
        <StatTile label="Favoritos" value={favoriteCount} icon={<Heart size={18} />} />
        <StatTile label="Assistidos/Lidos" value={completedCount} icon={<Star size={18} />} />
        <StatTile label="Quero assistir/ler" value={queueCount} icon={<Clapperboard size={18} />} />
      </div>

      <div className="category-progress-list">
        {totalsByCategory.map(({ category, label, total, completed }) => {
          const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
          return (
            <div key={category} className="progress-row">
              <div className="progress-head">
                <span>
                  {categoryMeta[category].emoji} {label}
                </span>
                <strong>
                  {completed}/{total}
                </strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="status-strip">
        {statusCounts.map(({ status, count }) => (
          <div key={status} className={`status-chip ${statusMeta[status].tone}`}>
            <span>{statusMeta[status].label}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatTile({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <article className="stat-tile">
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </article>
  );
}

function HeroBanner({ item, onAdd }: { item: MediaItem; onAdd: () => void }) {
  return (
    <section className="hero-banner">
      <div className="hero-banner-content">
        <p className="eyebrow">Destaque da coleção</p>
        <h1>{item.title}</h1>
        <p className="hero-copy">{item.synopsis}</p>

        <div className="hero-meta-row">
          <span className={`badge ${statusMeta[item.status].tone}`}>{statusMeta[item.status].label}</span>
          <span className="badge badge-accent">{categoryMeta[item.category].label}</span>
        </div>

        <div className="hero-actions hero-inline-actions">
          <button className="primary-button" type="button" onClick={onAdd}>
            <BadgePlus size={16} />
            Adicionar novo
          </button>
          <p>{item.genres.join(' • ')}</p>
        </div>
      </div>
    </section>
  );
}

function MediaGrid({
  items,
  isBooting,
  onEdit,
  onDelete,
  onToggleFavorite,
  onAdd,
}: {
  items: MediaItem[];
  isBooting: boolean;
  onEdit?: (item: MediaItem) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onAdd?: () => void;
}) {
  if (isBooting) {
    return (
      <div className="media-grid">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Nada encontrado"
        description="Tente ajustar a busca, os filtros ou adicione um novo item à sua coleção."
        actionLabel={onAdd ? 'Adicionar item' : undefined}
        onAction={onAdd}
      />
    );
  }

  return (
    <div className="media-grid">
      {items.map((item, index) => (
        <MediaCard
          key={item.id}
          item={item}
          index={index}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

function MediaCard({
  item,
  index,
  onEdit,
  onDelete,
  onToggleFavorite,
}: {
  item: MediaItem;
  index: number;
  onEdit?: (item: MediaItem) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
}) {
  const canManage = Boolean(onEdit && onDelete);

  return (
    <article className="media-card simple-media-card" style={{ animationDelay: `${index * 45}ms` }}>
      <div className="simple-media-header">
        <div>
          <p className="card-category">{categoryMeta[item.category].label}</p>
          <h3>{item.title}</h3>
        </div>
        <button
          type="button"
          className={`favorite-button small ${item.favorite ? 'is-active' : ''}`}
          onClick={() => onToggleFavorite?.(item.id)}
          aria-label={item.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Heart size={16} fill={item.favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="simple-media-meta">
        <span className={`badge ${statusMeta[item.status].tone}`}>{statusMeta[item.status].label}</span>
      </div>

      <p className="simple-media-note">{item.note || truncate(item.synopsis, 110)}</p>
      {item.whereToWatch ? <p className="where-to-watch">Onde assistir/ler: {item.whereToWatch}</p> : null}

      <div className="genre-list">
        {item.genres.slice(0, 3).map((genre) => (
          <span key={genre} className="genre-pill">
            {genre}
          </span>
        ))}
      </div>

      {canManage ? (
        <div className="card-actions simple-actions">
          <button type="button" className="icon-button" onClick={() => onEdit?.(item)}>
            <PencilLine size={16} />
            Editar
          </button>
          <button type="button" className="icon-button danger" onClick={() => onDelete?.(item.id)}>
            <Trash2 size={16} />
            Excluir
          </button>
        </div>
      ) : null}
    </article>
  );
}

function CompactMediaRow({ item, rank }: { item: MediaItem; rank: number }) {
  return (
    <article className="compact-row">
      <span className="rank-badge">#{rank}</span>
      <div className="compact-row-content">
        <div>
          <p className="card-category">{categoryMeta[item.category].label}</p>
          <h3>{item.title}</h3>
        </div>
        <div className="compact-meta">
          <span className={`badge ${statusMeta[item.status].tone}`}>{statusMeta[item.status].label}</span>
        </div>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <article className="media-card skeleton-card" aria-hidden="true">
      <div className="simple-media-header">
        <div className="skeleton-line short" />
        <div className="skeleton-line tiny" />
      </div>
      <div className="simple-media-meta">
        <div className="skeleton-line badge-line" />
        <div className="skeleton-line badge-line" />
      </div>
      <div className="skeleton-line long" />
      <div className="skeleton-line medium" />
      <div className="card-actions simple-actions">
        <div className="skeleton-line action-line" />
        <div className="skeleton-line action-line" />
      </div>
    </article>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="filter-group">
      <span>{label}</span>
      {children}
    </label>
  );
}

function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Sparkles size={24} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel ? (
        <button type="button" className="primary-button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

function MediaModal({
  open,
  item,
  onClose,
  onSave,
}: {
  open: boolean;
  item: MediaItem | null;
  onClose: () => void;
  onSave: (draft: FormState) => void;
}) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm(
      item
        ? {
            title: item.title,
            category: item.category,
            genres: item.genres.join(', '),
            status: item.status,
            whereToWatch: item.whereToWatch,
            synopsis: item.synopsis,
            note: item.note,
          }
          : EMPTY_FORM,
    );
        }, [item, open]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">{item ? 'Editar item' : 'Novo item'}</p>
            <h2>{item ? 'Atualizar watchlist' : 'Adicionar à watchlist'}</h2>
          </div>
          <button type="button" className="icon-circle-button" onClick={onClose} aria-label="Fechar modal">
            <X size={18} />
          </button>
        </div>

        <form
          className="modal-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(form);
          }}
        >
          <div className="form-grid two-cols">
            <Field label="Título">
              <input value={form.title} onChange={(event) => updateField('title', event.target.value)} required />
            </Field>

            <Field label="Categoria">
              <select value={form.category} onChange={(event) => updateField('category', event.target.value as Category)}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {categoryMeta[category].label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Gêneros, separados por vírgula">
              <input
                value={form.genres}
                onChange={(event) => updateField('genres', event.target.value)}
                placeholder="Ação, Drama, Fantasia"
                required
              />
            </Field>

            <Field label="Status">
              <select value={form.status} onChange={(event) => updateField('status', event.target.value as Status)}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {statusMeta[status].label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Onde assistir/ler">
              <input
                value={form.whereToWatch}
                onChange={(event) => updateField('whereToWatch', event.target.value)}
                placeholder="Netflix, Crunchyroll, Prime Video, Manga Plus..."
              />
            </Field>

          </div>

          <Field label="Sinopse">
            <textarea
              rows={4}
              value={form.synopsis}
              onChange={(event) => updateField('synopsis', event.target.value)}
              placeholder="Descreva rapidamente a obra..."
              required
            />
          </Field>

          <Field label="Nota / comentário pessoal">
            <textarea
              rows={3}
              value={form.note}
              onChange={(event) => updateField('note', event.target.value)}
              placeholder="Seu comentário pessoal..."
            />
          </Field>

          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="primary-button">
              Salvar item
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength).trim()}...`;
}

export default App;
