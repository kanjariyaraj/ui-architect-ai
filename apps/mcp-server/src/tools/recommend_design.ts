import { RecommendationEngine } from "@ui-architect/recommendation-engine";

const LEVELS = new Set(["beginner", "intermediate", "advanced"]);

export async function recommend_design(engine: RecommendationEngine, args: any) {
  const prompt = typeof args?.prompt === "string" ? args.prompt.trim() : "";
  if (!prompt) {
    throw new Error('Missing or invalid "prompt" argument: a non-empty string is required.');
  }

  const level = args?.developerLevel;
  if (level !== undefined && !LEVELS.has(level)) {
    throw new Error(
      'Missing or invalid "developerLevel" argument: expected "beginner", "intermediate" or "advanced".'
    );
  }

  const recommendations = engine.generateRecommendations(prompt, level);
  return { content: [{ type: "text", text: JSON.stringify(recommendations, null, 2) }] };
}
