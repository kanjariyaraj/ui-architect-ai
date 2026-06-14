import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class ResourceResearchAgent extends BaseAgent {
  name = 'ResourceResearchAgent';
  // Research agent searches all categories
  domainKeywords = [''];

  public execute(input: AgentInput) {
    // Similar to trend agent, override to avoid domain keyword filtering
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
    const catLower = res.category.toLowerCase();
    
    // Broad keyword match across all fields (+2 per match)
    const words = input.prompt.toLowerCase().split(/\s+/);
    for (const word of words) {
      if (word.length > 3) {
        if (nameLower.includes(word)) bonus += 2;
        if (descLower.includes(word)) bonus += 2;
        if (catLower.includes(word)) bonus += 2;
      }
    }
    
    return bonus;
  }
}
