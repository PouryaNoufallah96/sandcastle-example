// What the implement-pr agent reports: the comments it wants posted after
// acting on a pull request's feedback.

import { z } from "zod";
import {
  inlineCommentSchema,
  partitionByAnchor,
  partitionByKnownComment,
  replySchema,
} from "../lib/inline-comment.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A top-level comment may arrive as `{ body }`, `{ comment }` or a bare string. */
const topLevelCommentSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") return { body: value };
    if (isRecord(value)) return { body: value.body ?? value.comment };
    return value;
  },
  z.object({ body: z.string().trim().min(1) }),
);

export const implementPrOutputSchema = z.object({
  threadReplies: z.array(replySchema).default([]),
  newInlineComments: z.array(inlineCommentSchema).default([]),
  topLevelComments: z.array(topLevelCommentSchema).default([]),
});
export type ImplementPrOutput = z.infer<typeof implementPrOutputSchema>;

/** Drop replies to unknown comments and inline comments outside the diff. */
export const validateImplementPrOutput = (input: {
  output: ImplementPrOutput;
  anchors: Map<string, Set<number>>;
  knownCommentIds: Set<number>;
}) => {
  const replies = partitionByKnownComment(input.output.threadReplies, input.knownCommentIds);
  const inline = partitionByAnchor(input.output.newInlineComments, input.anchors);

  // An inline comment that cannot be anchored still has something to say, so
  // it is posted as a top-level comment instead.
  const rescued = inline.dropped.map((c) => ({ body: `\`${c.path}:${c.line}\`: ${c.body}` }));

  return {
    threadReplies: replies.known,
    newInlineComments: inline.anchored,
    topLevelComments: [...input.output.topLevelComments, ...rescued],
    droppedReplies: replies.dropped.length,
  };
};
