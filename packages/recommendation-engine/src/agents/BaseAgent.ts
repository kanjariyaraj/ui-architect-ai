import { Agent, AgentInput, AgentOutput, RecommendationResult, Resource } from '@ui-architect/core';

export abstract class BaseAgent implements Agent {
  abstract name: string;
  abstract domainKeywords: string[];

  public execute(input: AgentInput): AgentOutput {
    // 1. Filter resources based on domain keywords
    const filteredResources = input.resources.filter(res => {
      const catLower = res.category.toLowerCase();
      return this.domainKeywords.some(kw => catLower.includes(kw));
    });

    // 2. Score resources
    const scoredResources = filteredResources.map(res => {
      const score = this.scoreResource(res, input);
      return { resource: res, score };
    });

    // 3. Rank and map to RecommendationResult
    const results: RecommendationResult[] = scoredResources
      .sort((a, b) => b.score - a.score)
      .slice(0, 5) // Return top 5 by default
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

  protected scoreResource(res: Resource, input: AgentInput): number {
    const nameLower = res.name.toLowerCase();
    const descLower = res.description.toLowerCase();
    const catLower = res.category.toLowerCase();
    
    // Baseline quality
    let qualityScore = 75.0;
    if (descLower.includes('accessible') || descLower.includes('wcag')) qualityScore += 10;
    if (descLower.includes('performant') || descLower.includes('fast') || descLower.includes('lightweight')) qualityScore += 10;
    if (descLower.includes('responsive') || descLower.includes('mobile')) qualityScore += 5;
    qualityScore = Math.min(qualityScore, 100);

    // Baseline popularity
    let popularityScore = 60.0;
    if (descLower.includes('popular') || descLower.includes("world's largest") || descLower.includes('standard')) popularityScore += 15;
    if (descLower.includes('industry-standard') || nameLower.includes('tailwind') || nameLower.includes('shadcn')) popularityScore += 20;
    popularityScore = Math.min(popularityScore, 100);

    // Match score
    let matchScore = 0.0;
    
    for (const fw of input.frameworks) {
      if (nameLower.includes(fw) || descLower.includes(fw) || catLower.includes(fw)) {
        matchScore += 10.0;
      }
    }
    
    for (const style of input.styles) {
      if (descLower.includes(style) || nameLower.includes(style)) {
        matchScore += 8.0;
      }
    }
    
    for (const uc of input.useCases) {
      if (descLower.includes(uc) || nameLower.includes(uc)) {
        matchScore += 8.0;
      }
    }

    const words = input.prompt.split(/\\s+/);
    for (const word of words) {
      if (word.length > 3) {
        if (nameLower.includes(word)) matchScore += 5.0;
        if (descLower.includes(word)) matchScore += 2.0;
      }
    }

    // Apply domain-specific bonuses
    matchScore += this.applyDomainBonuses(res, input);

    // Apply Developer Level adjustments
    if (input.developerLevel === 'beginner') {
      if (descLower.includes('simple') || descLower.includes('easy') || descLower.includes('starter')) matchScore += 10;
      if (descLower.includes('advanced') || descLower.includes('complex')) matchScore -= 5;
    } else if (input.developerLevel === 'advanced') {
      if (descLower.includes('advanced') || descLower.includes('complex') || descLower.includes('customizable')) matchScore += 10;
      if (descLower.includes('beginner-friendly')) matchScore -= 2;
    }

    const totalScore = (0.5 * matchScore) + (0.3 * qualityScore) + (0.2 * popularityScore);
    
    return totalScore;
  }

  // To be overridden by subclasses
  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    return 0;
  }
}
