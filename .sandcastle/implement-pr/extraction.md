Your work on the feedback is finished. Now report what should be posted. Change nothing in the repository and run no more commands that modify files.

Reply with one JSON object inside `<output>` tags, and nothing after the closing tag:

<output>
{
  "threadReplies": [{ "commentId": 123456789, "body": "…" }],
  "newInlineComments": [{ "path": "src/example.ts", "line": 42, "body": "…" }],
  "topLevelComments": [{ "body": "…" }]
}
</output>

- `threadReplies`: one reply for each unresolved thread you acted on or are declining. `commentId` must be a commentId that appeared in the conversation file. Say what you changed, naming the commit, or why you did not change it. Do not reply to threads that needed nothing.
- `newInlineComments`: only for something new the author must see on a specific line, with a `path` and a `line` on the new side of the diff as it stands now. Usually an empty array.
- `topLevelComments`: answers to top-level comments and review summaries, which have no thread to reply in. Combine them into one comment where you can. Use an empty array if there is nothing to say.

Use an empty array for any list with nothing in it.
