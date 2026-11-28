import { describe, expect, it } from 'vitest';
import { tokenize, scoreResource, DEFAULT_SCORING_WEIGHTS } from '../packages/recommendation-engine/src/scoring';
import type { AgentInput, Resource } from '../packages/core/src/index';

function input(overrides: Partial<AgentInput> = {}): AgentInput {
  return {
    prompt: 'premium react dashboard',
    frameworks: ['react'],
    styles: ['premium'],
    useCases: ['dashboard'],
    resources: [],
    ...overrides,
  };
}

const baseResource: Resource = {
  name: 'Example UI',
  website: 'https://example.com',
  description: 'A small component library.',
  category: 'UI Component Libraries (React & Next.js)',
};

describe('tokenize', () => {
  it('removes stopwords and punctuation', () => {
    expect(tokenize('Create a premium, React dashboard!')).toEqual(['premium', 'react', 'dashboard']);
  });
});

describe('scoreResource', () => {
  it('returns bounded, explainable scores', () => {
    const result = scoreResource(baseResource, input());
    expect(result.total).toBeGreaterThanOrEqual(0);
    expect(result.total).toBeLessThanOrEqual(100);
    expect(result.breakdown.intent).toBeGreaterThanOrEqual(0);
    expect(result.breakdown.intent).toBeLessThanOrEqual(100);
    expect(Array.isArray(result.reasons)).toBe(true);
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(100);
  });

  it('rewards intent matches over unrelated resources', () => {
    const matching = scoreResource(
      { ...baseResource, description: 'A React dashboard component library with Tailwind.' },
      input()
    );
    const unrelated = scoreResource(
      {
        name: 'Pixel Fonts',
        website: 'https://fonts.example.com',
        description: 'A type foundry.',
        category: 'Typography & Fonts',
      },
      input()
    );
    expect(matching.total).toBeGreaterThan(unrelated.total);
    expect(matching.breakdown.intent).toBeGreaterThan(unrelated.breakdown.intent);
  });

  it('rewards accessibility signals', () => {
    const accessible = scoreResource(
      { ...baseResource, description: 'Accessible components with WCAG AA support and ARIA.' },
      input()
    );
    const plain = scoreResource(baseResource, input());
    expect(accessible.breakdown.accessibility).toBeGreaterThan(plain.breakdown.accessibility);
  });

  it('honors configurable weights', () => {
    const intentOnly = { intent: 1, quality: 0, popularity: 0, accessibility: 0 };
    const matching = scoreResource(
      { ...baseResource, description: 'A React dashboard component library.' },
      input(),
      0,
      intentOnly
    );
    const unrelated = scoreResource(
      {
        name: 'Pixel Fonts',
        website: 'https://fonts.example.com',
        description: 'A type foundry.',
        category: 'Typography & Fonts',
      },
      input(),
      0,
      intentOnly
    );
    expect(matching.total).toBeGreaterThan(unrelated.total);
    expect(DEFAULT_SCORING_WEIGHTS.intent).toBeGreaterThan(0);
  });

  it('is deterministic', () => {
    const a = scoreResource(baseResource, input());
    const b = scoreResource(baseResource, input());
    expect(a).toEqual(b);
  });
});
