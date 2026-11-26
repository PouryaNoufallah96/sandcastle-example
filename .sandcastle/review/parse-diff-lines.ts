// Which lines of a pull request can carry an inline comment.
//
// GitHub rejects a whole review if one comment points at a line outside the
// diff, and agents sometimes invent anchors. This parses a unified diff into
// the lines that exist on the new side of each file (added and context lines).

const HUNK_HEADER = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/;

/** `+++ b/src/a.ts` -> `src/a.ts`; `+++ /dev/null` -> undefined (deleted file). */
const newPath = (line: string): string | undefined => {
  let target = line.slice("+++ ".length);
  // git appends a tab after paths that contain spaces.
  const tab = target.indexOf("\t");
  if (tab !== -1) target = target.slice(0, tab);
  // Paths with unusual characters are wrapped in double quotes.
  if (target.startsWith('"') && target.endsWith('"')) {
    target = target.slice(1, -1);
  }
  if (target === "/dev/null") return undefined;
  return target.startsWith("b/") ? target.slice(2) : target;
};

export const parseDiffLines = (diff: string): Map<string, Set<number>> => {
  const files = new Map<string, Set<number>>();
  let current: Set<number> | undefined;
  let lineNumber = 0;
  let inHunk = false;

  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) {
      current = undefined;
      inHunk = false;
      continue;
    }

    if (!inHunk && line.startsWith("+++ ")) {
      const path = newPath(line);
      current = path === undefined ? undefined : new Set<number>();
      if (path !== undefined && current) files.set(path, current);
      continue;
    }

    const hunk = HUNK_HEADER.exec(line);
    if (hunk) {
      lineNumber = Number(hunk[1]);
      inHunk = true;
      continue;
    }

    if (!inHunk || !current) continue;

    if (line.startsWith("+") || line.startsWith(" ")) {
      current.add(lineNumber);
      lineNumber += 1;
    }
    // "-" lines exist only on the old side; "\ No newline" is not a line.
  }

  return files;
};
