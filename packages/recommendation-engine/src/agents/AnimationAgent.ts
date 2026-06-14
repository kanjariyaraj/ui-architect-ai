import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class AnimationAgent extends BaseAgent {
  name = 'AnimationAgent';
  domainKeywords = ['animation', 'motion'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    // physics-based (+5)
    if (descLower.includes('physics') || descLower.includes('spring')) bonus += 5;
    
    return bonus;
  }
}
