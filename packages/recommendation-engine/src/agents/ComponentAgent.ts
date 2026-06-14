import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class ComponentAgent extends BaseAgent {
  name = 'ComponentAgent';
  domainKeywords = ['component', 'ui kit', 'web ui frameworks', 'library'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    // Framework match (+10)
    for (const fw of input.frameworks) {
      if (descLower.includes(fw)) bonus += 10;
    }
    
    // has playground (+5)
    if (descLower.includes('playground') || descLower.includes('interactive')) bonus += 5;
    
    // is accessible (+8)
    if (descLower.includes('accessible') || descLower.includes('wcag')) bonus += 8;
    
    return bonus;
  }
}
