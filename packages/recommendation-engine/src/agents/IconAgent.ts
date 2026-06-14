import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class IconAgent extends BaseAgent {
  name = 'IconAgent';
  domainKeywords = ['icon'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    if (descLower.includes('svg') || descLower.includes('open-source')) bonus += 5;
    
    return bonus;
  }
}
