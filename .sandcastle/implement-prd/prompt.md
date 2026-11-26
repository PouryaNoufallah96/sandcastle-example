# Task

Implement sub-issue #{{SUB_ISSUE_NUMBER}}: {{SUB_ISSUE_TITLE}}

It is one slice of the PRD #{{PRD_NUMBER}}: {{PRD_TITLE}}

You are on branch `{{BRANCH}}`. The branch is shared by every slice of this PRD and may already hold earlier slices' commits. Stay on it and build on top of what is there.

# Material

The sub-issue, which is what you implement:

{{SUB_ISSUE_FILE}}

The PRD, for context only:

{{PRD_FILE}}

Earlier work on this branch:

!`git log --oneline -n 30`

# How to work

1. Read the sub-issue and its acceptance criteria. Then read the code, the earlier commits on this branch, and `CLAUDE.md` and `.sandcastle/CODING_STANDARDS.md` if they exist.
2. Implement this sub-issue only. Other open sub-issues are separate runs; do not start them.
3. If earlier commits already satisfy every acceptance criterion, change nothing and say so. That is a valid outcome.
4. Work test-first wherever a test can reach the behaviour.
5. Before every commit, run `npm run typecheck` and `npm test`, and fix what fails.

# Commits

Use conventional commit messages. End each message body with the line `Part of #{{PRD_NUMBER}}`. Never write `Closes`, `Fixes` or `Resolves` in a commit message: the pull request closes the PRD, and the workflow closes the sub-issue.

# Limits

You have no GitHub access in this run. The workflow pushes the branch and closes the sub-issue.

- Do not push, switch branches, rebase, squash or amend. Only add commits.
- Do not close issues, edit labels, or create pull requests.
- Do not change files under `.github/workflows/` unless the sub-issue asks for it.

When you are finished, reply with <promise>COMPLETE</promise>.
