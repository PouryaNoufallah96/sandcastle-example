# Task

Write the title and description of the pull request that delivers issue #{{ISSUE_NUMBER}}: {{ISSUE_TITLE}}.

This is a writing task. Change nothing in the repository.

# Material

The issue is in this file:

{{ISSUE_FILE}}

Commits on the branch:

!`git log --no-merges --format="- %s" {{BASE}}..HEAD`

Files changed:

!`git diff --stat {{BASE}}...HEAD`

Read the changes themselves with `git diff {{BASE}}...HEAD` before you write.

# What to write

**Title.** One imperative sentence of at most 70 characters that says what the change does. No issue number, no trailing full stop.

**Description.** Markdown, for a reviewer who has not read the issue:

1. What changed and why, in a short paragraph.
2. How it was verified: the tests added or run.
3. Anything the reviewer should look at closely, or anything left out on purpose. Leave this out if there is nothing.
4. A last line that reads exactly `Closes #{{ISSUE_NUMBER}}`.

Describe what the diff does. Do not describe work that is not in it.

# Output

Reply with a JSON object inside `<output>` tags and nothing after it:

<output>
{"prTitle": "…", "prDescription": "…"}
</output>
