// Break a PRD into an ordered list of sub-issues.
// Started by .github/workflows/agent-to-issues-prd.yml, which creates the
// issues from slices.json and attaches them to the PRD. The agent only drafts.

import * as path from "node:path";
import { readIssue, renderIssue } from "../lib/context.ts";
import { errorMessage, fail, required, writeContext, writeOutputJson } from "../lib/env.ts";
import { runWithRetry } from "../run-with-retry.ts";
import { renderSubIssueBody, slicesSchema } from "./slices.ts";

const PRD_NUMBER = required("PRD_NUMBER");
const PRD_TITLE = required("PRD_TITLE");

try {
  const prdFile = writeContext("prd.md", renderIssue(readIssue("prd.json")));

  const output = await runWithRetry({
    name: `to-issues-prd-#${PRD_NUMBER}`,
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: { PRD_NUMBER, PRD_TITLE, PRD_FILE: prdFile },
    schema: slicesSchema,
  });

  // List order is execution order: the implement-prd workflow works through
  // the PRD's sub-issues from the top.
  writeOutputJson(
    "slices.json",
    output.slices.map((slice) => ({
      title: slice.title,
      body: renderSubIssueBody(PRD_NUMBER, slice),
    })),
  );
  console.log(`Drafted ${output.slices.length} slice(s).`);
} catch (error) {
  fail(errorMessage(error));
}
