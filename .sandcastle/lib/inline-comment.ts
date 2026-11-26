// Schemas for the comments an agent asks the workflow to post.
//
// Models drift on field names, so these accept a few aliases and coerce them
// into one shape before validating.

import { z } from "zod";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** "42", "42-48" and 42 all mean line 42. */
const leadingInteger = (value: unknown): unknown => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const match = /^\s*(\d+)/.exec(value);
    return match ? Number(match[1]) : value;
  }
  return value;
};

const normalizeInlineComment = (value: unknown): unknown => {
  if (!isRecord(value)) return value;
  return {
    path: value.path ?? value.file,
    line: leadingInteger(value.line ?? value.lineRange),
    side: value.side ?? "RIGHT",
    body: value.body ?? value.comment,
  };
};

export const inlineCommentSchema = z.preprocess(
  normalizeInlineComment,
  z.object({
    path: z.string().min(1),
    line: z.number().int().positive(),
    side: z.enum(["LEFT", "RIGHT"]),
    body: z.string().min(1),
  }),
);
export type InlineComment = z.infer<typeof inlineCommentSchema>;

const normalizeReply = (value: unknown): unknown => {
  if (!isRecord(value)) return value;
  return {
    commentId: leadingInteger(value.commentId ?? value.id),
    body: value.body ?? value.comment ?? value.reply,
  };
};

export const replySchema = z.preprocess(
  normalizeReply,
  z.object({
    commentId: z.number().int().positive(),
    body: z.string().min(1),
  }),
);
export type Reply = z.infer<typeof replySchema>;

/**
 * Keep only comments GitHub will accept: ones anchored to a line that is part
 * of the pull request's diff. `anchors` maps a path to its commentable lines.
 */
export const partitionByAnchor = (
  comments: InlineComment[],
  anchors: Map<string, Set<number>>,
): { anchored: InlineComment[]; dropped: InlineComment[] } => {
  const anchored: InlineComment[] = [];
  const dropped: InlineComment[] = [];
  for (const comment of comments) {
    const valid = comment.side === "RIGHT" && anchors.get(comment.path)?.has(comment.line);
    (valid ? anchored : dropped).push(comment);
  }
  return { anchored, dropped };
};

/** Keep only replies to comments that were actually shown to the agent. */
export const partitionByKnownComment = (
  replies: Reply[],
  knownIds: Set<number>,
): { known: Reply[]; dropped: Reply[] } => {
  const known: Reply[] = [];
  const dropped: Reply[] = [];
  for (const reply of replies) {
    (knownIds.has(reply.commentId) ? known : dropped).push(reply);
  }
  return { known, dropped };
};
