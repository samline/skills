---
name: samline-design-spec
description: "Design and document a site or redesign before writing production code: inventory, numbered decisions, rules, every component with its states, every page, live HTML mockups and approval by phases. Use when the user asks to design first, wants a redesign, a component catalogue, a design system or mockups to approve, or when a visual change touches many pages. Not for a single component or a small fix."
license: MIT
---

# Design first, then build

Precedence: the user's current instructions, then the project's `AGENTS.md` and
`DESIGN.md`, then this skill. Until the user approves, write only in the
project's private notes folder (`.local/` in samline projects) or where they
say: no production code and no commits.

Size it to the job. One new page needs a short decision list and one mockup; a
redesign needs every step below.

## 1. Inventory

List what exists before proposing: pages, components, states, copy, tokens and
real content, including the longest and the emptiest. Note what works and stays.
A redesign that forgets an existing state breaks it.

## 2. Decisions

Keep one numbered list with three groups: approved, proposed and open. Each open
question carries a recommendation and its cost, so the user can answer "as you
recommend". Record the answer and its date. Never reopen an approved decision
without new evidence.

## 3. Specification

| Part         | Must say                                                                 |
| ------------ | ------------------------------------------------------------------------ |
| Foundations  | Tokens with their use, type, spacing, measured contrast                  |
| Rules        | Numbered and testable, with the reason or source                         |
| Components   | Anatomy, variants, every state, keyboard, no JavaScript, extreme content |
| Pages        | Order of sections, what each one is for, phone and desktop               |
| Verification | How each rule is checked, and the phases with their done criteria        |

Write rules someone can fail. "Clean spacing" is not a rule; "the icon sits
within 2.5px of its text center" is.

## 4. Mockups

- Build them in HTML and CSS with the real fonts, tokens and copy. They respond,
  they can be measured, and their values move to the code unchanged.
- Share the CSS between mockups; a fix in one place reaches all of them.
- Show both themes, phone and desktop, and the states, not only the ideal one.
- Give the user one gallery page that opens everything, plus images.
- Use a design tool (Figma) when someone will edit or comment there. Then name
  one source of truth; two editable copies drift apart.

Run `samline-visual-qa` (when installed) on the mockups before showing them.

## 5. Approval and phases

Ask for approval of something concrete: a list, a palette, a set of screens. An
approval covers what was shown, not what comes later. Then build in phases that
can each be reviewed, starting with the foundations, and compare the built page
with its mockup before closing each one.
