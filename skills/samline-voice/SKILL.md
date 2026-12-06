---
name: samline-voice
description: OPT-IN. Write public text in the owner's own plain voice, such as posts for X and LinkedIn, GitHub READMEs, release notes, profile text and project descriptions, without AI tells. Use only when the user asks for public text to publish; never for code comments, commits, internal docs or normal replies. Covers banned patterns, claims, describing packages and client work, and showing text with its visual. Text may be Spanish or English as requested. Project AGENTS.md wins.
license: MIT
---

# Public text in the owner's voice

Applies only when the user asks for public text: a post, a GitHub README or
release, a LinkedIn or X text, a profile or project description. Do not apply it
to code, commits, internal notes or ordinary replies. The project's `AGENTS.md`
and the user's current instructions win.

## Voice

- Write like the owner talks: short direct sentences, relaxed, professional but
  not stiff. Explain tech plainly by what it costs and what you get.
- Spanish is Mexican Spanish. No Spain idioms. Prefer the standard word over a
  regionalism that is hard to explain. Keep the warmth and prefer plain words.
- English text (GitHub) uses the same plain casual voice.
- Read the owner's earlier published text when it exists and match it.
- LinkedIn stays Spanish-only unless the user asks otherwise; do not propose
  translated profiles.
- X posts fit 280 characters; count before showing.
- Draft and show the text before anything is published (see `samline-workflow`
  for approvals).

## Banned AI tells

- Emojis, including greetings such as a waving hand.
- "Not X, but Y" constructions in any language ("no es X, es Y").
- Brochure slogans and taglines.
- Triads of adjectives or parallel three-item lists.
- Middle-dot separators and ellipsis lists.
- Lead-ins such as "Here:" before a list of links.
- Call-to-action filler ("read me in the comments", "swipe", "save this post").
- Stiff, mechanical descriptions of the owner, such as accessibility checklists.

Reason: readers recognize these patterns, and trust drops when text sounds
generated.

## Claims

- No unsupported claims. Do not state absolutes ("zero dependencies", "works
  everywhere") unless verified for that exact package or project.
- Describe a package by its full job, never by one feature. A forms package
  handles management, validation and reactivity, not only validation.
- Never claim services or skills the owner has not confirmed they offer.
- Do not describe the owner with claims you cannot source from the user.

## Work and clients

- The owner's own packages and projects may be named, with non-confidential
  details.
- Describe employer or client work in general terms; never imply a client
  relationship.
- Never read or quote secrets or `.env` files from project repositories.

## Posts and visuals

- Every post keeps its full written text and also carries its own visual
  (carousel, code card, diagram, demo). The visual summarizes or shows the idea;
  it never replaces the text.
- Show the text and the image together before scheduling or publishing.
- A LinkedIn carousel is uploaded as a PDF document; explain it as a swipeable
  carousel that LinkedIn asks for as a PDF.
- Reuse the visual conventions the owner already agreed (format, size, colors,
  footer) instead of inventing new ones.

The language rule for posts does not change repository docs, which stay English.
