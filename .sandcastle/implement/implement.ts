// Implement one standalone issue on a fresh branch.
// Started by .github/workflows/agent-implement.yml, which then pushes the
// branch and opens the pull request.

import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";
import { runOptions } from "../lib/agent.ts";
import { readIssue, renderIssue } from "../lib/context.ts";
import { baseRef, errorMessage, fail, required, writeContext } from "../lib/env.ts";
import { assertOnBranch, commitsAhead } from "../lib/git.ts";

const ISSUE_NUMBER = required("ISSUE_NUMBER");
const ISSUE_TITLE = required("ISSUE_TITLE");
const BRANCH = required("BRANCH");
const BASE = `origin/${baseRef()}`;

try {
  const issueFile = writeContext("issue.md", renderIssue(readIssue("issue.json")));

  await sandcastle.run({
    ...runOptions(`implement-#${ISSUE_NUMBER}`),
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      ISSUE_NUMBER,
      ISSUE_TITLE,
      BRANCH,
      BASE_REF: baseRef(),
      ISSUE_FILE: issueFile,
    },
  });

  assertOnBranch(BRANCH);

  const ahead = commitsAhead(BASE);
  if (!Number.isFinite(ahead) || ahead === 0) {
    fail("The agent finished without making any commits on the branch.");
  }
  console.log(`Implementation produced ${ahead} commit(s).`);
} catch (error) {
  fail(errorMessage(error));
}
