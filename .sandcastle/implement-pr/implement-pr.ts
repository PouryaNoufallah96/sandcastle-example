// Act on the unresolved feedback on a pull request.
// Started by .github/workflows/agent-implement-pr.yml, which pushes any new
// commits and posts the replies and comments this script writes out.

import * as path from "node:path";
import {
  feedbackCount,
  readPullRequest,
  renderConversation,
  threadCommentIds,
  writeLinkedIssue,
} from "../lib/context.ts";
import {
  baseRef,
  errorMessage,
  fail,
  required,
  writeContext,
  writeOutput,
  writeOutputJson,
} from "../lib/env.ts";
import { assertOnBranch, diffAgainst, headSha, isAncestor } from "../lib/git.ts";
import { parseDiffLines } from "../review/parse-diff-lines.ts";
import { runWithExtraction } from "../run-with-extraction.ts";
import { implementPrOutputSchema, validateImplementPrOutput } from "./implement-pr-output.ts";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");
const BASE = `origin/${baseRef()}`;

const writeResults = (results: {
  commitId: string;
  hasCommits: boolean;
  threadReplies: unknown[];
  newInlineComments: unknown[];
  topLevelComments: unknown[];
}): void => {
  writeOutput("has_commits.txt", results.hasCommits ? "true\n" : "false\n");
  writeOutput("commit_id.txt", `${results.commitId}\n`);
  writeOutputJson("implement_thread_replies.json", results.threadReplies);
  writeOutputJson("implement_new_inline_comments.json", results.newInlineComments);
  writeOutputJson("implement_top_level_comments.json", results.topLevelComments);
};

try {
  const pr = readPullRequest("pr.json");
  const before = headSha();

  if (feedbackCount(pr) === 0) {
    // Nothing to read, so do not spend an agent run on it.
    writeResults({
      commitId: before,
      hasCommits: false,
      threadReplies: [],
      newInlineComments: [],
      topLevelComments: [
        {
          body: "`agent:implement` found nothing to act on: this pull request has no comments, review summaries or unresolved review threads from maintainers.",
        },
      ],
    });
    console.log("No feedback to act on; skipped the agent.");
    process.exit(0);
  }

  const output = await runWithExtraction({
    name: `implement-pr-#${PR_NUMBER}`,
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      PR_NUMBER,
      PR_TITLE: pr.title,
      BRANCH,
      BASE,
      ISSUE_FILE: writeLinkedIssue(pr),
      CONVERSATION_FILE: writeContext("conversation.md", renderConversation(pr)),
      DIFF_FILE: writeContext("diff.patch", diffAgainst(BASE)),
    },
    extractionFile: path.join(import.meta.dirname, "extraction.md"),
    schema: implementPrOutputSchema,
  });

  assertOnBranch(BRANCH);
  const after = headSha();
  if (!isAncestor(before, after)) {
    fail("The agent rewrote the branch's history instead of adding commits.");
  }

  const validated = validateImplementPrOutput({
    output,
    anchors: parseDiffLines(diffAgainst(BASE)),
    knownCommentIds: threadCommentIds(pr),
  });

  const hasCommits = before !== after;
  const said =
    validated.threadReplies.length +
    validated.newInlineComments.length +
    validated.topLevelComments.length;
  if (!hasCommits && said === 0) {
    fail("The agent made no commits and had nothing to say, so nothing happened.");
  }

  writeResults({ commitId: after, hasCommits, ...validated });
  console.log(
    `Done: ${hasCommits ? "new commits" : "no commits"}, ${validated.threadReplies.length} reply(ies), ` +
      `${validated.newInlineComments.length} inline comment(s), ${validated.topLevelComments.length} top-level comment(s), ` +
      `${validated.droppedReplies} reply(ies) dropped.`,
  );
} catch (error) {
  fail(errorMessage(error));
}
