import { describe, expect, it } from "vitest";
import { parseDiffLines } from "./parse-diff-lines.ts";

const lines = (diff: string, path: string): number[] =>
  [...(parseDiffLines(diff).get(path) ?? [])].sort((a, b) => a - b);

describe("parseDiffLines", () => {
  it("collects added and context lines on the new side of a hunk", () => {
    const diff = [
      "diff --git a/src/a.ts b/src/a.ts",
      "index 1111111..2222222 100644",
      "--- a/src/a.ts",
      "+++ b/src/a.ts",
      "@@ -10,4 +10,5 @@ export const a = 1;",
      " context one",
      "-removed",
      "+added one",
      "+added two",
      " context two",
      " context three",
    ].join("\n");

    expect(lines(diff, "src/a.ts")).toEqual([10, 11, 12, 13, 14]);
  });

  it("restarts numbering at each hunk and keeps files apart", () => {
    const diff = [
      "diff --git a/a.ts b/a.ts",
      "--- a/a.ts",
      "+++ b/a.ts",
      "@@ -1,2 +1,2 @@",
      "-old",
      "+new",
      " same",
      "@@ -40,2 +40,3 @@",
      " same",
      "+inserted",
      " same",
      "diff --git a/b.ts b/b.ts",
      "--- a/b.ts",
      "+++ b/b.ts",
      "@@ -5 +5 @@",
      "-x",
      "+y",
    ].join("\n");

    expect(lines(diff, "a.ts")).toEqual([1, 2, 40, 41, 42]);
    expect(lines(diff, "b.ts")).toEqual([5]);
  });

  it("handles a new file and ignores a deleted one", () => {
    const diff = [
      "diff --git a/new.ts b/new.ts",
      "new file mode 100644",
      "--- /dev/null",
      "+++ b/new.ts",
      "@@ -0,0 +1,2 @@",
      "+first",
      "+second",
      "\\ No newline at end of file",
      "diff --git a/gone.ts b/gone.ts",
      "deleted file mode 100644",
      "--- a/gone.ts",
      "+++ /dev/null",
      "@@ -1,2 +0,0 @@",
      "-first",
      "-second",
    ].join("\n");

    const parsed = parseDiffLines(diff);
    expect(lines(diff, "new.ts")).toEqual([1, 2]);
    expect(parsed.has("gone.ts")).toBe(false);
    expect(parsed.has("/dev/null")).toBe(false);
  });

  it("does not mistake an added line that starts with ++ for a file header", () => {
    const diff = [
      "diff --git a/doc.md b/doc.md",
      "--- a/doc.md",
      "+++ b/doc.md",
      "@@ -1 +1,2 @@",
      " title",
      "+++ b/not-a-file.md",
    ].join("\n");

    const parsed = parseDiffLines(diff);
    expect(lines(diff, "doc.md")).toEqual([1, 2]);
    expect(parsed.has("not-a-file.md")).toBe(false);
  });

  it("reads paths with spaces and quoted paths", () => {
    const diff = [
      "diff --git a/my file.ts b/my file.ts",
      "--- a/my file.ts\t",
      "+++ b/my file.ts\t",
      "@@ -1 +1 @@",
      "-a",
      "+b",
      'diff --git "a/odd.ts" "b/odd.ts"',
      '--- "a/odd.ts"',
      '+++ "b/odd.ts"',
      "@@ -3 +3 @@",
      "-a",
      "+b",
    ].join("\n");

    expect(lines(diff, "my file.ts")).toEqual([1]);
    expect(lines(diff, "odd.ts")).toEqual([3]);
  });

  it("returns nothing for an empty diff", () => {
    expect(parseDiffLines("").size).toBe(0);
  });
});
