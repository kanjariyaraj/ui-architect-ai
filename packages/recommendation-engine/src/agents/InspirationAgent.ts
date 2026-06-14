import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class InspirationAgent extends BaseAgent {
  name = 'InspirationAgent';
  domainKeywords = ['inspiration', 'galleries', 'resource hubs', 'education'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    if (descLower.includes('gallery') || descLower.includes('showcase')) bonus += 5;
    
    return bonus;
  }
}
