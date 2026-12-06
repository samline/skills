---
name: samline-i18n
description: Rules for localized copy in any stack: every visible string in typed dictionaries split by domain (or lang files), keys reused by meaning, statically inspectable dictionaries, locale URLs from the framework's helpers, a pseudo-locale to expose hardcoded text, and locale code pitfalls. Use when adding or changing visible text, metadata, alt or aria labels, error and loading messages, routes per language or a CMS locale. The project's AGENTS.md and stack skill win over it.
license: MIT
---

# Localized copy

The stack skill (samline-astro, …) defines the dictionary location, loader and
locale helpers; this skill defines the rules that hold in every stack. Copy
supplied by the client is used verbatim (`samline-kickoff`); markup and form
rules live in `samline-frontend` and `samline-components`.

## Where strings live

- Every visible string lives in a dictionary, never inline: headings, button
  labels, placeholders, errors, loading and empty text, `alt` text, `aria-label`
  and `title`, and document metadata (title, description, social text). A string outside a dictionary cannot be translated or
  audited.
- Use typed dictionaries (or `lang/` files where the framework has them) split
  by domain: one owner per domain (common, forms, navigation, each page or
  feature). A missing key in one locale is then a type or check failure, not a
  runtime surprise.
- Shared copy (fields, errors, actions, navigation) belongs to semantic
  domain owners. Page-specific editorial text stays with its page.
- Keep dictionaries statically inspectable: literals and typed keys, no
  runtime imports or computed keys inside the literal, because translation
  tooling reads the file without running it. When a record needs a label, store
  the typed key and resolve it where it is rendered.
- Reuse a key by meaning, not because the words match. Two
  places that share a word in one language may need different words in another.
- Keep stable IDs and destination paths separate from translated labels. A
  label may change per locale; the ID that code compares never does.

## Config versus copy

- Locale-independent values (phone numbers, URLs, social profiles, app-store
  links) live in one typed config module. Visible text, `tel:`, `mailto:` and
  share links are derived from it; the translatable label stays in the
  dictionary.
- When sources disagree, follow the rule in `samline-kickoff` (Copy rule).

## Routes and URLs

- Build locale URLs with the framework's native helpers and routing. Never
  write a custom locale router or replace a locale prefix on a slug by string
  manipulation.
- Resolve a translated record through a real relationship (a translation group
  or an explicit link from the CMS), not by guessing a slug.
- A language switcher needs an explicit equivalent destination for each page;
  omit a locale whose page does not exist rather than linking a guess.
- Mark the active navigation link from the real route.
- The component reads the current locale itself; pass it explicitly across
  isolated requests the framework does not share context with.

## Editorial data

API or CMS content is validated at its boundary and rendered as content. It is
separate from reusable site UI strings, and external HTML goes through the
project's sanitizer (`samline-frontend`).

## Verify

- **Pseudo-locale.** Provide a development-only pseudo-locale that lengthens
  every dictionary string (for example by padding it). Switch it on and look for
  text that did not change: that text is hardcoded outside the dictionaries.
  It also exposes overflow before a long language does.
- Check the longest active locale, long names, single characters and large
  numbers at 320 px and at each configured breakpoint (`samline-frontend`).
- Do not claim a language is covered because the key exists: read the rendered
  page in that locale.

## Known traps

- Some CMS and APIs compare locale codes literally (`es-MX` ≠ `es-mx`): normalize
  codes in one place and compare exactly.
- With a CMS, verify the locale code in the admin UI as well as in the API
  response; a locale can exist in one and be missing or differently cased in the
  other.
