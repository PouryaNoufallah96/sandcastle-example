// Inputs and outputs shared by every agent runner script.
//
// The contract with the GitHub Actions workflows:
//   - inputs arrive as env vars, plus JSON files in CONTEXT_DIR that a
//     workflow step fetched from GitHub;
//   - results leave as files in OUTPUT_DIR, which later workflow steps read.
// Runner scripts never talk to GitHub themselves.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

export const outputDir = (): string => process.env.OUTPUT_DIR ?? os.tmpdir();

export const contextDir = (): string => process.env.CONTEXT_DIR ?? os.tmpdir();

/** The branch pull requests target. Workflows pass BASE_REF for PR runs. */
export const baseRef = (): string => process.env.BASE_REF || "main";

export const required = (name: string): string => {
  const value = process.env[name];
  if (value === undefined || value === "") {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
  return value;
};

export const writeOutput = (filename: string, content: string): string => {
  fs.mkdirSync(outputDir(), { recursive: true });
  const file = path.join(outputDir(), filename);
  fs.writeFileSync(file, content);
  return file;
};

export const writeOutputJson = (filename: string, value: unknown): string =>
  writeOutput(filename, `${JSON.stringify(value, null, 2)}\n`);

/** Write a file for the agent to read and return its absolute path. */
export const writeContext = (filename: string, content: string): string => {
  fs.mkdirSync(contextDir(), { recursive: true });
  const file = path.join(contextDir(), filename);
  fs.writeFileSync(file, content);
  return file;
};

export const readContextJson = (filename: string): unknown => {
  const file = path.join(contextDir(), filename);
  if (!fs.existsSync(file)) {
    throw new Error(`Context file not found: ${file}`);
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
};

/**
 * Stop the run. The workflow's "Mark blocked" step posts failure_reason.txt
 * as a comment on the issue or pull request.
 */
export const fail = (message: string): never => {
  console.error(`\nFAILED: ${message}`);
  writeOutput("failure_reason.txt", message);
  process.exit(1);
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);
