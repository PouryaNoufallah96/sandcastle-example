# Task

Review pull request #{{PR_NUMBER}}: {{PR_TITLE}}

You are on its branch, `{{BRANCH}}`. Review the change against its specification and the project's standards, and improve the code yourself where it falls short. You are a reviewer who fixes things, not one who only leaves notes.

# Material

Read all three before you judge anything.

- The specification, which is the linked issue: {{ISSUE_FILE}}
- The conversation so far, including unresolved review threads: {{CONVERSATION_FILE}}
- The diff under review: {{DIFF_FILE}}

Commits on the branch:

!`git log --no-merges --oneline {{BASE}}..HEAD`

Also read `CLAUDE.md` and `.sandcastle/CODING_STANDARDS.md` if they exist. They are binding.

# What to check

1. **Does it do what the issue asks?** Go through the acceptance criteria one by one. Note anything missing and anything that was not asked for.
2. **Is it correct?** Look for unhandled edge cases, unchecked assumptions, unsafe casts, and security problems such as injection or leaked credentials.
3. **Is new behaviour tested?** A change with no test that would fail without it is unfinished.
4. **Is it clear?** Look for needless complexity, duplication, misleading names, and comments that restate the code.

# What to do about it

- **Fix what you can.** For a real defect, write a failing test first, then fix it. Make clarity improvements directly. Never change what the code is meant to do.
- Run `npm run typecheck` and `npm test` before you commit, and fix what fails.
- Put all of your changes in **one commit** whose message starts with `review:` and says what you improved.
- If the code is already sound, make no commit. A clean review is a good result.
- **Note what you could not fix**, so it can go into an inline comment: a design question, a trade-off, a risk the author should weigh.

# The conversation

For each unresolved thread and each comment from a person, decide one of:

- **Address** it: make the change, then reply saying what you did.
- **Decline** it: reply with the reason.
- **Defer** it: reply saying why it belongs in a follow-up.

You cannot resolve a thread. Only its author can.

# Limits

You have no GitHub access in this run. The workflow pushes your commit and posts your review.

- Do not push, switch branches, rebase, squash or amend existing commits.
- Do not post comments, edit labels or change the pull request yourself.

Do not write your review up yet. When the work is done, give a short plain-text account of what you found and changed. You will be asked for the structured review next.
