// Survey the codebase and draft at most one architectural-improvement PRD.
// Started by .github/workflows/architecture-review.yml, which creates the
// issue. The agent only drafts: it commits nothing and creates nothing.

import * as path from "node:path";
import { z } from "zod";
import {
  errorMessage,
  fail,
  readContextJson,
  writeContext,
  writeOutput,
  writeOutputJson,
} from "../lib/env.ts";
import { runWithExtraction } from "../run-with-extraction.ts";

const priorProposalsSchema = z
  .array(
    z.object({
      number: z.number().int(),
      title: z.string(),
      state: z.string(),
    }),
  )
  .default([]);

const architectureReviewOutputSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("proposed"),
    title: z.string().trim().min(1).max(256),
    body: z.string().trim().min(1),
    oneLineSummary: z.string().trim().min(1),
    candidatesConsidered: z.array(z.string().trim().min(1)).min(1),
  }),
  z.object({
    status: z.literal("skipped"),
    reason: z.string().trim().min(1),
  }),
]);

try {
  const prior = priorProposalsSchema.parse(readContextJson("prior_proposals.json"));
  const priorFile = writeContext(
    "prior-proposals.md",
    prior.length === 0
      ? "No architecture-review proposals have been made yet.\n"
      : `${prior.map((p) => `- #${p.number} (${p.state.toLowerCase()}): ${p.title}`).join("\n")}\n`,
  );

  const output = await runWithExtraction({
    name: "architecture-review",
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: { PRIOR_PROPOSALS_FILE: priorFile },
    extractionFile: path.join(import.meta.dirname, "extraction.md"),
    schema: architectureReviewOutputSchema,
  });

  writeOutputJson("architecture_review_output.json", output);
  if (output.status === "proposed") {
    writeOutput("prd_title.txt", `${output.title}\n`);
    writeOutput("prd_body.md", `${output.body}\n`);
    console.log(`Proposed: ${output.oneLineSummary}`);
  } else {
    console.log(`Skipped: ${output.reason}`);
  }
} catch (error) {
  fail(errorMessage(error));
}
