import { describe, expect, it } from "vitest";
import { extractPatternParams, matchTopic } from "./topicMatcher";

describe("matchTopic", () => {
  it("matches exact topics", () => {
    expect(matchTopic("chat/messages", "chat/messages")).toEqual({});
    expect(matchTopic("chat/messages", "chat/other")).toBeNull();
  });

  it("extracts single parameter", () => {
    expect(matchTopic("user/:userId", "user/123")).toEqual({ userId: "123" });
    expect(matchTopic("user/:userId", "user/abc")).toEqual({ userId: "abc" });
  });

  it("extracts multiple parameters", () => {
    expect(
      matchTopic(
        "project/:projectId/workflow/:workflowId/tool/:toolId",
        "project/p1/workflow/w2/tool/t3",
      ),
    ).toEqual({ projectId: "p1", workflowId: "w2", toolId: "t3" });
  });

  it("returns null for mismatched segment count", () => {
    expect(matchTopic("a/b/c", "a/b")).toBeNull();
    expect(matchTopic("a/b", "a/b/c")).toBeNull();
  });

  it("returns null for literal segment mismatch", () => {
    expect(matchTopic("project/:id/settings", "project/123/config")).toBeNull();
  });
});

describe("extractPatternParams", () => {
  it("extracts parameter names from pattern", () => {
    expect(extractPatternParams("user/:userId")).toEqual(["userId"]);
    expect(
      extractPatternParams("project/:projectId/workflow/:workflowId"),
    ).toEqual(["projectId", "workflowId"]);
  });

  it("returns empty array for no parameters", () => {
    expect(extractPatternParams("static/path")).toEqual([]);
  });
});
