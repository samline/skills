# Lessons, failure records and improvements

Write for a reader who has not seen the conversation. Keep each entry short.

## Lesson (lessons file or AGENTS.md)

```md
- <Rule in one sentence>: <reason, the symptom that taught it>.
```

Group lessons by topic (components, dev server, configuration, images, widgets,
motion). A lesson that holds in two or more projects moves to this collection.

## Failure record (settled problems)

```md
### <Short title>

- Symptom:
- Root cause:
- Evidence: <commit, log, issue>
- Status: fixed | reverted | open
- Rule: <what to do from now on>
```

Never re-apply a reverted change without reading why it was reverted.

## Improvement lifecycle

1. Hunch, written as a question.
2. Investigation in the repository (graph, history, logs).
3. Written proposal with the metric it should move.
4. Adversarial review: try to refute it.
5. Owner decision.
6. Local proof.
7. Verification on the deployed target.
8. Lesson or memory entry with the result.

## Upstream findings

For a defect in a dependency, write `.local/upstream/<package>.md`: installed
version, sanitized reproduction, expected and actual behavior, defect or
preference, issue link and state. Post it only when the user asks.

## What never goes in memory

Chat histories, session diaries, test counts, run ledgers and "last verified"
stamps. Results go in the commit or pull request description.
