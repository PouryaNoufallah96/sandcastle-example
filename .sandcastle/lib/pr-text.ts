// The title and description an agent drafts for a pull request.

import { z } from "zod";

export const pullRequestTextSchema = z.object({
  prTitle: z.string().trim().min(1).max(256),
  prDescription: z.string().trim().min(1),
});

/** Make sure merging the pull request closes the issue, whatever the agent wrote. */
export const withClosingLine = (description: string, issueNumber: string): string => {
  const closes = new RegExp(`\\b(closes|fixes|resolves)\\s+#${issueNumber}\\b`, "i");
  return closes.test(description)
    ? description
    : `${description.trimEnd()}\n\nCloses #${issueNumber}`;
};
