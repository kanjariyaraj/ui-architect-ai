import { AgentInput, Resource, ScoreBreakdown } from '@ui-architect/core';

/**
 * Weights used to combine the normalized sub-scores. They must sum to 1.
 * Kept in one place so recommendations stay reproducible and auditable.
 */
export interface ScoringWeights {
  intent: number;
  quality: number;
  popularity: number;
  accessibility: number;
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  intent: 0.5,
  quality: 0.25,
  popularity: 0.15,
  accessibility: 0.1,
};

export interface ScoreResult {
  total: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  confidence: number;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'you',
  'create', 'build', 'make', 'using', 'use', 'want', 'need', 'please', 'some',
  'a', 'an', 'of', 'to', 'in', 'on', 'is', 'are', 'it', 'my', 'our', 'we',
]);

/**
 * Small, curated synonym map. This is intentionally deterministic rather than
 * embedding-based so results are reproducible and require no external service.
 */
const SYNONYMS: Record<string, string[]> = {
  react: ['react', 'next.js', 'nextjs'],
  nextjs: ['next.js', 'nextjs', 'react'],
  vue: ['vue', 'nuxt'],
  nuxt: ['nuxt', 'vue'],
  tailwind: ['tailwind', 'tailwindcss'],
  dashboard: ['dashboard', 'admin', 'analytics', 'console'],
  landing: ['landing', 'marketing', 'hero', 'homepage'],
  animation: ['animation', 'motion', 'animated', 'transition', 'micro-interaction'],
  accessibility: ['accessible', 'accessibility', 'a11y', 'wcag', 'aria'],
  mobile: ['mobile', 'ios', 'android', 'app'],
  font: ['font', 'typeface', 'typography'],
  color: ['color', 'palette', 'gradient', 'theme'],
  icon: ['icon', 'icons', 'svg'],
  chart: ['chart', 'graph', 'visualization', 'dataviz'],
  ecommerce: ['ecommerce', 'e-commerce', 'shop', 'store', 'checkout'],
  form: ['form', 'input', 'validation'],
  ai: ['ai', 'llm', 'generative', 'prompt'],
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9.+#-]+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
}

function expandToken(token: string): string[] {
  const key = token.replace(/\./g, '');
  const base = SYNONYMS[token] || SYNONYMS[key];
  return base ? base : [token];
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function includesAny(haystack: string, needles: string[]): boolean {
  return needles.some((needle) => haystack.includes(needle));
}

/**
 * Normalizes a resource and query into four explainable sub-scores.
 * The signals are text heuristics only; they do not claim to measure real
 * popularity, maintenance, or accessibility conformance.
 */
export function scoreResource(
  res: Resource,
  input: AgentInput,
  domainBonus = 0,
  weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS
): ScoreResult {
  const name = res.name.toLowerCase();
  const desc = res.description.toLowerCase();
  const cat = res.category.toLowerCase();
  const haystack = `${name} ${desc} ${cat}`;
  const reasons: string[] = [];

  // --- Intent -------------------------------------------------------------
  let intent = 0;

  for (const framework of input.frameworks) {
    if (includesAny(haystack, expandToken(framework))) {
      intent += 25;
      reasons.push(`matches framework "${framework}"`);
    }
  }

  for (const style of input.styles) {
    if (includesAny(haystack, expandToken(style))) {
      intent += 15;
      reasons.push(`matches style "${style}"`);
    }
  }

  for (const useCase of input.useCases) {
    if (includesAny(haystack, expandToken(useCase))) {
      intent += 15;
      reasons.push(`matches use case "${useCase}"`);
    }
  }

  for (const token of tokenize(input.prompt)) {
    const variants = expandToken(token);
    if (includesAny(name, variants)) {
      intent += 8;
      reasons.push(`name contains "${token}"`);
    } else if (includesAny(haystack, variants)) {
      intent += 3;
    }
  }

  intent = clamp(intent + domainBonus);

  // --- Quality (documentation / engineering signals in the description) ---
  let quality = 70;
  if (includesAny(desc, ['accessible', 'wcag', 'aria', 'a11y'])) {
    quality += 10;
    reasons.push('documents accessibility');
  }
  if (includesAny(desc, ['performant', 'fast', 'lightweight', 'tree-shakable', 'tree-shakeable'])) {
    quality += 8;
    reasons.push('emphasizes performance');
  }
  if (includesAny(desc, ['responsive', 'mobile-friendly'])) quality += 5;
  if (includesAny(desc, ['open-source', 'open source', 'mit license', 'mit-licensed'])) {
    quality += 5;
    reasons.push('open source');
  }
  if (includesAny(desc, ['typescript', 'type-safe', 'typed'])) {
    quality += 5;
    reasons.push('TypeScript support');
  }
  if (includesAny(desc, ['documentation', 'documented', 'docs', 'guide'])) quality += 5;
  if (includesAny(desc, ['maintained', 'actively', 'updated'])) quality += 4;
  quality = clamp(quality);

  // --- Popularity (curated signals, not live metrics) ---------------------
  const wellKnown = [
    'shadcn', 'radix', 'tailwind', 'mui', 'material ui', 'chakra', 'mantine',
    'ant design', 'headless ui', 'react aria', 'framer motion', 'motion',
    'gsap', 'lucide', 'heroicons', 'font awesome', 'phosphor', 'tabler',
    'storybook', 'figma', 'vercel', 'next.js', 'react', 'vue', 'svelte',
  ];
  let popularity = 55;
  if (includesAny(haystack, wellKnown)) {
    popularity += 25;
    reasons.push('well-known project');
  }
  if (includesAny(desc, ['popular', 'industry-standard', 'widely used', "world's", 'standard'])) {
    popularity += 10;
    reasons.push('described as widely adopted');
  }
  popularity = clamp(popularity);

  // --- Accessibility ------------------------------------------------------
  let accessibility = 50;
  if (includesAny(haystack, ['wcag'])) {
    accessibility += 20;
    reasons.push('references WCAG');
  }
  if (includesAny(haystack, ['aria', 'accessible', 'accessibility', 'a11y'])) accessibility += 15;
  if (includesAny(haystack, ['keyboard', 'screen reader', 'focus'])) accessibility += 10;
  if (includesAny(haystack, ['contrast'])) accessibility += 10;
  accessibility = clamp(accessibility);

  const breakdown: ScoreBreakdown = {
    intent: Math.round(intent),
    quality: Math.round(quality),
    popularity: Math.round(popularity),
    accessibility: Math.round(accessibility),
  };

  const total = clamp(
    breakdown.intent * weights.intent +
      breakdown.quality * weights.quality +
      breakdown.popularity * weights.popularity +
      breakdown.accessibility * weights.accessibility
  );

  // Confidence reflects how much query-specific evidence we actually found.
  const intentEvidence = reasons.filter(
    (r) => r.startsWith('matches') || r.startsWith('name contains')
  ).length;
  const confidence = clamp(35 + intentEvidence * 12 + (breakdown.accessibility >= 70 ? 10 : 0), 0, 95);

  return {
    total: Math.round(total * 10) / 10,
    breakdown,
    reasons: [...new Set(reasons)].slice(0, 6),
    confidence: Math.round(confidence),
  };
}
