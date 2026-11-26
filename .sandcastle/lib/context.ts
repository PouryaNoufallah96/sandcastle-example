// The issue and pull-request context a workflow step fetches from GitHub.
//
// The workflow writes JSON into CONTEXT_DIR after keeping only text written by
// the repo's owner, members and collaborators (and the workflows' own bot).
// These helpers validate that JSON and render it as Markdown files the agent
// reads. Context goes to the agent as files, not prompt arguments, so a diff
// or comment containing `{{...}}` can never collide with prompt placeholders.

import { z } from "zod";
import { readContextJson, writeContext } from "./env.ts";

const text = z
  .string()
  .nullish()
  .transform((value) => value ?? "");

const commentSchema = z.object({
  author: text,
  createdAt: text,
  body: text,
});

const subIssueSchema = z.object({
  number: z.number().int(),
  title: text,
  state: text,
});

export const issueSchema = z.object({
  number: z.number().int(),
  title: text,
  body: text,
  comments: z.array(commentSchema).default([]),
  omittedComments: z.number().int().default(0),
  subIssues: z.array(subIssueSchema).default([]),
});
export type Issue = z.infer<typeof issueSchema>;

const reviewThreadSchema = z.object({
  // The id of the thread's first comment. GitHub only accepts replies to that
  // comment, so it is the one id an agent may answer.
  commentId: z.number().int(),
  path: text,
  line: z.number().int().nullish(),
  isOutdated: z.boolean().default(false),
  comments: z.array(z.object({ author: text, body: text })).min(1),
});

export const pullRequestSchema = z.object({
  number: z.number().int(),
  title: text,
  body: text,
  linkedIssue: issueSchema.nullish(),
  issueComments: z.array(commentSchema).default([]),
  reviewSummaries: z
    .array(
      z.object({
        author: text,
        state: text,
        submittedAt: text,
        body: text,
      }),
    )
    .default([]),
  reviewThreads: z.array(reviewThreadSchema).default([]),
});
export type PullRequest = z.infer<typeof pullRequestSchema>;

export const readIssue = (filename: string): Issue =>
  issueSchema.parse(readContextJson(filename));

export const readPullRequest = (filename: string): PullRequest =>
  pullRequestSchema.parse(readContextJson(filename));

const orNone = (value: string): string =>
  value.trim().length > 0 ? value.trim() : "_(empty)_";

export const renderIssue = (issue: Issue): string => {
  const lines = [`# Issue #${issue.number}: ${issue.title}`, "", orNone(issue.body)];

  if (issue.subIssues.length > 0) {
    lines.push("", "## Sub-issues", "");
    for (const sub of issue.subIssues) {
      lines.push(`- #${sub.number} (${sub.state.toLowerCase()}): ${sub.title}`);
    }
  }

  if (issue.comments.length > 0) {
    lines.push("", "## Comments", "");
    for (const comment of issue.comments) {
      lines.push(`### ${comment.author} on ${comment.createdAt}`, "", orNone(comment.body), "");
    }
  }

  if (issue.omittedComments > 0) {
    lines.push(
      "",
      `_${issue.omittedComments} comment(s) from people without write access were left out._`,
    );
  }

  return `${lines.join("\n").trimEnd()}\n`;
};

/** The three places people leave feedback on a pull request. */
export const renderConversation = (pr: PullRequest): string => {
  const lines = [`# Conversation on pull request #${pr.number}: ${pr.title}`, ""];

  lines.push("## Top-level comments", "");
  if (pr.issueComments.length === 0) {
    lines.push("_(none)_", "");
  }
  for (const comment of pr.issueComments) {
    lines.push(`### ${comment.author} on ${comment.createdAt}`, "", orNone(comment.body), "");
  }

  lines.push("## Review summaries", "");
  if (pr.reviewSummaries.length === 0) {
    lines.push("_(none)_", "");
  }
  for (const review of pr.reviewSummaries) {
    lines.push(
      `### ${review.author} (${review.state.toLowerCase()}) on ${review.submittedAt}`,
      "",
      orNone(review.body),
      "",
    );
  }

  lines.push("## Unresolved review threads", "");
  if (pr.reviewThreads.length === 0) {
    lines.push("_(none)_", "");
  }
  for (const thread of pr.reviewThreads) {
    const where = thread.line ? `${thread.path}:${thread.line}` : thread.path;
    lines.push(
      `### Thread on ${where}${thread.isOutdated ? " (outdated)" : ""}, reply with commentId ${thread.commentId}`,
      "",
    );
    for (const comment of thread.comments) {
      lines.push(`**${comment.author}:**`, "", orNone(comment.body), "");
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
};

/** How much feedback there is to act on. */
export const feedbackCount = (pr: PullRequest): number =>
  pr.issueComments.length + pr.reviewSummaries.length + pr.reviewThreads.length;

/** Ids an agent may reply to: one per fetched, unresolved thread. */
export const threadCommentIds = (pr: PullRequest): Set<number> =>
  new Set(pr.reviewThreads.map((thread) => thread.commentId));

/** Write the linked issue, or a note that there is none, and return the path. */
export const writeLinkedIssue = (pr: PullRequest): string =>
  writeContext(
    "issue.md",
    pr.linkedIssue
      ? renderIssue(pr.linkedIssue)
      : "This pull request does not link an issue. Treat its title and description as the specification.\n",
  );
