---
name: samline-motion
description: Motion rules for any site, in vanilla CSS and JavaScript: animate only opacity and transform, one owner per animated property, scroll reveal that never hides visible content, no animation on initial state, reduced-motion fallbacks, cleanup. Use when adding or reviewing transitions, entrances, scroll reveals, hover or open/close motion. Defers to the project's AGENTS.md, DESIGN.md and stack skill; reveal details are in references/reveal-recipe.md.
license: MIT
---

# Motion the samline way

Motion is a tool for orientation and feedback, not decoration. These rules are
vanilla CSS and JavaScript with no animation library and no framework
dependency. The stack skill defines where scripts and styles live. Before CSS or
JavaScript work, search `modern-web-guidance` (scroll-driven animations, view
transitions and `animation-timeline` may replace script). Git, tooling and
evidence rules live in `samline-workflow`; markup rules in `samline-frontend`.

## Rules

- **Animate only `opacity` and `transform`** (the individual `translate`,
  `scale`, `rotate` properties are fine). Other properties trigger layout or
  paint and drop frames.
- **Never `transition: all`**; list the properties. `all` animates properties
  you did not intend, including ones added later.
- **No persistent `will-change`.** Set it just before an animation and remove
  it after; a permanent layer wastes memory and can blur text.
- **One owner per animated property.** Never animate a node that a package
  controls (a marquee track, a drawer panel, a parallax target), and never nest
  reveals that compete for one transform. Animate a wrapper instead.
- **The initial state or selection never animates.** On load, a restored
  tab or a preselected option is simply there; animation marks change.
- **Never hide visible content to replay an entrance.** Content already on
  screen at first observation stays natural. A block that disappears and
  returns reads as a bug.
- **No hidden start state without JavaScript.** Content stays readable with
  JavaScript off or an API missing (`samline-frontend`). The reveal recipe's
  script-applied `pending` marker is the only permitted hidden state, applied
  only to targets still offscreen at first observation (see
  `references/reveal-recipe.md`).
- **`prefers-reduced-motion` gets a static fallback.** The content is shown
  immediately and any running effect is cancelled, including when the setting
  changes mid-animation.
- **Prefer one purposeful motion moment** over identical entrances on every
  section. Uniform fade-ins on every block make the page feel slow and hide
  the hierarchy.
- **Get geometry from observers** (`IntersectionObserver`, `ResizeObserver`),
  not from per-item scroll listeners, because listeners run on every scroll
  frame.
- **Clean up.** Every controller returns an idempotent cleanup that disconnects
  observers, aborts listeners and cancels animations, and runs on navigation
  and hot reload. A persisted `pagehide` keeps controllers alive and `pageshow` reuses
  them; dispose only on real departures.

## Craft principles (adapted, not APIs)

Take the principles from motion-craft sources (such as the emilkowalski
skills) and write them in plain CSS and JavaScript:

- Keep durations short: fast for feedback and small state changes, longer only
  for an entrance; slow motion reads as lag.
- Ease-out (decelerate) for things entering; exits are short, ease-out by
  default; never linear for movement.
- Animation must be interruptible: a new input mid-animation continues from
  the current state without a jump or a queue.
- Animate from where the element is (origin-aware), by a small distance; do
  not travel full-screen for a small change.
- Their examples assume React, a motion library and Tailwind: do not install
  any of them for these principles.

## Scroll reveal

Use `@samline/reveal` when the project can install it (`samline-catalog`
lists when: reveal on scroll, stagger, CSS-only scrub). It is the packaged
implementation of the recipe. When it cannot be used, follow
[references/reveal-recipe.md](references/reveal-recipe.md): states, first
observation rule, focus and hash handling, reduced motion, cleanup and the
acceptance matrix. A different, simpler reveal that contradicts the recipe
(for example fading in every block unconditionally) is retired, not extended.

## Check before "done"

- Reload while scrolled midway and with a hash: nothing visible disappears.
- Enable reduced motion before load and while an animation runs.
- Disable JavaScript: content is fully readable.
- Navigate away and back (and use back/forward): no duplicate controllers.
- Check the frame in a real browser; a throttled preview pane can misrepresent
  frames, so scrub the animations or record in a headless browser.

## Known traps

- Do not restore playback on a drag when a package emits the same event for
  drag and navigation.
- Do not clear a sticky header's revealed state on every small scroll; clear it
  only at the top, or its offset changes and it jumps.
- Keep a presentation frame (a counter's intro, a flip) separate from the
  logical value, accessible label and stored value.
- A loop seam needs one shared gap: test the last-to-first boundary.
- Elements named for a view transition must have unique names per state, and a
  named element becomes a containing block for fixed descendants: name them
  only while navigating.
