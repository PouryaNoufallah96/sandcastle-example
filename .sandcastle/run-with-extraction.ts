// Two-pass structured output, for tasks with side effects that must not be
// repeated: commits, conflict resolutions, long explorations.
//
//   1. Produce: run the work prompt with no output schema, so a malformed
//      answer cannot fail a run that has already committed.
//   2. Extract: resume that same session with a short "emit <output> now,
//      change nothing" prompt and the schema, retrying on a bad answer.

import * as fs from "node:fs";
import * as sandcastle from "@ai-hero/sandcastle";
import type { z } from "zod";
import { runOptions } from "./lib/agent.ts";
import { DEFAULT_MAX_RETRIES, OUTPUT_TAG } from "./run-with-retry.ts";

export const runWithExtraction = async <Schema extends z.ZodType>(options: {
  name: string;
  promptFile: string;
  promptArgs?: Record<string, string>;
  /** Prompt for the second pass. Sent as written, so it has no {{KEY}} placeholders. */
  extractionFile: string;
  schema: Schema;
  maxRetries?: number;
}): Promise<z.output<Schema>> => {
  const base = runOptions(options.name);

  const produced = await sandcastle.run({
    ...base,
    promptFile: options.promptFile,
    promptArgs: options.promptArgs,
  });

  if (!produced.resume) {
    throw new Error(
      "The work finished, but its session could not be resumed to collect structured output.",
    );
  }

  const extractionPrompt = fs.readFileSync(options.extractionFile, "utf8");
  if (!extractionPrompt.includes(`<${OUTPUT_TAG}>`)) {
    throw new Error(`${options.extractionFile} must mention the <${OUTPUT_TAG}> tag.`);
  }

  const extracted = await produced.resume(extractionPrompt, {
    name: `${options.name}-extract`,
    logging: base.logging,
    output: sandcastle.Output.object({
      tag: OUTPUT_TAG,
      schema: options.schema,
      maxRetries: options.maxRetries ?? DEFAULT_MAX_RETRIES,
    }),
  });

  // resume() is typed without `output`; it is present because one was requested.
  return options.schema.parse((extracted as { output?: unknown }).output);
};
