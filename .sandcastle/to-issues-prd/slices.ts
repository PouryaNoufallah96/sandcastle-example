// The slices an agent breaks a PRD into, and the sub-issues they become.

import { z } from "zod";

export const slicesSchema = z.object({
  slices: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        whatToBuild: z.string().trim().min(1),
        acceptanceCriteria: z.array(z.string().trim().min(1)).min(1),
      }),
    )
    .min(1),
});
export type Slices = z.infer<typeof slicesSchema>;

/**
 * The body of one sub-issue. It names its parent but carries no `Closes`
 * line: the implement-prd workflow closes sub-issues, and the merged pull
 * request closes the PRD.
 */
export const renderSubIssueBody = (
  prdNumber: string,
  slice: Slices["slices"][number],
): string =>
  [
    "## Parent PRD",
    "",
    `#${prdNumber}`,
    "",
    "## What to build",
    "",
    slice.whatToBuild,
    "",
    "## Acceptance criteria",
    "",
    ...slice.acceptanceCriteria.map((criterion) => `- [ ] ${criterion}`),
    "",
  ].join("\n");
