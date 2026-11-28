import { describe, expect, it } from 'vitest';
import path from 'node:path';
import {
  DATA_FILES,
  loadResources,
  loadTaxonomy,
  validateResource,
  findDuplicates,
  normalizeUrl,
  canonicalCategory,
  inventory,
} from '../scripts/lib/resources.mjs';

const taxonomy = loadTaxonomy();

describe('resource data integrity', () => {
  for (const file of DATA_FILES) {
    describe(file, () => {
      const resources = loadResources(file);

      it('is a non-empty array of resources', () => {
        expect(Array.isArray(resources)).toBe(true);
        expect(resources.length).toBeGreaterThan(0);
      });

      it('has no structural errors', () => {
        const errors: string[] = [];
        resources.forEach((res: unknown, i: number) => {
          const result = validateResource(res, taxonomy);
          result.errors.forEach((e: string) => errors.push(`#${i}: ${e}`));
        });
        expect(errors).toEqual([]);
      });

      it('has valid http(s) URLs', () => {
        for (const res of resources) {
          expect(normalizeUrl(res.website), `${res.name} has an invalid URL`).not.toBeNull();
        }
      });

      it('has no duplicate URLs', () => {
        const { duplicateUrls } = findDuplicates(resources);
        expect(duplicateUrls).toEqual([]);
      });

      it('maps every category to the canonical taxonomy', () => {
        const unmapped = resources
          .map((r: any) => r.category)
          .filter((c: string) => !canonicalCategory(c, taxonomy));
        expect([...new Set(unmapped)]).toEqual([]);
      });
    });
  }

  it('reports a truthful inventory', () => {
    const union = loadResources('data/knowledge-base.json');
    const inv = inventory(union, taxonomy);
    expect(inv.total).toBeGreaterThanOrEqual(300);
    expect(inv.invalidUrls).toBe(0);
    expect(inv.missingFields).toBe(0);
  });

  it('ships a taxonomy with canonical categories', () => {
    expect(Array.isArray(taxonomy.canonicalCategories)).toBe(true);
    expect(taxonomy.canonicalCategories.length).toBeGreaterThanOrEqual(20);
  });
});

describe('normalizeUrl', () => {
  it('normalizes host case, fragments and trailing slashes', () => {
    expect(normalizeUrl('https://Example.COM/Path/#frag')).toBe('https://example.com/Path');
  });

  it('rejects non-http protocols and garbage', () => {
    expect(normalizeUrl('ftp://example.com')).toBeNull();
    expect(normalizeUrl('not a url')).toBeNull();
  });
});
