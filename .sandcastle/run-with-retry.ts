// Single-pass structured output, for tasks with no side effects where the
// output is the work: drafting a pull-request description, slicing a PRD.
//
// The agent answers inside <output> tags. If the answer is missing or does not
// match the schema, Sandcastle resumes the same session and asks it to emit a
// corrected answer, so nothing is redone.

import * as sandcastle from "@ai-hero/sandcastle";
import type { z } from "zod";
import { runOptions } from "./lib/agent.ts";

export const OUTPUT_TAG = "output";
export const DEFAULT_MAX_RETRIES = 2;

export const runWithRetry = async <Schema extends z.ZodType>(options: {
  name: string;
  promptFile: string;
  promptArgs?: Record<string, string>;
  schema: Schema;
  maxRetries?: number;
}): Promise<z.output<Schema>> => {
  const result = await sandcastle.run({
    ...runOptions(options.name),
    promptFile: options.promptFile,
    promptArgs: options.promptArgs,
    output: sandcastle.Output.object({
      tag: OUTPUT_TAG,
      schema: options.schema,
      maxRetries: options.maxRetries ?? DEFAULT_MAX_RETRIES,
    }),
  });
  return options.schema.parse(result.output);
};
