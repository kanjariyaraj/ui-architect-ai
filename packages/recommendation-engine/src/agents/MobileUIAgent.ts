import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class MobileUIAgent extends BaseAgent {
  name = 'MobileUIAgent';
  domainKeywords = ['mobile app design', 'mobile ui', 'ios', 'android', 'flutter', 'react native'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    const promptLower = input.prompt.toLowerCase();
    
    // Platform match (+10)
    if (promptLower.includes('ios') && descLower.includes('ios')) bonus += 10;
    if (promptLower.includes('android') && descLower.includes('android')) bonus += 10;
    if (promptLower.includes('flutter') && descLower.includes('flutter')) bonus += 10;
    if (promptLower.includes('react native') && descLower.includes('react native')) bonus += 10;
    
    return bonus;
  }
}
