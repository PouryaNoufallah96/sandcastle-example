// Draft the title and description of the single pull request that carries a
// whole PRD. Started by .github/workflows/agent-implement-prd.yml the first
// time the PRD's branch has something to open a pull request for.

import * as path from "node:path";
import { readIssue, renderIssue } from "../lib/context.ts";
import { baseRef, errorMessage, fail, required, writeContext, writeOutput } from "../lib/env.ts";
import { pullRequestTextSchema, withClosingLine } from "../lib/pr-text.ts";
import { runWithRetry } from "../run-with-retry.ts";

const PRD_NUMBER = required("PRD_NUMBER");
const PRD_TITLE = required("PRD_TITLE");

try {
  const prdFile = writeContext("prd.md", renderIssue(readIssue("prd.json")));

  const output = await runWithRetry({
    name: `write-prd-pr-#${PRD_NUMBER}`,
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      PRD_NUMBER,
      PRD_TITLE,
      BASE: `origin/${baseRef()}`,
      PRD_FILE: prdFile,
    },
    schema: pullRequestTextSchema,
  });

  writeOutput("pr_title.txt", `${output.prTitle}\n`);
  writeOutput("pr_description.txt", `${withClosingLine(output.prDescription, PRD_NUMBER)}\n`);
} catch (error) {
  fail(errorMessage(error));
}
