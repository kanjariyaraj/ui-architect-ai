import { Resource, RecommendationStack, RecommendationResult } from '@ui-architect/core';
export declare class RecommendationEngine {
    private resources;
    constructor(dbDataOrPath: string | Resource[]);
    /**
     * Generates recommendation stacks based on query input
     */
    generateRecommendations(prompt: string): RecommendationStack;
    private scoreResource;
}
export { Resource, RecommendationStack, RecommendationResult };
