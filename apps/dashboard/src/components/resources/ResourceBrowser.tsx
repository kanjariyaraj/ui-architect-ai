'use client';

import { useEffect, useState } from 'react';
import { getCategories, getResources, type ResourceItem } from '@/actions/resources';
import { Search, ExternalLink, Loader2 } from 'lucide-react';

interface ResourceBrowserProps {
  title: string;
  description: string;
  defaultCategory?: string;
}

export function ResourceBrowser({ title, description, defaultCategory = '' }: ResourceBrowserProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [categories, setCategories] = useState<string[]>([]);
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    getResources('', defaultCategory)
      .then((results) => {
        if (!cancelled) {
          setItems(results);
          setHasSearched(true);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load resources.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [defaultCategory]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const results = await getResources(query, category);
      setItems(results);
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:flex-row" role="search">
        <label htmlFor="resource-query" className="sr-only">
          Search resources
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="resource-query"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, description, or technology..."
            className="w-full rounded-lg border border-border bg-secondary/50 py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        <label htmlFor="resource-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="resource-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      <div aria-live="polite" className="text-sm text-muted-foreground">
        {loading && 'Loading resources...'}
        {!loading && error && <span className="text-red-400">{error}</span>}
        {!loading && !error && hasSearched && `${items.length} resource(s) found.`}
      </div>

      {!loading && !error && hasSearched && items.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="font-medium">No resources matched.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a broader query or a different category.
          </p>
        </div>
      )}

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={`${item.name}-${item.website}`}>
            <a
              href={item.website}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-blue-500/50"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-semibold group-hover:text-blue-400">{item.name}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>
              <span className="w-fit rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                {item.category}
              </span>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
