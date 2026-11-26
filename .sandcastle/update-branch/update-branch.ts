// Bring a pull request's branch up to date with its base branch.
// Started by .github/workflows/agent-update-branch.yml, which pushes the
// result and posts comment.md.
//
// The merge itself is plain git. An agent is started only when the merge
// leaves conflicts.

import * as path from "node:path";
import { z } from "zod";
import { readPullRequest } from "../lib/context.ts";
import { baseRef, errorMessage, fail, required, writeOutput } from "../lib/env.ts";
import { assertOnBranch, git, gitOk, headSha, isAncestor, unresolvedFiles } from "../lib/git.ts";
import { runWithExtraction } from "../run-with-extraction.ts";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");
const BASE_REF = baseRef();
const BASE = `origin/${BASE_REF}`;

const finish = (comment: string, shouldPush: boolean): never => {
  writeOutput("comment.md", `${comment.trim()}\n`);
  writeOutput("should_push.txt", shouldPush ? "true\n" : "false\n");
  process.exit(0);
};

try {
  const pr = readPullRequest("pr.json");
  const baseSha = git(["rev-parse", BASE]).trim();

  if (isAncestor(baseSha, "HEAD")) {
    finish(`\`${BRANCH}\` already contains the latest \`${BASE_REF}\`. Nothing to merge.`, false);
  }

  if (gitOk(["merge", BASE, "--no-edit"])) {
    finish(`Merged \`${BASE_REF}\` into \`${BRANCH}\` with no conflicts.`, true);
  }

  const conflicts = unresolvedFiles();
  if (conflicts.length === 0) {
    fail(`Merging ${BASE_REF} failed for a reason other than conflicts. Check the workflow log.`);
  }

  const before = headSha();
  const output = await runWithExtraction({
    name: `update-branch-#${PR_NUMBER}`,
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      PR_NUMBER,
      PR_TITLE: pr.title,
      BRANCH,
      BASE_REF,
      CONFLICT_FILES: conflicts.map((file) => `- ${file}`).join("\n"),
    },
    extractionFile: path.join(import.meta.dirname, "extraction.md"),
    schema: z.object({ comment: z.string().trim().min(1) }),
  });

  assertOnBranch(BRANCH);

  const stillConflicted = unresolvedFiles();
  if (stillConflicted.length > 0) {
    fail(`The agent left conflicts unresolved in: ${stillConflicted.join(", ")}`);
  }
  if (gitOk(["rev-parse", "-q", "--verify", "MERGE_HEAD"])) {
    fail("The agent resolved the conflicts but did not commit the merge.");
  }
  if (headSha() === before || !isAncestor(baseSha, "HEAD")) {
    fail(`The agent did not produce a merge commit that contains ${BASE_REF}.`);
  }
  if (!isAncestor(before, "HEAD")) {
    fail("The agent rewrote the branch's history instead of committing a merge.");
  }

  finish(output.comment, true);
} catch (error) {
  fail(errorMessage(error));
}
