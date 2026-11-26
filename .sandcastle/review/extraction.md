Your review work is finished. Now report it. Change nothing in the repository and run no more commands that modify files.

Reply with one JSON object inside `<output>` tags, and nothing after the closing tag:

<output>
{
  "summary": "…",
  "inlineComments": [{ "path": "src/example.ts", "line": 42, "body": "…" }],
  "replies": [{ "commentId": 123456789, "body": "…" }]
}
</output>

- `summary`: one to three short paragraphs of Markdown for the pull request's author. Say whether the change meets the issue, what you improved in your commit (or that you made none), and what still needs a person's decision. Write a summary even when the review is clean.
- `inlineComments`: the points you could not fix yourself. Each one names a file `path` and a `line` number on the new side of the diff as it stands after your commit. Use an empty array if there are none. Do not repeat points you already fixed.
- `replies`: your answers to unresolved review threads. `commentId` must be a commentId that appeared in the conversation file. Use an empty array if you are not replying to anything.
