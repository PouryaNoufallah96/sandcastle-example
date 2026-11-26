# Task

Write the title and description of the pull request that delivers the whole PRD #{{PRD_NUMBER}}: {{PRD_TITLE}}.

The pull request is opened after the first slice lands and stays open while the remaining sub-issues are implemented on the same branch. Write it for the finished PRD, not for the slice that happens to be done today.

This is a writing task. Change nothing in the repository.

# Material

The PRD and the list of its sub-issues are in this file:

{{PRD_FILE}}

Commits on the branch so far:

!`git log --no-merges --format="- %s" {{BASE}}..HEAD`

# What to write

**Title.** One imperative sentence of at most 70 characters that names what the PRD delivers. No issue number, no trailing full stop.

**Description.** Markdown, for a reviewer who has not read the PRD:

1. What the PRD delivers and why, in a short paragraph.
2. A checklist with one line per sub-issue, written as `- #<number> <title>`, in the order they are listed.
3. How the work is verified.
4. A last line that reads exactly `Closes #{{PRD_NUMBER}}`.

Do not write `Closes` for any sub-issue. The workflow closes those one at a time.

# Output

Reply with a JSON object inside `<output>` tags and nothing after it:

<output>
{"prTitle": "…", "prDescription": "…"}
</output>
