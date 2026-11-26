// Local git helpers. Nothing here touches the network: the workflow's
// checkout step has already fetched every branch.

import { execFileSync } from "node:child_process";

export const git = (args: string[]): string =>
  execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });

/** Run git and report whether it exited 0, without throwing. */
export const gitOk = (args: string[]): boolean => {
  try {
    execFileSync("git", args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

export const headSha = (): string => git(["rev-parse", "HEAD"]).trim();

export const currentBranch = (): string =>
  git(["rev-parse", "--abbrev-ref", "HEAD"]).trim();

export const commitsAhead = (base: string): number =>
  Number(git(["rev-list", "--count", `${base}..HEAD`]).trim());

/** The diff a reviewer sees on the pull request: changes since the merge base. */
export const diffAgainst = (base: string): string =>
  git(["diff", `${base}...HEAD`]);

export const isAncestor = (ancestor: string, descendant: string): boolean =>
  gitOk(["merge-base", "--is-ancestor", ancestor, descendant]);

export const unresolvedFiles = (): string[] =>
  git(["diff", "--name-only", "--diff-filter=U"])
    .split("\n")
    .filter((line) => line.length > 0);

/**
 * Agents are told to stay on the branch the workflow checked out. The
 * workflow pushes that branch by name, so a switched branch must fail loudly.
 */
export const assertOnBranch = (branch: string): void => {
  const actual = currentBranch();
  if (actual !== branch) {
    throw new Error(
      `Expected to be on branch ${branch} after the agent ran, but HEAD is on ${actual}.`,
    );
  }
};
