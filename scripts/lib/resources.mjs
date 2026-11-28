import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../..');

export const DATA_FILES = [
  'data/knowledge-base.json',
  'data/internal_resources.json',
];

export function loadResources(relativeFile) {
  const file = path.resolve(ROOT, relativeFile);
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`${relativeFile} must contain a JSON array.`);
  }
  return parsed;
}

export function loadTaxonomy() {
  const file = path.join(ROOT, 'data/taxonomy.json');
  if (!fs.existsSync(file)) return { canonicalCategories: [] };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/**
 * Normalizes a URL for duplicate detection without changing path case.
 * Lowercases the host, removes the fragment and a trailing slash.
 */
export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    url.hash = '';
    let out = url.toString();
    if (out.endsWith('/') && url.pathname !== '/') out = out.slice(0, -1);
    return out;
  } catch {
    return null;
  }
}

export function normalizeName(value) {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, ' ') : '';
}

export function canonicalCategory(rawCategory, taxonomy = loadTaxonomy()) {
  if (typeof rawCategory !== 'string') return null;
  for (const cat of taxonomy.canonicalCategories || []) {
    if (cat.name === rawCategory) return cat.name;
    if ((cat.aliases || []).includes(rawCategory)) return cat.name;
    if ((cat.patterns || []).some((p) => new RegExp(p, 'i').test(rawCategory))) return cat.name;
  }
  return null;
}

export function validateResource(resource, taxonomy = loadTaxonomy()) {
  const errors = [];
  const warnings = [];

  if (!resource || typeof resource !== 'object') {
    return { errors: ['resource is not an object'], warnings };
  }
  if (typeof resource.name !== 'string' || resource.name.trim() === '') {
    errors.push('missing name');
  } else if (resource.name.trim().length < 2) {
    warnings.push('suspiciously short name');
  }

  if (typeof resource.website !== 'string' || resource.website.trim() === '') {
    errors.push('missing website');
  } else if (!normalizeUrl(resource.website)) {
    errors.push(`invalid website URL: ${resource.website}`);
  }

  if (typeof resource.description !== 'string' || resource.description.trim() === '') {
    errors.push('missing description');
  } else if (resource.description.trim().length < 20) {
    warnings.push('short description (<20 chars)');
  }

  if (typeof resource.category !== 'string' || resource.category.trim() === '') {
    errors.push('missing category');
  } else if (!canonicalCategory(resource.category, taxonomy)) {
    warnings.push(`category not mapped in taxonomy: ${resource.category}`);
  }

  return { errors, warnings };
}

export function findDuplicates(resources) {
  const byUrl = new Map();
  const byName = new Map();

  resources.forEach((res, index) => {
    const url = normalizeUrl(res.website);
    const name = normalizeName(res.name);
    if (url) {
      if (!byUrl.has(url)) byUrl.set(url, []);
      byUrl.get(url).push(index);
    }
    if (name) {
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(index);
    }
  });

  const duplicateUrls = [...byUrl.entries()].filter(([, indexes]) => indexes.length > 1);
  const duplicateNames = [...byName.entries()].filter(([, indexes]) => indexes.length > 1);
  return { duplicateUrls, duplicateNames };
}

export function inventory(resources, taxonomy = loadTaxonomy()) {
  const byCanonical = {};
  const byRaw = {};
  let invalidUrls = 0;
  let missingFields = 0;

  for (const res of resources) {
    const raw = res.category || '<none>';
    byRaw[raw] = (byRaw[raw] || 0) + 1;
    const canonical = canonicalCategory(raw, taxonomy) || 'Unmapped';
    byCanonical[canonical] = (byCanonical[canonical] || 0) + 1;

    if (!normalizeUrl(res.website)) invalidUrls += 1;
    if (!res.name || !res.website || !res.description || !res.category) missingFields += 1;
  }

  return {
    total: resources.length,
    canonicalCategories: Object.keys(byCanonical).length,
    rawCategories: Object.keys(byRaw).length,
    byCanonical,
    byRaw,
    invalidUrls,
    missingFields,
  };
}

export function uniqueByUrl(resources) {
  const seen = new Set();
  const out = [];
  for (const res of resources) {
    const key = normalizeUrl(res.website) || normalizeName(res.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(res);
  }
  return out;
}
