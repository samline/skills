---
name: samline-catalog
description: Choose the right @samline/* package for a UI behavior (forms, input formatting, autocomplete, drawers and sheets, toasts, marquees, reveal on scroll, counters, scroll spy, smooth scrolling, horizontal scroll, scroll lock, themes, visibility callbacks, debounce, string helpers) before writing custom code. Use when planning or building a site, a design handoff or a component that needs one of these behaviors, in any project and framework.
license: MIT
---

# Pick a samline package before writing behavior

Precedence: installed project features and recorded decisions win. If the
project already has an owner for a behavior (a local runtime, a starter recipe,
an installed feature), use it and use this table only when no owner exists.
Never swap a working owner for a package. The user's instructions, the project's
`AGENTS.md`, `DESIGN.md` and `.agents/memory` and the stack skill rank above this
skill; in a @samline/* repository `samline-package` and the repository's
`AGENTS.md` are authoritative, and this table is not a checklist for building a
package.

Every package does one job, has zero runtime dependencies, works without a
framework and keeps content usable without JavaScript. Before writing a
controller, check this table. Reuse a package instead of recreating its
behavior, and never wrap it in a component that re-implements its state.

## Catalog

| Need                                                                                                                  | Package                      | Not for                                                                              |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------ |
| Validation, reactive state, serialization and submit for native forms                                                 | `@samline/forms`             | Re-implementing validation per form                                                  |
| Input masks (numbers, dates, times, cards, custom, phones) with display and raw values; Intl display and date helpers | `@samline/formatter`         | Server-side validation; `@samline/date` is deprecated, use `@samline/formatter/date` |
| Text input with suggestions from an endpoint, async function or array (accessible combobox)                           | `@samline/autocomplete`      | Static option lists: use a native `select`                                           |
| Bottom sheets and side panels with snap points                                                                        | `@samline/drawer`            | Turning every undefined action into a panel                                          |
| Toast notifications, async feedback, actions                                                                          | `@samline/notify`            | Inline form errors (Forms owns them)                                                 |
| Marquees and continuous carousels                                                                                     | `@samline/ticker`            | Financial data; paged sliders                                                        |
| Reveal elements on scroll, stagger, CSS-only scrub                                                                    | `@samline/reveal`            | Hiding content already on screen                                                     |
| Numbers counting up or down when they appear                                                                          | `@samline/counter`           | Values that must not be in the HTML                                                  |
| Highlight the nav link of the section in view (TOC, one-page menus)                                                   | `@samline/scroll-spy`        | Generic visibility callbacks                                                         |
| Smooth scroll to anchors and positions with fixed-header offsets and focus                                            | `@samline/scroll-to`         | Plain CSS `scroll-behavior` when it is enough                                        |
| Pin a section and move a row sideways as the page scrolls                                                             | `@samline/horizontal-scroll` | Swipe carousels                                                                      |
| Lock page or panel scroll for modals, drawers and menus (nested, iOS)                                                 | `@samline/scroll-lock`       | Hiding overflow by hand                                                              |
| Light, dark and system themes without a flash, with controls                                                          | `@samline/theme`             | Per-component color toggles                                                          |
| Run code when elements enter or leave the viewport                                                                    | `@samline/is-visible`        | Layout or styling that CSS can do                                                    |
| Debounce, throttle, frame-throttle with cancel and flush                                                              | `@samline/debounce`          | One-off timeouts                                                                     |
| Case conversion, slugs, accents, truncate, initials                                                                   | `@samline/string`            | Sorting or comparing text by locale (use `Intl.Collator`)                            |

`@samline/internal` is a build-time primitive bundled into the packages; never
install it in a site.

## Before using one

1. Check whether it is already installed and which version (`package.json`, the
   lockfile). In a project generated by `@samline/astro`, Forms and Formatter
   come with the `forms` feature.
2. Install with the project's install tool from its `AGENTS.md`; with split
   install and run tools, install with the install tool. Never switch the
   project's package manager for a package.
3. Read the package's own skill for its API: it is served at
   `https://samline.github.io/<name>/skills/<name>/SKILL.md` (docs at
   `https://samline.github.io/<name>/`). Verify the installed version against
   it; do not use APIs from memory.
4. Use the declarative `data-<name>` attributes or the vanilla controller the
   package documents. Mount each controller once in its owner (layout, section
   or component) and call its cleanup (`destroy()`) on navigation.

## Combining packages

- Behaviors stay with their package: do not animate the same transform from two
  owners (for example Reveal on an element that Ticker or Drawer moves).
- Forms owns validation and state; Formatter owns masks inside it. Do not build
  a parallel state or validation engine around them.
- Record which package was chosen for each design pattern in the project's
  decisions, with what it replaced.
- If no package fits, say so and propose the smallest custom code. A behavior
  needed in two or more projects is a candidate for a new package: suggest it,
  do not create it.

## Reporting defects

A package bug goes to `.local/upstream/<package>.md` with the installed version,
a sanitized reproduction and expected versus actual behavior. Check current
releases and existing issues first: the defect may already be fixed. Post it as
an issue only when the user asks.
