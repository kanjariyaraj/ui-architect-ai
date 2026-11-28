import { Agent, AgentInput, RecommendationResult, RecommendationStack, Resource } from '@ui-architect/core';
import {
  ComponentAgent,
  AnimationAgent,
  TypographyAgent,
  ColorAgent,
  MobileUIAgent,
  TrendAgent,
  ResourceResearchAgent,
  IconAgent,
  InspirationAgent,
} from './index';

type StackBucket = Exclude<keyof RecommendationStack, never>;

/**
 * Maps a free-form category name to the stack bucket it belongs to. This is
 * what prevents broad agents (trend/research) from dumping unrelated resources
 * such as design tools into the "libraries" bucket.
 */
const CATEGORY_BUCKETS: Array<{ pattern: RegExp; bucket: StackBucket }> = [
  { pattern: /component|ui kit|ui framework|web ui/i, bucket: 'components' },
  { pattern: /icon|illustration|vector/i, bucket: 'icons' },
  { pattern: /typograph|font|typeface/i, bucket: 'typography' },
  { pattern: /color|gradient|palette|theme/i, bucket: 'colors' },
  { pattern: /animation|motion/i, bucket: 'animations' },
  { pattern: /mobile|ios|android|app design/i, bucket: 'mobileUI' },
  {
    pattern: /inspiration|galler|showcase|marketplace|resource hub|directory|community|education|learning|ux research|usability/i,
    bucket: 'inspirations',
  },
  {
    pattern: /library|librar|development|performance|seo|css|layout|accessibility|testing|design system|style guide|prototyping|wirefram|handoff|mockup|asset|website builder|cms|no-code|visual builder|3d|webgl|ai design|ai-powered|design-to-code/i,
    bucket: 'libraries',
  },
];

export function bucketForCategory(category: string): StackBucket | undefined {
  return CATEGORY_BUCKETS.find(({ pattern }) => pattern.test(category))?.bucket;
}

export class DesignArchitectAgent {
  private agents: Agent[];

  constructor() {
    this.agents = [
      new ComponentAgent(),
      new AnimationAgent(),
      new TypographyAgent(),
      new ColorAgent(),
      new MobileUIAgent(),
      new TrendAgent(),
      new ResourceResearchAgent(),
      new IconAgent(),
      new InspirationAgent(),
    ];
  }

  public execute(
    prompt: string,
    resources: Resource[],
    developerLevel?: 'beginner' | 'intermediate' | 'advanced'
  ): RecommendationStack {
    const normalizedPrompt = prompt.toLowerCase();

    // 1. Parse intent keywords from prompt
    const frameworksList = [
      'react', 'next.js', 'vue', 'nuxt', 'tailwind', 'html', 'svelte',
      'flutter', 'react native', 'ios', 'android',
    ];
    const frameworks = frameworksList.filter((fw) => normalizedPrompt.includes(fw));

    const stylesList = [
      'premium', 'minimal', 'dark mode', 'animated', 'clean', 'glassmorphism',
      'bento grid', '3d', 'illustration',
    ];
    const styles = stylesList.filter((style) => normalizedPrompt.includes(style));

    const useCasesList = [
      'saas', 'dashboard', 'landing page', 'portfolio', 'e-commerce', 'admin',
      'chat', 'mobile', 'website',
    ];
    const useCases = useCasesList.filter((uc) => normalizedPrompt.includes(uc));

    const input: AgentInput = {
      prompt: normalizedPrompt,
      frameworks,
      styles,
      useCases,
      resources,
      developerLevel,
    };

    // 2. Dispatch to all agents
    const allResults = this.agents.map((agent) => agent.execute(input));

    // 3. Collect and merge
    const stack: RecommendationStack = {
      components: [],
      libraries: [],
      icons: [],
      typography: [],
      colors: [],
      animations: [],
      mobileUI: [],
      inspirations: [],
    };

    allResults.forEach((output) => {
      switch (output.agentName) {
        case 'ComponentAgent':
          stack.components = this.mergeAndDeduplicate(stack.components, output.results);
          break;
        case 'AnimationAgent':
          stack.animations = this.mergeAndDeduplicate(stack.animations, output.results);
          break;
        case 'TypographyAgent':
          stack.typography = this.mergeAndDeduplicate(stack.typography, output.results);
          break;
        case 'ColorAgent':
          stack.colors = this.mergeAndDeduplicate(stack.colors, output.results);
          break;
        case 'MobileUIAgent':
          stack.mobileUI = this.mergeAndDeduplicate(stack.mobileUI, output.results);
          break;
        case 'IconAgent':
          stack.icons = this.mergeAndDeduplicate(stack.icons, output.results);
          break;
        case 'InspirationAgent':
          stack.inspirations = this.mergeAndDeduplicate(stack.inspirations, output.results);
          break;
        case 'ResourceResearchAgent':
        case 'TrendAgent':
          // Route each broad result to the bucket implied by its category.
          // Unknown categories are dropped rather than polluting "libraries".
          output.results.forEach((res) => {
            const bucket = bucketForCategory(res.category);
            if (bucket) {
              stack[bucket] = this.mergeAndDeduplicate(stack[bucket], [res]);
            }
          });
          break;
      }
    });

    // 4. Final sort and limit
    const limit = 5;
    (Object.keys(stack) as StackBucket[]).forEach((bucket) => {
      stack[bucket] = stack[bucket].sort((a, b) => b.score - a.score).slice(0, limit);
    });

    return stack;
  }

  private mergeAndDeduplicate(
    existing: RecommendationResult[],
    incoming: RecommendationResult[]
  ): RecommendationResult[] {
    const merged = [...existing];

    incoming.forEach((item) => {
      const index = merged.findIndex((i) => i.url === item.url || i.name === item.name);
      if (index === -1) {
        merged.push(item);
      } else if (item.score > merged[index].score) {
        // Keep the higher-scoring copy but preserve the best explanation.
        merged[index] = item;
      }
    });

    return merged.sort((a, b) => b.score - a.score);
  }
}
