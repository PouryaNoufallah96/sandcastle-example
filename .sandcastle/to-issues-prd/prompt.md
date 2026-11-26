# Task

Break the PRD #{{PRD_NUMBER}}: {{PRD_TITLE}} into an ordered list of slices. Each slice becomes one sub-issue that an agent implements in a single run.

You are read-only in this run. Change no files and create nothing on GitHub. The workflow creates the sub-issues from your list.

# Material

The PRD is in this file:

{{PRD_FILE}}

Explore the codebase as far as you need to judge where the work lands and how big each piece is. Read `CLAUDE.md` and `.sandcastle/CODING_STANDARDS.md` if they exist.

# What makes a good slice

- **Vertical.** Each slice delivers a thin piece of working behaviour through every layer it touches, with its tests. Do not slice by layer: "add the types", then "add the logic", then "add the tests" is three slices that are each useless alone.
- **Shippable.** After any slice, the code typechecks, the tests pass and nothing is half-wired.
- **Ordered.** Slices run top to bottom on one branch. A slice may build on earlier ones and never on later ones. Put the slice that proves the riskiest assumption first.
- **Small.** One agent run, one reviewable change. If a slice needs the word "and" to describe it, consider splitting it.
- **Complete together.** When every slice is done, every acceptance criterion in the PRD is met. Add nothing the PRD does not ask for.

Most PRDs come out as two to six slices. A PRD that is already one small change is one slice.

# What to write for each slice

- `title`: an imperative sentence of at most 100 characters. No prefix such as `feat:`, and no slice number.
- `whatToBuild`: a short paragraph in prose that describes the behaviour to deliver and how it fits with earlier slices. Describe behaviour, not file paths; the implementer will find the files.
- `acceptanceCriteria`: checks that each have a clear yes or no answer. At least one, and usually two to five.

# Output

Reply with a JSON object inside `<output>` tags and nothing after it:

<output>
{
  "slices": [
    {
      "title": "…",
      "whatToBuild": "…",
      "acceptanceCriteria": ["…", "…"]
    }
  ]
}
</output>
