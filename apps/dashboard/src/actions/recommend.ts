'use server';

import { RecommendationEngine, RecommendationStack } from '@ui-architect/recommendation-engine';
import * as path from 'path';

let engineInstance: RecommendationEngine | null = null;

function getEngine(): RecommendationEngine {
  if (!engineInstance) {
    // In a real deployed environment, this would point to a database or a deployed JSON file.
    // For local dev in the workspace, we point to the phase 1 research.
    const dbPath = path.resolve(process.cwd(), '../../data/knowledge-base.json');
    engineInstance = new RecommendationEngine(dbPath);
  }
  return engineInstance;
}

export async function getRecommendations(prompt: string): Promise<RecommendationStack> {
  if (!prompt || prompt.trim() === '') {
    throw new Error('Prompt cannot be empty');
  }

  const engine = getEngine();
  const stack = engine.generateRecommendations(prompt);
  
  // Next.js server actions require returning plain objects
  return JSON.parse(JSON.stringify(stack));
}
