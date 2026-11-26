The merge is finished. Now write the comment to post on the pull request. Change nothing in the repository and run no more commands that modify files.

Reply with one JSON object inside `<output>` tags, and nothing after the closing tag:

<output>
{ "comment": "…" }
</output>

`comment` is Markdown for the pull request's author. Say which files conflicted, how you resolved each one, and anything you were unsure about that a person should check before merging. Keep it short.
