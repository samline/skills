---
name: samline-visual-qa
description: "Find visual defects that code review and green tests miss: icons off their text, options of one group aligned differently, labels leaving their control, page overflow and low contrast. Includes a Playwright scanner for any URL. Use after building or changing UI, before showing a mockup or calling a page finished, or when the user reports that something looks off and wants it not to happen again. Project AGENTS.md wins."
license: MIT
---

# Visual QA: scan, look, prevent

Precedence: the user's current instructions, then the project's `AGENTS.md`,
`DESIGN.md` and `.agents/memory`, then the stack skill (and `samline-package` in
@samline/* repositories), then this skill. The evidence matrix, journeys and
reports live in `samline-qa`; this skill adds how to find alignment defects.

## 1. Scan

Run from a project that already has Playwright, against a production build or a
mockup. Use the project's own breakpoints, both sides of each one:

```sh
node .agents/skills/samline-visual-qa/scripts/scan.mjs http://localhost:4321/ \
  --widths 320,767,768,1440 --themes light,dark
```

Add `--theme-attr data-theme` when the site sets its theme with an attribute.

| Check             | Reports                                                                         |
| ----------------- | ------------------------------------------------------------------------------- |
| `icon-text`       | An icon over 2.5px from the center of its first text line and of its text block |
| `group-alignment` | Equal options in one row where some are centered and others not                 |
| `control-text`    | Text that leaves its button, tab or link                                        |
| `page-overflow`   | A page wider than the viewport                                                  |

It reads the page as loaded. Menus, dialogs and errors need to be opened first:
give them a URL state, or check them by hand. Contrast is not covered: use the
project's axe test, or `samline-palette` for the accent colors.

## 2. Look

A scan finds known shapes of defect, not bad design. Open captures at full size,
one region at a time: a whole-page thumbnail hides a 6px error. Check first
where one item differs from its siblings: the selected option, the only one
with an icon, the longest label, the empty one.

Triage every finding. Intentional ones (a bleed row, an optical correction) get
a reason; never widen the tolerance to silence one.

## 3. Fix the cause, then the class

1. Find the rule that makes this item different. The usual cause is a `display`,
   `padding` or `line-height` set in an inline style or in one state only.
2. Move it to the base class shared by the group. Do not nudge with `top`,
   `transform` or a one-off margin.
3. Search for the same pattern in the rest of the project and scan every page,
   not only the reported one.
4. Show that the check fails on the old version and passes on the new one. A
   check that never failed proves nothing.
5. Record the rule in the project's `DESIGN.md`, and the check in its browser
   tests when the project has them.

## Report

Say which pages, widths and themes were scanned, what was fixed, which findings
were accepted and why, and which states nobody looked at.
