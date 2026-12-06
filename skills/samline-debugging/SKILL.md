---
name: samline-debugging
description: Investigate before concluding. Read the whole method before claiming a gap, trace callers and dynamic imports before calling code dead, measure layout in document coordinates, separate desired from applied state, remove conflicting constraints instead of adding offsets, patch dependencies only through pnpm patch with an upstream note, and check the target before destructive commands. Use when diagnosing a bug, auditing code, declaring code unused, fixing layout or scroll offsets, patching a dependency, or running reset/delete/migrate commands. Project AGENTS.md wins.
license: MIT
---

# Debugging: investigate before concluding

Complements the triage list in `samline-workflow` (`evidence-and-qa.md`). The
project's `AGENTS.md` and the user's instructions win.

## Rules

- Reproduce first and write down what would refute your hypothesis. One
  mechanism must explain every observation; if it leaves one unexplained, it is
  not the cause.
- Read the whole method or function before saying it has a gap. A guard a few
  lines below, or in its caller, often handles the case.
- Do not declare code dead from a failed search alone. Check callers, dynamic
  imports, string-built paths, generated entrypoints, framework conventions
  (file-based routes, registered components) and the configuration that loads
  it. Use the graph (`trace_path`) before Grep, then confirm with a literal
  search.
- Find the live consumer of a setting before editing it: the file you changed
  may not be the one that runs.
- Read-only inventories and scripts first. Do not leave scratch scripts in the
  repository.
- Never print secrets while debugging. JSON, `.env` and shell quoting are
  separate layers: check how a value is serialized before concluding a
  credential is wrong.

## Layout and scroll

- Measure in document coordinates. A viewport rect (`getBoundingClientRect`)
  is not an offset: add the scroll position, or measure from the document.
- Test a reload while scrolled and a hash navigation, not only the top of the
  page.
- Calibrate scroll ranges against the geometry that is actually visible.
- When two rules fight (a sticky header and a section offset, a global and a
  local constraint), remove the conflicting constraint at its source. Adding a
  page-specific offset hides the conflict and breaks the next page.

## Desired state is not applied state

- A committed migration, a saved config or a successful API response does not
  prove the change took effect. Read the applied state: the change log of the
  database, the live setting, the deployed output.
- A long-running dev server keeps stale state: see `samline-workflow`, Dev
  servers and processes.
- Never retry an uncertain or non-idempotent mutation: check whether it applied.

## Patching a dependency

Patch only for a confirmed defect in the installed version, never for taste.

1. Reproduce the defect with the smallest case and confirm it exists upstream.
2. Use `pnpm patch <package>` and keep the change as small as possible. Never
   edit `node_modules` by hand: the next install erases it.
3. Record the finding in `.local/upstream/<package>.md` (private, ignored by
   Git): the symptom, the cause, the patch, and the upstream issue or the text of
   the report you will file.
4. Name the upstream issue in the patch commit and remove the patch when a fixed
   version is released.

## Destructive commands

- Before a database reset, migration rollback, `rm -rf`, `git clean`, a force
  push or a bulk delete, print and read the target: which database, which
  environment, which path, which branch. A flag such as `--env=testing` does not
  isolate anything by itself.
- Never point a local task at production services or data.
- Use the least destructive option that does the job (trash, archive) and ask
  before anything irreversible.
- Never free a port by killing a process or deleting a lock file you did not
  start (see `samline-workflow`).
