import { describe, expect, it } from "vitest";
import { buildReview, reviewOutputSchema } from "./review-output.ts";

describe("reviewOutputSchema", () => {
  it("accepts the documented shape", () => {
    const parsed = reviewOutputSchema.parse({
      summary: "Looks right.",
      inlineComments: [{ path: "src/a.ts", line: 12, body: "Consider a guard." }],
      replies: [{ commentId: 99, body: "Renamed." }],
    });

    expect(parsed.inlineComments).toEqual([
      { path: "src/a.ts", line: 12, side: "RIGHT", body: "Consider a guard." },
    ]);
    expect(parsed.replies).toEqual([{ commentId: 99, body: "Renamed." }]);
  });

  it("coerces the aliases models tend to use", () => {
    const parsed = reviewOutputSchema.parse({
      summary: "Fine.",
      inlineComments: [{ file: "src/a.ts", lineRange: "12-18", comment: "Too long." }],
      replies: [{ commentId: "99", body: "Done." }],
    });

    expect(parsed.inlineComments[0]).toEqual({
      path: "src/a.ts",
      line: 12,
      side: "RIGHT",
      body: "Too long.",
    });
    expect(parsed.replies[0]?.commentId).toBe(99);
  });

  it("defaults missing lists and rejects an empty summary", () => {
    expect(reviewOutputSchema.parse({ summary: "Clean." })).toEqual({
      summary: "Clean.",
      inlineComments: [],
      replies: [],
    });
    expect(reviewOutputSchema.safeParse({ summary: "  " }).success).toBe(false);
    expect(
      reviewOutputSchema.safeParse({ summary: "x", inlineComments: [{ path: "a.ts", body: "no line" }] })
        .success,
    ).toBe(false);
  });

  it("is stable when its own output is parsed again", () => {
    const once = reviewOutputSchema.parse({
      summary: "Fine.",
      inlineComments: [{ file: "a.ts", line: "7", comment: "Hm." }],
    });
    expect(reviewOutputSchema.parse(once)).toEqual(once);
  });
});

describe("buildReview", () => {
  const anchors = new Map([["src/a.ts", new Set([10, 11, 12])]]);

  it("keeps anchored comments inline and moves the rest into the summary", () => {
    const review = buildReview({
      output: reviewOutputSchema.parse({
        summary: "Mostly good.",
        inlineComments: [
          { path: "src/a.ts", line: 11, body: "On the diff." },
          { path: "src/a.ts", line: 400, body: "Off the diff." },
          { path: "src/missing.ts", line: 1, body: "Wrong file." },
        ],
        replies: [
          { commentId: 5, body: "Known thread." },
          { commentId: 6, body: "Invented thread." },
        ],
      }),
      commitId: "abc123",
      anchors,
      knownCommentIds: new Set([5]),
    });

    expect(review.payload.commit_id).toBe("abc123");
    expect(review.payload.event).toBe("COMMENT");
    expect(review.payload.comments).toEqual([
      { path: "src/a.ts", line: 11, side: "RIGHT", body: "On the diff." },
    ]);
    expect(review.payload.body).toContain("Mostly good.");
    expect(review.payload.body).toContain("`src/a.ts:400`: Off the diff.");
    expect(review.payload.body).toContain("`src/missing.ts:1`: Wrong file.");
    expect(review.replies).toEqual([{ commentId: 5, body: "Known thread." }]);
    expect(review.droppedInlineComments).toBe(2);
    expect(review.droppedReplies).toBe(1);
  });

  it("leaves a clean summary untouched", () => {
    const review = buildReview({
      output: reviewOutputSchema.parse({ summary: "Clean." }),
      commitId: "abc123",
      anchors,
      knownCommentIds: new Set(),
    });

    expect(review.payload.body).toBe("Clean.");
    expect(review.payload.comments).toEqual([]);
  });
});
