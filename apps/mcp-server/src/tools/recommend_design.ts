import { RecommendationEngine } from "@ui-architect/recommendation-engine";

export async function recommend_design(engine: RecommendationEngine, args: any) {
  const prompt = args?.prompt as string;
  const level = args?.developerLevel as any;
  const recommendations = engine.generateRecommendations(prompt, level);
  return { content: [{ type: "text", text: JSON.stringify(recommendations, null, 2) }] };
}
