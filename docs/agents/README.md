# Agent pipeline

This repository runs coding agents from GitHub labels. You label an issue or a pull request, a GitHub Actions workflow starts a [Sandcastle](https://github.com/mattpocock/sandcastle) agent on the runner, and the workflow pushes the result and reports back. Labels are the only state; there is no database.

Nothing here merges to `main`. Agents stop at "pull request ready for review", and a person approves and merges.

## Labels

| Label | Put it on | What happens |
| --- | --- | --- |
| `agent:to-issues` | a PRD issue | An agent breaks the PRD into ordered sub-issues. |
| `agent:implement` | an issue | An agent implements it and a draft pull request is opened. |
| `agent:implement` | a PRD (issue with sub-issues) | One sub-issue is implemented per run on a shared branch, until none is left. |
| `agent:implement` | a pull request | An agent acts on the review feedback. |
| `agent:review` | a pull request | An agent reviews it, improves the code and posts a review. |
| `agent:update-branch` | a pull request | The base branch is merged in; an agent resolves conflicts if there are any. |
| `agent:queued` | an issue with open blockers | When its last blocker closes, it is moved to `agent:implement`. |
| `agent:in-progress` | set by workflows | A run is active. Acts as a lock. |
| `agent:blocked` | set by workflows | A run failed or was refused. Read the comment, fix the cause, re-add the trigger label. |
| `source:architecture-review` | set by workflows | The PRD was proposed by the Architecture Review workflow. |

Blockers for `agent:queued` come from GitHub's "blocked by" relation on the issue, never from text in the issue body.

## Workflows

| File | Starts on | Hands over to |
| --- | --- | --- |
| `agent-to-issues-prd.yml` | issue labelled `agent:to-issues` | you: read the sub-issues, then label the PRD `agent:implement` |
| `agent-implement.yml` | issue labelled `agent:implement`, no sub-issues | Agent Review, by labelling the new pull request |
| `agent-implement-prd.yml` | issue labelled `agent:implement`, has sub-issues | itself for the next sub-issue, then Agent Review |
| `agent-review.yml` | pull request labelled `agent:review` | you |
| `agent-implement-pr.yml` | pull request labelled `agent:implement` | you |
| `agent-update-branch.yml` | pull request labelled `agent:update-branch` | you |
| `agent-promote-queued.yml` | any issue closed | Agent Implement, by labelling the unblocked issue |
| `architecture-review.yml` | started by hand | you: read the proposed PRD, then label it `agent:to-issues` |
| `test.yml` | pushes to `main`, pull requests | nothing; it is the typecheck and unit tests |

Each agent workflow runs a script in `.sandcastle/<name>/` with a `prompt.md` beside it. Shared code is in `.sandcastle/lib/`, `run-with-retry.ts` and `run-with-extraction.ts`.

## One-time setup

1. **Add the `CLAUDE_CODE_OAUTH_TOKEN` secret.** Run `claude setup-token` in your own terminal and paste the result under Settings → Secrets and variables → Actions. Every agent workflow needs it.
2. **Let Actions open pull requests.** Settings → Actions → General → Workflow permissions → "Allow GitHub Actions to create and approve pull requests".
3. **Add the `AGENT_PAT` secret (recommended).** A fine-grained personal access token for this repository with read and write access to Contents, Issues, Pull requests and Workflows. Without it the pipeline still works, with three limits:
   - **No chaining.** GitHub does not start a workflow from a label added with the built-in token. Each hand-over in the table above lands its label but starts nothing; remove the label and add it again by hand.
   - **No tests on agent pull requests.** `test.yml` does not start for commits pushed with the built-in token.
   - **No workflow edits.** A push that changes `.github/workflows/` is rejected.

## Who agents listen to

This repository is public, so anyone can write issues and comments. The workflows only pass an agent text written by people with write access (owner, members, collaborators) and by the workflows' own bot:

- An issue or PRD written by anyone else is refused when it is labelled.
- Comments, review summaries and review threads from anyone else are left out of what the agent reads.
- Pull requests from forks are refused. Agents only work on branches of this repository.

Agents run without permission prompts on the Actions runner. The steps that run an agent get the Claude token and no GitHub token; pushes, labels and comments happen in separate steps. This narrows what a misled agent can reach. It is not a guarantee, because code running in a job can interfere with later steps of the same job. Read an issue before you label it.

## Running agents on your own machine

`npm run sandcastle` runs `.sandcastle/main.ts`: a planner picks open issues labelled `Sandcastle`, implementers work on them in parallel inside the macOS sandbox, a reviewer checks each branch, and a merger merges them into your current branch and closes the issues. It needs `CLAUDE_CODE_OAUTH_TOKEN` and `GH_TOKEN` in `.sandcastle/.env`. It is separate from the label workflows above and does merge, so start it with one labelled issue.

## Turning on the scheduled architecture review

`architecture-review.yml` ships with its weekday schedule commented out, because every run spends agent time. Uncomment the two `schedule` lines to turn it on.
