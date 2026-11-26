// How every CI runner script starts Claude Code through Sandcastle.

import * as sandcastle from "@ai-hero/sandcastle";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";
import { required } from "./env.ts";

/** The one place the CI workflows' model is set. */
export const MODEL = "claude-opus-5-5";

const GITHUB_TOKEN_VARS = [
  "GH_TOKEN",
  "GITHUB_TOKEN",
  "AGENT_PAT",
  "GH_ENTERPRISE_TOKEN",
  "GITHUB_ENTERPRISE_TOKEN",
];

/**
 * Options common to every run.
 *
 * On a GitHub Actions runner the VM is the isolation boundary, so the agent
 * runs with noSandbox(). That provider hands the agent this process's whole
 * environment, so any GitHub token is removed first: the workflow owns every
 * push, label and comment, and the agent only commits locally and writes
 * files. The workflows already keep those tokens out of this step; deleting
 * them here is a second line of defence, not a guarantee.
 */
export const runOptions = (name: string) => {
  for (const key of GITHUB_TOKEN_VARS) {
    delete process.env[key];
  }
  return {
    name,
    agent: sandcastle.claudeCode(MODEL, {
      env: { CLAUDE_CODE_OAUTH_TOKEN: required("CLAUDE_CODE_OAUTH_TOKEN") },
    }),
    sandbox: noSandbox(),
    logging: { type: "stdout" as const },
  };
};
