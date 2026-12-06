# Web traps found in production

Each item is a rule and the reason behind it. Project-specific traps stay in the
project's own lessons file.

## Astro components

- Resolve a prop such as `type` before spreading attributes: a static attribute
  next to a spread overrode the caller's `type="submit"`.
- Put explicit spaces at styled text boundaries: Astro joins words across
  element boundaries.
- Keep translation dictionaries statically inspectable: store typed keys that
  consumers resolve, not imported runtime values.
- `behavior: 'instant'` is needed to override global smooth scrolling during
  scroll restoration.

## Dev server

- A long-running dev server keeps stale state: old Action schemas, Vite
  prebundles, Server Island registries, `define` values from the config. Confirm,
  then restart the owned server.
- Editing `.env` or `package.json` may restart the watcher and leave localhost
  down: check HTTP afterwards.
- Standalone Bun scripts do not load the environment the way Astro does; use
  Vite `loadEnv`.

## Images and Vercel

- A successful SSG build does not validate images rendered on demand (SSR pages,
  Server Islands); check the deployed output.
- `imageService: false` disables Vercel's optimizer, not Astro's Sharp pipeline;
  keep Sharp external so its native binaries reach the Function.
- Supplied asset filenames can contradict their content: open the files.

## Widgets and forms

- In a state `subscribe` callback, write derived text only when it changes:
  unconditional writes created a mutation feedback loop.
- Render initial choices as SSR `checked` values; a late prefill overwrote quick
  user edits.
- Content cloned from `<template>` (drawers, dialogs) needs its own
  initialization and cleanup.
- Third-party embeds in cross-origin frames are styled in the provider, not with
  project CSS.

## Motion and carousels

- Test the last-to-first seam of looping tracks; share the gap variable between
  source and generated track.
- Never create an opacity-0 entrance for a block that is already visible.
- Keep presentation frames (counters, flips) separate from the logical value,
  accessible label and storage.

## View Transitions

Use the stack's view-transitions skill when it has one (`@samline/astro` ships it). In short: names must be unique per state and
set only while navigating; a named element becomes a containing block for fixed
descendants; widgets observing `<body>` lose their observer on swap.

## Verifying in the browser

The desktop app's browser pane throttles frames. Verify animation timing in a
headless browser by scrubbing `getAnimations()` to fixed times.
