# Task

Finish merging `{{BASE_REF}}` into `{{BRANCH}}`, the branch of pull request #{{PR_NUMBER}}: {{PR_TITLE}}

The merge has already been started and stopped on conflicts. The working tree is in the conflicted state right now.

# Conflicted files

{{CONFLICT_FILES}}

Current state:

!`git status --short`

# How to resolve

1. For each conflicted file, read both sides and work out what each was trying to do. Use `git log --oneline -n 10 -- <file>` on each side if the intent is unclear.
2. Keep both intents wherever they can coexist. Where they truly cannot, keep the pull request's behaviour for code the pull request is about, and `{{BASE_REF}}`'s behaviour for everything else.
3. Do not add behaviour that neither side had. A merge is not the place for improvements.
4. Remove every conflict marker, then `git add` each resolved file.
5. Run `npm run typecheck` and `npm test`. If the merge broke something that neither side broke alone, fix it as part of the merge.
6. Conclude the merge with a single merge commit: `git commit --no-edit`.

# Limits

You have no GitHub access in this run. The workflow pushes the merge commit and posts your comment.

- Never run `git merge --abort`, `git reset`, or `git rebase`. The merge must be completed, not undone.
- Do not push or switch branches.

When the merge is committed, give a short plain-text account of what conflicted and how you resolved it. You will be asked for the pull request comment next.
