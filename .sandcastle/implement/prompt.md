# Task

Implement issue #{{ISSUE_NUMBER}}: {{ISSUE_TITLE}}

You are on branch `{{BRANCH}}`, created from `{{BASE_REF}}`. Stay on it.

# The issue

The issue, with the maintainers' comments, is in this file. Read it first:

{{ISSUE_FILE}}

The issue is the specification. Where it is ambiguous, take the simplest reading and say which reading you took in a commit message.

# How to work

1. Explore before you edit. Read the code and tests around the change, plus `CLAUDE.md` and `.sandcastle/CODING_STANDARDS.md` if they exist.
2. Work test-first wherever a test can reach the behaviour: write a failing test, make it pass with the smallest correct change, repeat, then tidy up.
3. Do only what the issue asks. Leave unrelated code alone.
4. Before every commit, run `npm run typecheck` and `npm test`, and fix what fails.

# Commits

Commit your work on `{{BRANCH}}` using conventional commit messages (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`). Several small commits are fine.

# Limits

You have no GitHub access in this run. The workflow that started you pushes the branch and opens the pull request.

- Do not push, switch branches, rebase or amend commits that already exist.
- Do not close the issue, edit labels, or create pull requests.
- Do not change files under `.github/workflows/` unless the issue asks for it.

When the work is committed, reply with <promise>COMPLETE</promise>.
