---
name: samline-frontend
description: "HTML, CSS and platform rules for any site: design tokens, breakpoints, progressive enhancement, selector precedence, SVG icons, spacing ownership, image geometry and LCP, sanitizing external HTML, and native-first forms. Use when writing or reviewing markup, styles, client scripts, images, icons or forms, before adding a one-off style. The project's AGENTS.md, DESIGN.md and stack skill win over it."
license: MIT
---

# Frontend rules (stack-neutral)

Precedence: the user's current instructions, then the project's `AGENTS.md`,
`DESIGN.md` and `.agents/memory`, then the stack skill (and `samline-package`
in @samline/* repositories), then this skill. When this skill disagrees with
them, follow them and mention the conflict once. An absolute "never" below
defers to `DESIGN.md` or a recorded owner decision.

Scope: these rules govern how a site or app uses markup, styles and motion. A
package that owns an element (drawer panel, toast, ticker track) animates its
own nodes; its closed and exit states are not hidden start states as long as
content is not hidden without JavaScript. The package ships its own
`prefers-reduced-motion` handling in its stylesheet.

Before any HTML, CSS or client-side JavaScript, search `modern-web-guidance`:
platform APIs change faster than memory. The stack skill (samline-astro, …)
defines the file layout, token file and framework APIs; the project's
`DESIGN.md` and `AGENTS.md` define its taste and contracts. Git, tooling and
evidence rules live in `samline-workflow`.

## Tokens and breakpoints

- Keep design tokens in one place (CSS variables or the framework's theme
  block). A value in two files drifts; add a missing token at its owner instead
  of a one-off value in a component.
- Use only the breakpoints the project configures. Never assume a framework
  default or invent a cutoff to fit one screenshot, because the next page
  would not share it.
- Author lengths in `rem` (and unitless zero); keep native asset dimensions and
  values a library requires as numbers. Viewport dimensions are test inputs, not
  authored lengths. Derive library-required distances and speeds from `rem` at
  the API boundary; never hardcode `px` in script config, so enlarged root text
  scales them.
- Normalize values observed in a design explicitly; do not treat a measured
  value as an approved token.
- A preference that is not a token is decided once and recorded in `DESIGN.md`.

## Progressive enhancement

- Content is visible and usable without JavaScript. A script adds behavior; it
  never reveals content that is hidden by default.
- No hidden start states: do not set `opacity: 0` or `display: none` in
  authored CSS for content that JavaScript will show. `samline-motion` (when
  installed) owns the one permitted pending state.
- Reserve geometry before JavaScript runs (dimensions, `aspect-ratio`,
  `min-height`) so hydration causes no shift. Use `visibility: hidden` plus
  `inert` (not `display: none`) only when the script itself applies the hidden
  state, or for a region with no content without JavaScript (data loaded by
  JS). Never make it an authored-CSS default for content present in the HTML.
- Semantics and keyboard support are part of the feature: native elements
  first, visible `:focus-visible`, names for every control.
- Without a DOM (server, tests) scripts are no-ops; no DOM access at import.
- Respect `prefers-reduced-motion`; see `samline-motion` when installed.

## CSS

- Express precedence with contextual selectors or a data attribute, never with
  stylesheet order or load order, because order breaks when a bundle reorders.
- Spacing: the container owns horizontal padding, parents space children with
  `gap`, children carry no outer margins. A child's margin leaks into every
  parent that reuses it. Exception: `margin-block-start: auto` and
  `margin-inline: auto` for remaining-space alignment and centering.
- Prefer `min-height` and wrapping over fixed heights; use `minmax(0, 1fr)`
  in grids and `min-inline-size: 0` on flex or grid children so long text
  cannot widen a column. Never hide overflow to silence a defect.
- Do not force fixed text heights, line clamps or shorter copy to conceal
  misalignment; fix the layout.
- Remove the constraint that conflicts rather than adding page-specific
  offsets; offsets multiply with every new page.
- Contrast: body and placeholder text at least 4.5:1; large text and control
  borders at least 3:1, in every theme and state. On colored surfaces derive
  secondary text from that surface, not a generic gray.
- Type: line length about 65-75ch; about a 1.25x step between heading and body
  sizes so hierarchy reads; letter-spacing no tighter than -0.04em; no justified
  body text (uneven word gaps hurt reading).
- Depth: a border or a shadow, never both, so elevation has one signal.
- Hover-only effects go under `@media (hover: hover) and (pointer: fine)`
  because touch has no hover. Interactive targets are at least 2.75rem (44px).
  Inputs are at least 1rem so mobile browsers do not zoom. Never rely on a
  `title` alone as an affordance: touch and keyboard users never see it.

## Icons

Icons and arrows are SVG, rendered through one icon component the project owns;
never Unicode glyphs (`↗ ↓ × ✓`). Glyphs
render differently per platform and cannot be sized, colored or named reliably.

Center an icon with its text in the control's base class (`display: inline-flex`,
`align-items: center`, `gap`), never in an inline style or in one state. A
`display` set only on the selected option drops the centering its siblings
have. Options of one group share the same alignment with or without an icon.
When the text wraps, align the icon with the first line.

## Images

- Give every image reserved dimensions (`width` and `height`, or
  `aspect-ratio`) because a late image shifts everything below it.
- The largest above-the-fold image (the LCP candidate) is never lazy-loaded or
  deferred; below-the-fold images are.
- Inspect supplied artwork for embedded text or numbers before adding
  decoration on top.
- Never replace a block with an image-only composite. Use real HTML text and
  buttons over separate photos: text baked into an image cannot be read,
  translated, selected or clicked.
- Which image pipeline to use is a per-project decision recorded in the
  project's decisions; check generated output and the deployed endpoint, not
  only the static build.

## Security at the boundary

- In sites and apps: sanitize external HTML (CMS, commerce, API) with one
  sanitizer the project owns, at the output boundary. Never `innerHTML`
  external data; use text nodes or templates. A library never ships a
  sanitizer (see `samline-library`).
- Secrets live only in the environment or the provider, never in Git, client
  bundles, screenshots or evidence files. Every variable is declared in
  `.env.example`.
- Third-party embeds own their markup and transport: do not claim CSS control
  of a cross-origin frame, and do not rebuild a vendor's submission path just
  to restyle it. Register the vendor's ready callbacks before loading its SDK
  (it may fire immediately), use its exact field names even when misspelled,
  and do not gate the form on a read-back. An SDK that observes `body` breaks
  under client routers that swap the body; check it after navigation.

## Forms

- In sites and apps: if the project already has a form or validation owner,
  use it. Otherwise one library owns validation and formatting (`@samline/forms`
  with `@samline/formatter` for masks, per `samline-catalog` when installed).
  Do not build a parallel state or validation engine.
- Native constraints (`required`, `type`, `pattern`) are the no-JavaScript
  fallback; the library enhances them.
- Each field owns its label, help text and error message; errors name the
  problem and the recovery, and live in the dictionary (`samline-i18n`, when installed).
- Errors keep what the user typed; never clear input on a failed submit.
- Keep submit logic with the form that owns it. Never retry an uncertain
  submission that is not idempotent.

## Known traps

- `vw`, `vh` and `vmax` units are percentages: `2.6vmax` is about 33px on a
  1280px-wide viewport, not thousands. Mask and gradient positions in `%` are relative to free space.
- Viewport rect versus document offset: see `samline-debugging` when installed.
- A z-index cannot out-rank a native top-layer dialog.
