import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { DesignReviewEngine } from '../apps/design-review-ai/src/index';

const dbPath = path.resolve(process.cwd(), 'data/knowledge-base.json');

describe('DesignReviewEngine', () => {
  it('never fabricates visual scores without a provider', async () => {
    const engine = new DesignReviewEngine({ dbPath });
    const result = await engine.analyze({ type: 'url', value: 'https://example.com' });
    expect(result.analysisType).toBe('unavailable');
    expect(result.overallScore).toBeNull();
    expect(result.accessibilityScore).toBeNull();
    expect(result.visualQualityScore).toBeNull();
    expect(result.issues).toEqual([]);
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.note).toMatch(/no vision provider/i);
    expect(result.recommendations.components.length).toBeGreaterThan(0);
  });

  it('uses a registered provider and reports it', async () => {
    const engine = new DesignReviewEngine({ dbPath });
    engine.registerVisionProvider({
      name: 'test-provider',
      async analyze() {
        return {
          overallScore: 88,
          accessibilityScore: 90,
          visualQualityScore: 86,
          issues: ['example issue'],
          suggestions: ['example suggestion'],
        };
      },
    });
    const result = await engine.analyze({ type: 'screenshot', value: 'data:image/png;base64,AAAA' });
    expect(result.analysisType).toBe('vision');
    expect(result.overallScore).toBe(88);
    expect(result.issues).toEqual(['example issue']);
    expect(result.note).toContain('test-provider');
  });

  it('rejects empty input', async () => {
    const engine = new DesignReviewEngine({ dbPath });
    await expect(engine.analyze({ type: 'url', value: '  ' })).rejects.toThrow(/non-empty/);
  });
});
