---
name: samline-palette
description: "Choose or review accent colors that look balanced and stay readable in light and dark themes: OKLCH lightness and chroma, one hue per pair, WCAG contrast on every real surface, and no two accents that look alike. Includes a checker script. Use when picking a brand accent, adding a theme, reviewing colors that look harsh, neon or muddy, or building a family of accents. DESIGN.md and brand guidelines win."
license: MIT
---

# Accent palettes

Precedence: the user's current instructions, then the project's `AGENTS.md`,
`DESIGN.md` and brand guidelines, then this skill. A brand color is not yours to
change: if it fails, keep it for large shapes and propose a derived text tone.

## Method

1. **List the real surfaces first**: every background the accent sits on, in
   each theme, plus the text placed on the accent. The hardest surface decides,
   and it is rarely the page background: check raised panels and hover fills.
2. **Fix the hue.** It is the identity. Both themes share it; yellow is the
   exception, since its dark tone has to lean to ocher to be readable.
3. **Set lightness per theme, the same for the whole family.** It carries the
   contrast. Good starting points are OKLCH `L` 0.50 for a light theme and
   0.75 to 0.83 for a dark one.
4. **Then limit chroma.** Start under 0.17 in light and 0.14 in dark. Raw
   framework swatches jump between values, and that is what reads as neon next
   to a calm neutral.
5. **Check, then look.** Render the accent as a button, a link, small text and a
   large shape, in both themes, beside the old one. Numbers catch what cannot be
   read; only the eye catches what looks dull or muddy.

The numbers above are starting points, not limits. Saturated color can be the
right choice: follow the brand and say why.

## Check

```sh
node .agents/skills/samline-palette/scripts/palette.mjs palette.json
```

Run it without arguments to see the file format. It fails when a pair is under
4.5:1 on any listed surface. It warns about chroma over 0.20 in light or 0.16 in
dark, uneven lightness, hue
that moves between themes and accents that look alike. A warning is a reason to
look, not an error.

Contrast of borders, focus rings and large text (3:1) is not checked. Color is
never the only signal: pair it with text, an icon or a shape.

## Record

Put the final values in the project's single token file, and the surfaces,
limits and reasons in `DESIGN.md`, so the next accent follows the same rules.
