// Runs on a GitHub Actions runner, started by .github/workflows/agent-implement.yml.
// The runner VM is the isolation boundary, so the agent runs with noSandbox().
// Adapted from mattpocock/sandcastle's .sandcastle/agent-workflows/implement.

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";

const outputDir = process.env.OUTPUT_DIR ?? "/tmp";

const required = (name: string): string => {
  const value = process.env[name];
  if (value === undefined || value === "") {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
  return value;
};

// The workflow's "Mark blocked on failure" step posts this file's contents
// as a comment on the issue.
const fail = (message: string): never => {
  console.error(`\nFAILED: ${message}`);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "failure_reason.txt"), message);
  process.exit(1);
};

const exec = (file: string, args: string[]): string =>
  execFileSync(file, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

const ISSUE_NUMBER = required("ISSUE_NUMBER");
const ISSUE_TITLE = required("ISSUE_TITLE");
const BRANCH = required("BRANCH");
const CLAUDE_CODE_OAUTH_TOKEN = required("CLAUDE_CODE_OAUTH_TOKEN");

try {
  let issueContext = `Issue #${ISSUE_NUMBER}: ${ISSUE_TITLE}`;
  try {
    issueContext =
      exec("gh", ["issue", "view", ISSUE_NUMBER, "--comments"]) || issueContext;
  } catch {
    // Fall back to the title alone.
  }

  const result = await sandcastle.run({
    name: `implement-#${ISSUE_NUMBER}`,
    agent: sandcastle.claudeCode("claude-opus-5-5", {
      env: { CLAUDE_CODE_OAUTH_TOKEN },
    }),
    sandbox: noSandbox(),
    logging: { type: "stdout" },
    promptFile: path.join(import.meta.dirname, "prompt.md"),
    promptArgs: {
      ISSUE_NUMBER,
      ISSUE_TITLE,
      BRANCH,
      ISSUE_CONTEXT: issueContext,
    },
  });

  const commitsAhead = Number(
    exec("git", ["rev-list", "--count", "main..HEAD"]).trim(),
  );
  if (!Number.isFinite(commitsAhead) || commitsAhead === 0) {
    fail("Agent finished but no commits were made on the branch.");
  }

  console.log(`Implementation produced ${commitsAhead} commit(s).`);
  console.log(`Commits this run: ${result.commits.length}.`);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
