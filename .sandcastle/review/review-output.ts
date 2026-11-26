// What the review agent reports, and how it becomes a GitHub review.

import { z } from "zod";
import {
  type InlineComment,
  inlineCommentSchema,
  partitionByAnchor,
  partitionByKnownComment,
  replySchema,
} from "../lib/inline-comment.ts";

export const reviewOutputSchema = z.object({
  summary: z.string().trim().min(1),
  inlineComments: z.array(inlineCommentSchema).default([]),
  replies: z.array(replySchema).default([]),
});
export type ReviewOutput = z.infer<typeof reviewOutputSchema>;

const unanchoredSection = (dropped: InlineComment[]): string =>
  dropped.length === 0
    ? ""
    : [
        "",
        "",
        "**Comments on lines outside this pull request's diff:**",
        "",
        ...dropped.map((c) => `- \`${c.path}:${c.line}\`: ${c.body}`),
      ].join("\n");

/**
 * Build the body for `POST /repos/{owner}/{repo}/pulls/{number}/reviews`.
 *
 * The review is always a COMMENT, never an approval. Inline comments that
 * point outside the diff would make GitHub reject the whole review, so they
 * are moved into the summary instead of being lost.
 */
export const buildReview = (input: {
  output: ReviewOutput;
  commitId: string;
  anchors: Map<string, Set<number>>;
  knownCommentIds: Set<number>;
}) => {
  const { anchored, dropped } = partitionByAnchor(input.output.inlineComments, input.anchors);
  const { known, dropped: droppedReplies } = partitionByKnownComment(
    input.output.replies,
    input.knownCommentIds,
  );

  return {
    payload: {
      commit_id: input.commitId,
      event: "COMMENT" as const,
      body: `${input.output.summary}${unanchoredSection(dropped)}`,
      comments: anchored.map((c) => ({
        path: c.path,
        line: c.line,
        side: "RIGHT" as const,
        body: c.body,
      })),
    },
    replies: known,
    droppedInlineComments: dropped.length,
    droppedReplies: droppedReplies.length,
  };
};
