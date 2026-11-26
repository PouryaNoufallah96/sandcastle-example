import { describe, expect, it } from "vitest";
import {
  implementPrOutputSchema,
  validateImplementPrOutput,
} from "../implement-pr/implement-pr-output.ts";
import { renderSubIssueBody, slicesSchema } from "../to-issues-prd/slices.ts";
import { pullRequestTextSchema, withClosingLine } from "./pr-text.ts";

describe("pull request text", () => {
  it("adds a closing line only when the description lacks one", () => {
    expect(withClosingLine("Adds a thing.", "12")).toBe("Adds a thing.\n\nCloses #12");
    expect(withClosingLine("Adds a thing.\n\nCloses #12", "12")).toBe("Adds a thing.\n\nCloses #12");
    expect(withClosingLine("fixes #12 properly", "12")).toBe("fixes #12 properly");
  });

  it("does not treat a longer issue number as a match", () => {
    expect(withClosingLine("Closes #123", "12")).toBe("Closes #123\n\nCloses #12");
  });

  it("requires a title of at most 256 characters and a description", () => {
    expect(pullRequestTextSchema.safeParse({ prTitle: "Add a thing", prDescription: "Why." }).success).toBe(true);
    expect(pullRequestTextSchema.safeParse({ prTitle: "x".repeat(257), prDescription: "Why." }).success).toBe(false);
    expect(pullRequestTextSchema.safeParse({ prTitle: "Add a thing", prDescription: " " }).success).toBe(false);
  });
});

describe("PRD slices", () => {
  it("requires at least one slice with at least one criterion", () => {
    expect(slicesSchema.safeParse({ slices: [] }).success).toBe(false);
    expect(
      slicesSchema.safeParse({ slices: [{ title: "A", whatToBuild: "B", acceptanceCriteria: [] }] }).success,
    ).toBe(false);
  });

  it("renders a sub-issue body with a checklist and no closing keyword", () => {
    const body = renderSubIssueBody("40", {
      title: "Store the thing",
      whatToBuild: "Persist the thing so it survives a restart.",
      acceptanceCriteria: ["Thing is saved", "Thing is loaded on start"],
    });

    expect(body).toBe(
      [
        "## Parent PRD",
        "",
        "#40",
        "",
        "## What to build",
        "",
        "Persist the thing so it survives a restart.",
        "",
        "## Acceptance criteria",
        "",
        "- [ ] Thing is saved",
        "- [ ] Thing is loaded on start",
        "",
      ].join("\n"),
    );
    expect(body).not.toMatch(/closes|fixes|resolves/i);
  });
});

describe("implement-pr output", () => {
  it("defaults every list and accepts loose shapes", () => {
    expect(implementPrOutputSchema.parse({})).toEqual({
      threadReplies: [],
      newInlineComments: [],
      topLevelComments: [],
    });

    const parsed = implementPrOutputSchema.parse({
      threadReplies: [{ id: 5, reply: "Renamed in abc123." }],
      newInlineComments: [{ file: "a.ts", line: 3, comment: "Note this." }],
      topLevelComments: ["All done.", { comment: "One more thing." }],
    });

    expect(parsed.threadReplies).toEqual([{ commentId: 5, body: "Renamed in abc123." }]);
    expect(parsed.newInlineComments).toEqual([{ path: "a.ts", line: 3, side: "RIGHT", body: "Note this." }]);
    expect(parsed.topLevelComments).toEqual([{ body: "All done." }, { body: "One more thing." }]);
  });

  it("drops unknown replies and turns unanchored inline comments into top-level ones", () => {
    const validated = validateImplementPrOutput({
      output: implementPrOutputSchema.parse({
        threadReplies: [
          { commentId: 5, body: "Known." },
          { commentId: 6, body: "Invented." },
        ],
        newInlineComments: [
          { path: "a.ts", line: 3, body: "Anchored." },
          { path: "a.ts", line: 99, body: "Not anchored." },
        ],
        topLevelComments: [{ body: "Summary." }],
      }),
      anchors: new Map([["a.ts", new Set([3])]]),
      knownCommentIds: new Set([5]),
    });

    expect(validated.threadReplies).toEqual([{ commentId: 5, body: "Known." }]);
    expect(validated.newInlineComments).toEqual([{ path: "a.ts", line: 3, side: "RIGHT", body: "Anchored." }]);
    expect(validated.topLevelComments).toEqual([{ body: "Summary." }, { body: "`a.ts:99`: Not anchored." }]);
    expect(validated.droppedReplies).toBe(1);
  });
});
