import { Agent, AgentInput, AgentOutput, RecommendationResult, Resource } from '@ui-architect/core';
import { scoreResource, ScoringWeights, DEFAULT_SCORING_WEIGHTS } from '../scoring';

export abstract class BaseAgent implements Agent {
  abstract name: string;
  abstract domainKeywords: string[];

  constructor(protected readonly weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS) {}

  public execute(input: AgentInput): AgentOutput {
    // 1. Filter resources based on domain keywords
    const filteredResources = input.resources.filter((res) => {
      const catLower = res.category.toLowerCase();
      return this.domainKeywords.some((kw) => catLower.includes(kw));
    });

    // 2. Score resources with explainable, normalized signals
    const scoredResources = filteredResources.map((res) => {
      const domainBonus = this.applyDomainBonuses(res, input);
      const scored = scoreResource(res, input, domainBonus, this.weights);
      return { resource: res, scored };
    });

    // 3. Rank and map to RecommendationResult
    const results: RecommendationResult[] = scoredResources
      .sort((a, b) => b.scored.total - a.scored.total)
      .slice(0, 5) // Return top 5 by default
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

    return {
      agentName: this.name,
      results,
    };
  }

  // To be overridden by subclasses. Returned points are added to the intent
  // sub-score before weighting, so the total stays bounded and explainable.
  protected applyDomainBonuses(_res: Resource, _input: AgentInput): number {
    return 0;
  }
}
