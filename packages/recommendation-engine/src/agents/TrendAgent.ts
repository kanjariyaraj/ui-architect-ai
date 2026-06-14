import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class TrendAgent extends BaseAgent {
  name = 'TrendAgent';
  // Trend agent searches all categories
  domainKeywords = [''];

  public execute(input: AgentInput) {
    // Override execute to search all resources, not just filtered ones
    const scoredResources = input.resources.map(res => {
      const score = this.scoreResource(res, input);
      return { resource: res, score };
    });

    const results = scoredResources
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => ({
        category: item.resource.category,
        name: item.resource.name,
        url: item.resource.website,
        description: item.resource.description,
        score: Math.round(item.score * 10) / 10
      }));

    return {
      agentName: this.name,
      results
    };
  }

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    const nameLower = res.name.toLowerCase();
    
    // Recency boost (+5)
    if (descLower.includes('2024') || descLower.includes('2025') || descLower.includes('2026') || descLower.includes('new') || descLower.includes('latest')) bonus += 5;
    
    // Style keyword match (+15)
    const trends = ['glassmorphism', 'bento grid', 'dark mode', 'neumorphism', 'brutalism', 'minimalist', 'retro', '3d'];
    const activeTrendsInPrompt = trends.filter(t => input.prompt.toLowerCase().includes(t));
    for (const t of activeTrendsInPrompt) {
      if (descLower.includes(t) || nameLower.includes(t)) bonus += 15;
    }

    return bonus;
  }
}
