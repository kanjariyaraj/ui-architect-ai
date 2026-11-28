import { AgentInput, AgentOutput, RecommendationResult, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';
import { scoreResource, tokenize } from '../scoring';

export class ResourceResearchAgent extends BaseAgent {
  name = 'ResourceResearchAgent';
  // Research agent searches all categories
  domainKeywords = [''];

  public execute(input: AgentInput): AgentOutput {
    // Similar to trend agent, override to avoid domain keyword filtering
    const scoredResources = input.resources.map((res) => {
      const domainBonus = this.applyDomainBonuses(res, input);
      return { resource: res, scored: scoreResource(res, input, domainBonus, this.weights) };
    });

    const results: RecommendationResult[] = scoredResources
      .sort((a, b) => b.scored.total - a.scored.total)
      .slice(0, 5)
      .map((item) => ({
        category: item.resource.category,
        name: item.resource.name,
        url: item.resource.website,
        description: item.resource.description,
        score: item.scored.total,
        confidence: item.scored.confidence,
        reasons: item.scored.reasons,
        breakdown: item.scored.breakdown,
      }));

    return { agentName: this.name, results };
  }

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    const nameLower = res.name.toLowerCase();
    const catLower = res.category.toLowerCase();

    // Broad keyword match across all fields (+2 per match)
    for (const word of tokenize(input.prompt)) {
      if (nameLower.includes(word)) bonus += 2;
      if (descLower.includes(word)) bonus += 2;
      if (catLower.includes(word)) bonus += 2;
    }

    return bonus;
  }
}
