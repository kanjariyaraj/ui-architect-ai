'use server';

import fs from 'node:fs';
import path from 'node:path';

export interface ResourceItem {
  name: string;
  website: string;
  description: string;
  category: string;
}

let cache: ResourceItem[] | null = null;

function loadResources(): ResourceItem[] {
  if (cache) return cache;
  const dbPath = path.resolve(process.cwd(), '../../data/knowledge-base.json');
  if (!fs.existsSync(dbPath)) return [];
  const parsed = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  if (!Array.isArray(parsed)) return [];
  cache = parsed.filter(
    (item): item is ResourceItem =>
      item &&
      typeof item.name === 'string' &&
      typeof item.website === 'string' &&
      typeof item.description === 'string' &&
      typeof item.category === 'string'
  );
  return cache;
}

export async function getCategories(): Promise<string[]> {
  const categories = new Set(loadResources().map((r) => r.category));
  return [...categories].sort();
}

export async function getResources(
  query = '',
  category = '',
  limit = 60
): Promise<ResourceItem[]> {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();
  const safeLimit = Math.max(1, Math.min(Number(limit) || 60, 200));

  return loadResources()
    .filter((res) => {
      if (normalizedCategory && !res.category.toLowerCase().includes(normalizedCategory)) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${res.name} ${res.description} ${res.category}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    })
    .slice(0, safeLimit);
}
