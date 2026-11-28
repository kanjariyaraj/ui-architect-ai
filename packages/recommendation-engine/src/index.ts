import * as fs from 'fs';
import { Resource, RecommendationStack, logger } from '@ui-architect/core';
import { DesignArchitectAgent } from './agents/DesignArchitectAgent';

export class RecommendationEngine {
  private resources: Resource[] = [];
  private orchestrator: DesignArchitectAgent;

  constructor(dbDataOrPath: string | Resource[]) {
    if (typeof dbDataOrPath === 'string') {
      try {
        if (fs.existsSync(dbDataOrPath)) {
          const rawData = fs.readFileSync(dbDataOrPath, 'utf8');
          this.resources = JSON.parse(rawData);
          logger.info(`Loaded ${this.resources.length} resources from path: ${dbDataOrPath}`);
        } else {
          logger.warn(`Database path not found: ${dbDataOrPath}. Working with empty database.`);
        }
      } catch (error) {
        logger.error(`Error reading database from path ${dbDataOrPath}:`, error);
      }
    } else if (Array.isArray(dbDataOrPath)) {
      this.resources = dbDataOrPath;
      logger.info(`Loaded ${this.resources.length} resources directly from array.`);
    }

    this.orchestrator = new DesignArchitectAgent();
  }

  /**
   * Generates recommendation stacks based on query input using Multi-Agent Architecture
   */
  public generateRecommendations(prompt: string, developerLevel?: 'beginner' | 'intermediate' | 'advanced'): RecommendationStack {
    return this.orchestrator.execute(prompt, this.resources, developerLevel);
  }
}
export { Resource, RecommendationStack };
export * from './scoring';
export * from './agents/DesignArchitectAgent';
export * from './agents';

