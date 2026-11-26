# Task

Survey this codebase and find the single architectural improvement that would pay off most. You will draft it as a PRD for the maintainers to consider.

You are read-only in this run. Change no files, make no commits, and create nothing on GitHub. The workflow publishes your draft.

# What has already been proposed

Earlier proposals, open and closed, are listed in this file. Do not propose any of them again, and treat a closed one as a decision that was already made:

{{PRIOR_PROPOSALS_FILE}}

# How to look

1. Read `CLAUDE.md`, `.sandcastle/CODING_STANDARDS.md` and anything under `docs/` that records decisions, if they exist. A recorded decision is binding: do not propose reversing it.
2. Map the codebase: its modules, how they depend on each other, and where the tests are.
3. Look for friction that structure causes, such as:
   - one concept implemented in several places that have to change together;
   - a module that needs to know another's internals to use it;
   - behaviour that is hard to test because of how it is wired;
   - a large interface over a thin implementation, or the reverse.
4. Collect a few candidates. For each, weigh how often the friction is hit against how much work the fix is.
5. Pick one. Choose the candidate that makes the most future work easier, not the largest.

If the codebase is too small to have architecture worth changing, or every candidate you find has already been proposed, propose nothing and say why. That is a valid result.

# The PRD you will draft

It must stand alone, because it will be broken into slices by someone who has not seen this run:

- **Problem**: the friction, with the specific files and functions where it shows.
- **Proposal**: the target structure, described as module boundaries and responsibilities.
- **Behaviour that must not change**: what users and callers see today.
- **Acceptance criteria**: a checklist that can be verified.
- **Out of scope**: what this deliberately leaves alone.
- **Risks**: what could go wrong, and how a reviewer would notice.

Do not write the PRD up yet. When you have chosen, give a short plain-text account of the candidates and your pick. You will be asked for the structured draft next.
