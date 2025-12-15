import type { TopicParams } from "../types";

/**
 * Matches a topic pattern against an actual topic.
 * Pattern can include :param placeholders (e.g., "project/:projectId/workflow/:workflowId").
 */
export function matchTopic(pattern: string, topic: string): TopicParams | null {
  const patternParts = pattern.split("/");
  const topicParts = topic.split("/");

  if (patternParts.length !== topicParts.length) {
    return null;
  }

  const params: TopicParams = {};

  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];
    const topicPart = topicParts[i];

    if (patternPart.startsWith(":")) {
      // Parameter placeholder
      const paramName = patternPart.slice(1);
      params[paramName] = topicPart;
    } else if (patternPart !== topicPart) {
      // Literal mismatch
      return null;
    }
  }

  return params;
}

/**
 * Extracts parameter names from a topic pattern.
 */
export function extractPatternParams(pattern: string): string[] {
  return pattern
    .split("/")
    .filter((part) => part.startsWith(":"))
    .map((part) => part.slice(1));
}
