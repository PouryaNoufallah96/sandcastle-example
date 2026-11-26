import { describe, expect, it } from "vitest";
import {
  feedbackCount,
  issueSchema,
  pullRequestSchema,
  renderConversation,
  renderIssue,
  threadCommentIds,
} from "./context.ts";

describe("issue context", () => {
  it("tolerates the nulls GitHub returns for empty fields", () => {
    const issue = issueSchema.parse({ number: 7, title: "Add a thing", body: null });

    expect(issue.body).toBe("");
    expect(issue.comments).toEqual([]);
    expect(renderIssue(issue)).toBe("# Issue #7: Add a thing\n\n_(empty)_\n");
  });

  it("renders the body, sub-issues, comments and the omitted-comment note", () => {
    const rendered = renderIssue(
      issueSchema.parse({
        number: 7,
        title: "Add a thing",
        body: "Do it like {{THIS}}.",
        subIssues: [{ number: 8, title: "First slice", state: "OPEN" }],
        comments: [{ author: "owner", createdAt: "2026-11-01T00:00:00Z", body: "Also handle X." }],
        omittedComments: 2,
      }),
    );

    expect(rendered).toContain("Do it like {{THIS}}.");
    expect(rendered).toContain("- #8 (open): First slice");
    expect(rendered).toContain("### owner on 2026-11-01T00:00:00Z");
    expect(rendered).toContain("Also handle X.");
    expect(rendered).toContain("2 comment(s) from people without write access were left out.");
  });
});

describe("pull request context", () => {
  const pr = pullRequestSchema.parse({
    number: 3,
    title: "Add a thing",
    body: "Closes #7",
    issueComments: [{ author: "owner", createdAt: "2026-11-02", body: "Please rename foo." }],
    reviewSummaries: [
      { author: "github-actions", state: "COMMENTED", submittedAt: "2026-11-03", body: "One concern." },
    ],
    reviewThreads: [
      {
        commentId: 101,
        path: "src/a.ts",
        line: 12,
        isOutdated: true,
        comments: [
          { author: "owner", body: "Why not a map?" },
          { author: "github-actions", body: "Because order matters." },
        ],
      },
    ],
  });

  it("counts every kind of feedback", () => {
    expect(feedbackCount(pr)).toBe(3);
    expect(feedbackCount(pullRequestSchema.parse({ number: 3, title: "t", body: "" }))).toBe(0);
  });

  it("lists one reply target per unresolved thread", () => {
    expect([...threadCommentIds(pr)]).toEqual([101]);
  });

  it("renders all three surfaces with the ids an agent replies to", () => {
    const rendered = renderConversation(pr);

    expect(rendered).toContain("Please rename foo.");
    expect(rendered).toContain("### github-actions (commented) on 2026-11-03");
    expect(rendered).toContain("### Thread on src/a.ts:12 (outdated), reply with commentId 101");
    expect(rendered).toContain("**owner:**");
    expect(rendered).toContain("Because order matters.");
  });

  it("says so when a surface is empty", () => {
    const rendered = renderConversation(pullRequestSchema.parse({ number: 3, title: "t", body: "" }));
    expect(rendered.match(/_\(none\)_/g)).toHaveLength(3);
  });

  it("rejects a thread with no comments", () => {
    const result = pullRequestSchema.safeParse({
      number: 3,
      title: "t",
      body: "",
      reviewThreads: [{ commentId: 1, path: "a.ts", line: 1, comments: [] }],
    });
    expect(result.success).toBe(false);
  });
});
