// Draft the title and description of the pull request for a standalone issue.
// Started by .github/workflows/agent-implement.yml after the branch is pushed.

import * as path from "node:path";
import { readIssue, renderIssue } from "../lib/context.ts";
import { baseRef, errorMessage, fail, required, writeContext, writeOutput } from "../lib/env.ts";
import { pullRequestTextSchema, withClosingLine } from "../lib/pr-text.ts";
import { runWithRetry } from "../run-with-retry.ts";

const ISSUE_NUMBER = required("ISSUE_NUMBER");
const ISSUE_TITLE = required("ISSUE_TITLE");

try {
  const issueFile = writeContext("issue.md", renderIssue(readIssue("issue.json")));

  const output = await runWithRetry({
    name: `write-pr-#${ISSUE_NUMBER}`,
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      ISSUE_NUMBER,
      ISSUE_TITLE,
      BASE: `origin/${baseRef()}`,
      ISSUE_FILE: issueFile,
    },
    schema: pullRequestTextSchema,
  });

  writeOutput("pr_title.txt", `${output.prTitle}\n`);
  writeOutput("pr_description.txt", `${withClosingLine(output.prDescription, ISSUE_NUMBER)}\n`);
} catch (error) {
  fail(errorMessage(error));
}
