// Implement one sub-issue of a PRD on the PRD's shared branch.
// Started by .github/workflows/agent-implement-prd.yml, which pushes the
// branch, closes the sub-issue and chains to the next one.

import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";
import { runOptions } from "../lib/agent.ts";
import { readIssue, renderIssue } from "../lib/context.ts";
import { errorMessage, fail, required, writeContext } from "../lib/env.ts";
import { assertOnBranch, headSha, isAncestor } from "../lib/git.ts";

const PRD_NUMBER = required("PRD_NUMBER");
const PRD_TITLE = required("PRD_TITLE");
const SUB_ISSUE_NUMBER = required("SUB_ISSUE_NUMBER");
const SUB_ISSUE_TITLE = required("SUB_ISSUE_TITLE");
const BRANCH = required("BRANCH");

try {
  const prdFile = writeContext("prd.md", renderIssue(readIssue("prd.json")));
  const subIssueFile = writeContext("sub-issue.md", renderIssue(readIssue("sub-issue.json")));
  const before = headSha();

  await sandcastle.run({
    ...runOptions(`implement-prd-#${PRD_NUMBER}-sub-#${SUB_ISSUE_NUMBER}`),
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      PRD_NUMBER,
      PRD_TITLE,
      SUB_ISSUE_NUMBER,
      SUB_ISSUE_TITLE,
      BRANCH,
      PRD_FILE: prdFile,
      SUB_ISSUE_FILE: subIssueFile,
    },
  });

  assertOnBranch(BRANCH);

  // The branch carries earlier sub-issues' work and is pushed without force,
  // so the agent must only ever add commits on top of it.
  if (!isAncestor(before, headSha())) {
    fail("The agent rewrote the branch's existing history instead of adding commits to it.");
  }

  // No commit check here: a sub-issue can already be satisfied by earlier
  // work, and the chain must still move on.
  console.log(
    before === headSha()
      ? "No new commits: the sub-issue was already satisfied."
      : `Branch advanced from ${before.slice(0, 7)} to ${headSha().slice(0, 7)}.`,
  );
} catch (error) {
  fail(errorMessage(error));
}
