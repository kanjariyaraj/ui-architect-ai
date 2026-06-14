import { DesignReviewEngine } from "@ui-architect/design-review-ai";

export async function analyze_design(reviewEngine: DesignReviewEngine, args: any) {
  const type = args?.type as 'url' | 'screenshot';
  const value = args?.value as string;
  const result = await reviewEngine.analyze({ type, value });
  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}
