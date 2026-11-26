// Review a pull request against its issue, improve the code where needed, and
// report a review. Started by .github/workflows/agent-review.yml, which pushes
// any improvement commit, posts the review and marks the pull request ready.

import * as path from "node:path";
import {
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
import { runWithExtraction } from "../run-with-extraction.ts";
import { parseDiffLines } from "./parse-diff-lines.ts";
import { buildReview, reviewOutputSchema } from "./review-output.ts";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");
const BASE = `origin/${baseRef()}`;

try {
  const pr = readPullRequest("pr.json");
  const before = headSha();

  const output = await runWithExtraction({
    name: `review-#${PR_NUMBER}`,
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
    schema: reviewOutputSchema,
  });

  assertOnBranch(BRANCH);
  const after = headSha();
  if (!isAncestor(before, after)) {
    fail("The review agent rewrote the branch's history instead of adding a commit.");
  }

  // Anchors are checked against the diff as it stands after the agent's own
  // commit, because that is the commit the review is attached to.
  const review = buildReview({
    output,
    commitId: after,
    anchors: parseDiffLines(diffAgainst(BASE)),
    knownCommentIds: threadCommentIds(pr),
  });

  writeOutputJson("review_payload.json", review.payload);
  writeOutputJson("replies.json", review.replies);
  writeOutput("summary.md", `${output.summary}\n`);
  writeOutput("verdict.txt", before === after ? "clean\n" : "improved\n");
  writeOutput("has_commits.txt", before === after ? "false\n" : "true\n");

  console.log(
    `Review ready: ${review.payload.comments.length} inline comment(s), ${review.replies.length} reply(ies), ` +
      `${review.droppedInlineComments} comment(s) moved to the summary, ${review.droppedReplies} reply(ies) dropped.`,
  );
} catch (error) {
  fail(errorMessage(error));
}
