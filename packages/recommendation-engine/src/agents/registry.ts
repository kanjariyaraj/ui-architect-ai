import { 
  ComponentAgent, 
  AnimationAgent, 
  TypographyAgent, 
  ColorAgent, 
  IconAgent, 
  InspirationAgent, 
  MobileUIAgent, 
  TrendAgent, 
  ResourceResearchAgent,
  BaseAgent
} from './index';

export class AgentRegistry {
  private static agents: Record<string, BaseAgent> = {};

  static {
    // Auto-register default agents
    this.register(new ComponentAgent());
    this.register(new AnimationAgent());
    this.register(new TypographyAgent());
    this.register(new ColorAgent());
    this.register(new IconAgent());
    this.register(new InspirationAgent());
    this.register(new MobileUIAgent());
    this.register(new TrendAgent());
    this.register(new ResourceResearchAgent());
  }

  static register(agent: BaseAgent) {
    this.agents[agent.name] = agent;
  }

  static getAgent(name: string): BaseAgent | undefined {
    return this.agents[name];
  }

  static getAllAgents(): BaseAgent[] {
    return Object.values(this.agents);
  }

  static getSpecialistAgents(): BaseAgent[] {
    return Object.values(this.agents).filter(a => 
      a.name !== 'TrendAgent' && a.name !== 'ResourceResearchAgent'
    );
  }
}
