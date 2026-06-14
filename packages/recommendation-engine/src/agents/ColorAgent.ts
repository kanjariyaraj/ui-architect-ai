import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class ColorAgent extends BaseAgent {
  name = 'ColorAgent';
  domainKeywords = ['color', 'gradient'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    // WCAG compliant (+10)
    if (descLower.includes('wcag') || descLower.includes('contrast') || descLower.includes('accessible')) bonus += 10;
    
    return bonus;
  }
}
