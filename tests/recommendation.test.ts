import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DesignArchitectAgent, bucketForCategory } from '../packages/recommendation-engine/src/agents/DesignArchitectAgent';
import type { Resource } from '../packages/core/src/index';

const dbPath = path.resolve(process.cwd(), 'data/knowledge-base.json');
const resources: Resource[] = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const agent = new DesignArchitectAgent();

describe('bucketForCategory', () => {
  it('maps component and icon categories correctly', () => {
    expect(bucketForCategory('UI Component Libraries (React & Next.js)')).toBe('components');
    expect(bucketForCategory('Icon Libraries')).toBe('icons');
    expect(bucketForCategory('Animation & Motion Libraries')).toBe('animations');
    expect(bucketForCategory('Typography & Fonts')).toBe('typography');
    expect(bucketForCategory('Color & Gradient Tools')).toBe('colors');
    expect(bucketForCategory('Design Inspiration & Galleries')).toBe('inspirations');
    expect(bucketForCategory('Totally Unknown Category')).toBeUndefined();
  });
});

describe('DesignArchitectAgent', () => {
  const stack = agent.execute(
    'Create a premium SaaS dashboard with Tailwind CSS, React and animations',
    resources
  );

  it('returns every stack bucket', () => {
    for (const key of ['components', 'libraries', 'icons', 'typography', 'colors', 'animations', 'mobileUI', 'inspirations'] as const) {
      expect(Array.isArray(stack[key])).toBe(true);
    }
    expect(stack.components.length).toBeGreaterThan(0);
    expect(stack.animations.length).toBeGreaterThan(0);
  });

  it('sorts each bucket by descending score', () => {
    for (const items of Object.values(stack)) {
      const scores = items.map((i) => i.score);
      expect(scores).toEqual([...scores].sort((a, b) => b - a));
    }
  });

  it('does not pollute buckets with unrelated categories', () => {
    // Regression: broad agents used to dump design tools into "libraries" and
    // background generators into "icons".
    const libraryNames = stack.libraries.map((r) => r.name.toLowerCase());
    expect(libraryNames).not.toContain('figma');
    const iconCategories = stack.icons.map((r) => r.category.toLowerCase());
    for (const cat of iconCategories) {
      expect(cat).toMatch(/icon|illustration|vector/);
    }
  });

  it('deduplicates by url or name within a bucket', () => {
    for (const items of Object.values(stack)) {
      const urls = items.map((i) => i.url);
      const names = items.map((i) => i.name);
      expect(new Set(urls).size).toBe(urls.length);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('includes explainability fields', () => {
    const first = stack.components[0];
    expect(first).toBeDefined();
    expect(typeof first.score).toBe('number');
    expect(first.breakdown).toBeDefined();
    expect(first.confidence).toBeGreaterThanOrEqual(0);
  });

  it('is reproducible', () => {
    const again = agent.execute(
      'Create a premium SaaS dashboard with Tailwind CSS, React and animations',
      resources
    );
    expect(again.components.map((c) => c.name)).toEqual(stack.components.map((c) => c.name));
  });
});
