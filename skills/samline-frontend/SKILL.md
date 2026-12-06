---
name: samline-frontend
description: HTML, CSS and platform rules for any site: design tokens, breakpoints, progressive enhancement, selector precedence, SVG icons, spacing ownership, image geometry and LCP, sanitizing external HTML, and native-first forms. Use when writing or reviewing markup, styles, client scripts, images, icons or forms, before adding a one-off style. The project's AGENTS.md, DESIGN.md and stack skill win over it.
license: MIT
---

# Frontend rules (stack-neutral)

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
  authored lengths.
- Normalize values observed in a design explicitly; do not treat a measured
  value as an approved token.
- A preference that is not a token is decided once and recorded in `DESIGN.md`.

## Progressive enhancement

- Content is visible and usable without JavaScript. A script adds behavior; it
  never reveals content that is hidden by default.
- No hidden start states: do not set `opacity: 0` or `display: none` in
  authored CSS for content that JavaScript will show. `samline-motion` owns the
  one permitted pending state.
- Reserve geometry before JavaScript runs (dimensions, `aspect-ratio`,
  `min-height`) so hydration causes no shift. To hide a not-yet-ready region
  and keep its space, use `visibility: hidden` plus `inert`, not `display: none`.
- Semantics and keyboard support are part of the feature: native elements
  first, visible `:focus-visible`, names for every control.
- Without a DOM (server, tests) scripts are no-ops; no DOM access at import.
- Respect `prefers-reduced-motion`; see `samline-motion`.

## CSS

- Express precedence with contextual selectors or a data attribute, never with
  stylesheet order or load order, because order breaks when a bundle reorders.
- Spacing: the container owns horizontal padding, parents space children with
  `gap`, children carry no outer margins. A child's margin leaks into every
  parent that reuses it.
- Prefer `min-height` and wrapping over fixed heights; use `minmax(0, 1fr)`
  in grids and `min-inline-size: 0` on flex or grid children so long text
  cannot widen a column. Never hide overflow to silence a defect.
- Do not force fixed text heights, line clamps or shorter copy to conceal
  misalignment; fix the layout.
- Remove the constraint that conflicts rather than adding page-specific
  offsets; offsets multiply with every new page.
- Contrast: body and placeholder text at least 4.5:1; large text and control
  borders at least 3:1, in every theme and state.

## Icons

Icons and arrows are SVG, rendered through one icon component the project owns;
never Unicode glyphs (`↗ ↓ × ✓`). Glyphs
render differently per platform and cannot be sized, colored or named reliably.

## Images

- Give every image reserved dimensions (`width` and `height`, or
  `aspect-ratio`) because a late image shifts everything below it.
- The largest above-the-fold image (the LCP candidate) is never lazy-loaded or
  deferred; below-the-fold images are.
- Inspect supplied artwork for embedded text or numbers before adding
  decoration on top.
- Which image pipeline to use is a per-project decision recorded in the
  project's decisions; check generated output and the deployed endpoint, not
  only the static build.

## Security at the boundary

- Sanitize external HTML (CMS, commerce, API) with one sanitizer the project
  owns, at the output boundary. Never `innerHTML` external data; use text
  nodes or templates.
- Secrets live only in the environment or the provider, never in Git, client
  bundles, screenshots or evidence files. Every variable is declared in
  `.env.example`.
- Third-party embeds own their markup and transport: do not claim CSS control
  of a cross-origin frame, and do not rebuild a vendor's submission path just
  to restyle it.

## Forms

- One library owns validation and formatting (`@samline/forms`, with
  `@samline/formatter` for masks; see `samline-catalog` when installed). Do not build a
  parallel state or validation engine.
- Native constraints (`required`, `type`, `pattern`) are the no-JavaScript
  fallback; the library enhances them.
- Each field owns its label, help text and error message; errors name the
  problem and the recovery, and live in the dictionary (`samline-i18n`).
- Errors keep what the user typed; never clear input on a failed submit.
- Keep submit logic with the form that owns it. Never retry an uncertain
  submission that is not idempotent.

## Known traps

- `vw`, `vh` and `vmax` units are percentages: `2.6vmax` is about 33px on a
  1280px-wide viewport, not thousands. Mask and gradient positions in `%` are relative to free space.
- Viewport rect versus document offset: see `samline-debugging`.
- A z-index cannot out-rank a native top-layer dialog.
