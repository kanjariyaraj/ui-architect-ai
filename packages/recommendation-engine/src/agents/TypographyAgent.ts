import { AgentInput, Resource } from '@ui-architect/core';
import { BaseAgent } from './BaseAgent';

export class TypographyAgent extends BaseAgent {
  name = 'TypographyAgent';
  domainKeywords = ['typography', 'fonts'];

  protected applyDomainBonuses(res: Resource, input: AgentInput): number {
    let bonus = 0;
    const descLower = res.description.toLowerCase();
    
    // variable font (+5)
    if (descLower.includes('variable')) bonus += 5;
    
    // self-hosted (+3)
    if (descLower.includes('self-hosted') || descLower.includes('open-source') || descLower.includes('download')) bonus += 3;
    
    return bonus;
  }
}
