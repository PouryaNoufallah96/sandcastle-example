Your survey is finished. Now report the result. Change nothing in the repository.

Reply with one JSON object inside `<output>` tags, and nothing after the closing tag. Use the first shape if you are proposing an improvement:

<output>
{
  "status": "proposed",
  "title": "…",
  "body": "…",
  "oneLineSummary": "…",
  "candidatesConsidered": ["…", "…"]
}
</output>

- `title`: the issue title, an imperative sentence of at most 100 characters.
- `body`: the complete PRD in Markdown, with the sections Problem, Proposal, Behaviour that must not change, Acceptance criteria, Out of scope and Risks.
- `oneLineSummary`: one sentence for the run summary.
- `candidatesConsidered`: every candidate you weighed, one short line each, including the one you picked.

Use the second shape if you are proposing nothing:

{ "status": "skipped", "reason": "…" }

Put whichever shape applies inside the `<output>` tags.
