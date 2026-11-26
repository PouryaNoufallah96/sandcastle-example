# Task

Act on the feedback on pull request #{{PR_NUMBER}}: {{PR_TITLE}}

You are on its branch, `{{BRANCH}}`. Reviewers have left comments. Make the changes they call for and answer where an answer helps. This is not a fresh review: work from the conversation, and do not go looking for new problems.

# Material

- The conversation, which is your to-do list: {{CONVERSATION_FILE}}
- The issue the pull request delivers: {{ISSUE_FILE}}
- The current diff: {{DIFF_FILE}}

Commits on the branch:

!`git log --no-merges --oneline {{BASE}}..HEAD`

Also read `CLAUDE.md` and `.sandcastle/CODING_STANDARDS.md` if they exist.

# How to work

Go through every top-level comment, review summary and unresolved thread, and sort each into one of three kinds:

1. **Needs a change.** Make it. If the request is wrong or would break the issue's requirements, do not make it; explain why in a reply instead.
2. **Needs an answer.** A question, or a point you are declining. Note the answer for your reply.
3. **Needs neither.** Praise, context, or something already dealt with. Leave it alone and do not reply.

Then:

- Work test-first where the feedback is about behaviour.
- Run `npm run typecheck` and `npm test` before you commit, and fix what fails.
- Commit with conventional commit messages that say which feedback each commit answers.

You cannot resolve a review thread. Only its author can.

# Limits

You have no GitHub access in this run. The workflow pushes your commits and posts your replies.

- Do not push, switch branches, rebase, squash or amend existing commits.
- Do not post comments, edit labels or change the pull request yourself.

Do not write your replies up yet. When the work is done, give a short plain-text account of what you changed and what you decided not to change. You will be asked for the structured replies next.
