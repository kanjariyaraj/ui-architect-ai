import { Agent, AgentInput, RecommendationStack, Resource } from '@ui-architect/core';
import { 
  ComponentAgent, 
  AnimationAgent, 
  TypographyAgent, 
  ColorAgent, 
  MobileUIAgent, 
  TrendAgent, 
  ResourceResearchAgent,
  IconAgent,
  InspirationAgent
} from './index';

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
      new InspirationAgent()
    ];
  }

  public execute(prompt: string, resources: Resource[], developerLevel?: 'beginner' | 'intermediate' | 'advanced'): RecommendationStack {
    const normalizedPrompt = prompt.toLowerCase();
    
    // 1. Parse intent keywords from prompt
    const frameworksList = ['react', 'next.js', 'vue', 'nuxt', 'tailwind', 'html', 'svelte', 'flutter', 'react native', 'ios', 'android'];
    const frameworks = frameworksList.filter(fw => normalizedPrompt.includes(fw));
    
    const stylesList = ['premium', 'minimal', 'dark mode', 'animated', 'clean', 'glassmorphism', 'bento grid', '3d', 'illustration'];
    const styles = stylesList.filter(style => normalizedPrompt.includes(style));
    
    const useCasesList = ['saas', 'dashboard', 'landing page', 'portfolio', 'e-commerce', 'admin', 'chat', 'mobile', 'website'];
    const useCases = useCasesList.filter(uc => normalizedPrompt.includes(uc));

    const input: AgentInput = {
      prompt: normalizedPrompt,
      frameworks,
      styles,
      useCases,
      resources,
      developerLevel
    };

    // 2. Dispatch to all agents
    const allResults = this.agents.map(agent => agent.execute(input));

    // 3. Collect and merge
    const stack: RecommendationStack = {
      components: [],
      libraries: [], // Will map from Research or Component
      icons: [],
      typography: [],
      colors: [],
      animations: [],
      mobileUI: [],
      inspirations: []
    };

    allResults.forEach(output => {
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
          // Distribute these broad results to appropriate categories
          output.results.forEach(res => {
            const catLower = res.category.toLowerCase();
            if (catLower.includes('component') || catLower.includes('ui kit') || catLower.includes('web ui frameworks')) {
              stack.components = this.mergeAndDeduplicate(stack.components, [res]);
            } else if (catLower.includes('library') || catLower.includes('development') || catLower.includes('performance')) {
              stack.libraries = this.mergeAndDeduplicate(stack.libraries, [res]);
            } else if (catLower.includes('animation') || catLower.includes('motion')) {
              stack.animations = this.mergeAndDeduplicate(stack.animations, [res]);
            } else if (catLower.includes('typography') || catLower.includes('font')) {
              stack.typography = this.mergeAndDeduplicate(stack.typography, [res]);
            } else if (catLower.includes('color') || catLower.includes('gradient')) {
              stack.colors = this.mergeAndDeduplicate(stack.colors, [res]);
            } else if (catLower.includes('icon')) {
              stack.icons = this.mergeAndDeduplicate(stack.icons, [res]);
            } else if (catLower.includes('mobile')) {
              stack.mobileUI = this.mergeAndDeduplicate(stack.mobileUI, [res]);
            } else if (catLower.includes('inspiration') || catLower.includes('gallery')) {
              stack.inspirations = this.mergeAndDeduplicate(stack.inspirations, [res]);
            } else {
              // Default to libraries if it doesn't fit elsewhere
              stack.libraries = this.mergeAndDeduplicate(stack.libraries, [res]);
            }
          });
          break;
      }
    });

    // 4. Final sort and limit
    const limit = 5;
    stack.components = stack.components.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.libraries = stack.libraries.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.icons = stack.icons.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.typography = stack.typography.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.colors = stack.colors.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.animations = stack.animations.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.mobileUI = stack.mobileUI.sort((a, b) => b.score - a.score).slice(0, limit);
    stack.inspirations = stack.inspirations.sort((a, b) => b.score - a.score).slice(0, limit);

    return stack;
  }

  private mergeAndDeduplicate(existing: any[], incoming: any[]): any[] {
    const merged = [...existing];
    
    incoming.forEach(item => {
      const exists = merged.findIndex(i => i.url === item.url || i.name === item.name);
      if (exists === -1) {
        merged.push(item);
      } else {
        // Keep the higher score
        if (item.score > merged[exists].score) {
          merged[exists].score = item.score;
        }
      }
    });

    return merged.sort((a, b) => b.score - a.score);
  }
}
