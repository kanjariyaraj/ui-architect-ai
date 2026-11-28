import { DesignReviewEngine } from "@ui-architect/design-review-ai";

export async function analyze_design(reviewEngine: DesignReviewEngine, args: any) {
  const type = args?.type;
  const value = args?.value;

  if (type !== "url" && type !== "screenshot") {
    throw new Error('Missing or invalid "type" argument: expected "url" or "screenshot".');
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error('Missing or invalid "value" argument: a non-empty string is required.');
  }
  if (type === "url" && !/^https?:\/\//i.test(value)) {
    throw new Error('Missing or invalid "value" argument: URL must start with http:// or https://.');
  }

  const result = await reviewEngine.analyze({ type, value });
  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}
