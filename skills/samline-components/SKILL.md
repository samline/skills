---
name: samline-components
description: "How to structure pages, layouts, sections and reusable components in any stack: the ownership chain, component folders with co-located assets and explicit registration, interaction states in variants, severity decoupled from visual type, and inventory before markup. Use when creating or refactoring a page, layout, section, component or its props, or before writing markup that a package or existing component might cover. The project's AGENTS.md and stack skill win over it."
license: MIT
---

# Build components with clear owners

Precedence: the user's current instructions, then the project's `AGENTS.md`,
`DESIGN.md` and `.agents/memory`, then the stack skill (and `samline-package`
in @samline/* repositories), then this skill. When this skill disagrees with
them, follow them and mention the conflict once. An absolute "never" below
defers to `DESIGN.md` or a recorded owner decision.

The stack skill (samline-astro, …) defines file extensions, folder roots and
framework APIs; this skill defines who owns what. Examples are kept tiny and
interchangeable. HTML, CSS and platform rules live in `samline-frontend`; motion
in `samline-motion`; copy in `samline-i18n` (each when installed).

## Inventory before markup

Before writing markup or behavior, list what already exists: the project's
components, its helpers, and the packages in `samline-catalog` (when installed;
an owner the project already has wins over it). Reuse before
creating a wrapper, a barrel or a second API for the same job. Record which
package or component was chosen for each design pattern and what it replaced.
Never wrap a package in a component that re-implements its state.

## Ownership chain

page → layout → section → component. Each level owns one thing:

| Level     | Owns                                                                                      |
| --------- | ----------------------------------------------------------------------------------------- |
| Page      | Picks its layout and sections, loads route data, passes metadata. No chrome, no styling.  |
| Layout    | The document, head and SEO, the one `main` landmark, shared chrome (header, nav, footer). |
| Section   | One complete content block: its semantics, anchor, vertical rhythm and private children.  |
| Component | A reusable piece with a public API; the only level that is extracted for reuse.           |

Rules, each because the chain breaks when a level reaches sideways:

- Ordinary pages never repeat the header or footer; the layout renders them by
  default. Offer named slots only for deliberate exceptions, with the shared
  piece as fallback content.
- Keep the layout's parts separate owners (document and head, header,
  navigation, items, footer). One file holding every navigation mode and
  controller is not a boundary. Do not create empty wrappers or speculative
  variants.
- A section's private children stay in the section's folder; extracting a file
  does not make it reusable. Extract when a second real use appears.
- A component never imports a section or a layout; a section never imports
  another section's private files.
- Content UI, styles and browser controllers live with their owner. Route data
  stays in the page.
- A container component supplies centered width and horizontal gutters; the
  section supplies semantics and vertical spacing. Neither is a styled card.
- Use the stack's own layout primitives instead of new wrappers; the stack
  skill names them (in @samline/astro: `Section`, `Box`, `H`).
- Equivalents: a page is a route file (Astro page, Next `page`, Laravel view),
  a layout wraps it (Astro layout, Next `layout`, Blade layout component), a
  section is a folder, not a generic `Card`.

```text
pages/home          -> layout Main, sections Hero, Pricing
layouts/Main        -> Head, Header, page content, Footer
sections/Hero       -> private: HeroMedia; public: Button, Container
```

## Component folders

- One component, one folder with its markup, styles, script and README, all
  co-located: `Button/{markup, styles, script, README.md}`. The README states
  props, slots, variants and the behavior owner; keep it current when the API
  changes.
- Register assets explicitly (an import or registry entry in the component
  that needs them), not by each component pulling its own build tags. Explicit
  registration makes the asset graph readable and the load order reviewable.
  Unless the stack's convention is a script co-located in the component (for
  example an Astro `<script>`); the stack skill decides.
- Arrow functions and closures, no classes or `this`, in scripts. A browser
  controller handles multiple instances, owns its listeners and cleanup, and
  does not mount twice across navigation.
- Props: typed, small, native-first. Use native attributes and slots; consume
  your own props before forwarding the rest. Provide defaults for optional props.
- Never build markup by concatenating strings. Clone a `<template>` or pass
  markup through the framework's safe serializer. A cloned template needs its
  own initialization and cleanup; cloning does not copy listeners.

## States live in variants

- Interaction states (hover, focus-visible, pressed, disabled, current, loading)
  belong to the component's variants, so every use looks and behaves the same.
- The section sets only the palette (which variant or color context), never
  re-implements a state with its own selectors.
- Every control that can reach a state has it: loading, empty, error and success
  with dictionary copy. An indicator inside a result (check, badge, color) must
  come from the real outcome, never decorate.
- Mark the active navigation item from the real route, and show current state
  with `aria-current`, not only color: `aria-current="page"` for the exact
  match and `aria-current="location"` for ancestors. The home root matches
  exactly. Match on whole path segments, ignore the query and trailing slash,
  and let the most specific entry win, so `/shop` never marks `/shopping`.
- Copy-to-clipboard controls replace the label ("Copy" to "Copied", about two
  seconds) at a fixed width, so the layout does not shift. This is a default;
  the project's component wins.
- Hover-only effects sit under `@media (hover: hover) and (pointer: fine)`;
  interactive targets are at least 2.75rem; inputs at least 1rem; no
  title-only affordances (`samline-frontend`).

## Severity versus type

A modal or alert has two independent axes: the visual **type** (which icon or
illustration) and the **severity** of the action (button variant). Never couple
them. A sensible default mapping: a destructive action is `error`, a reversible one
is `warning`. Changing the icon does not change the button's severity.

## Known traps

- Resolve a prop (such as `type`) before spreading attributes: an explicit
  attribute written next to a spread can override the caller's value.
- Never name a class after a utility of the CSS framework (`hidden`,
  `collapse`): the utility's CSS also applies. Prefix it or use a data attribute.
- Put explicit spaces at styled text boundaries: some templating engines join
  words across element boundaries.
- No wrapper `tabindex` on a card. When one main link represents the whole
  item, reflect its `:focus-visible` on the card with `:has()`; keep the link
  as the tab stop, secondary controls keep their own focus.
- A drawer or dialog focuses its container by default and never autofocuses an
  editable field, because that opens the on-screen keyboard; unless typing is
  the whole task, or `DESIGN.md` decides otherwise. Keep focus contained and
  return it on close.
- Blade only: `<x-*>` inside a JS comment breaks compilation; `@json` inside a
  component attribute is not compiled — pass the value with `@js` or a prop.
