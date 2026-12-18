#!/usr/bin/env node
// Checks accent pairs (light and dark theme) against their real surfaces:
// WCAG contrast, OKLCH balance, hue drift and pairs that look alike.

import { readFileSync } from "node:fs";

const usage = `node palette.mjs <palette.json> [--json]

{
  "light": { "surfaces": ["#f2f6f1", "#ffffff"], "onAccent": "#fff4dc" },
  "dark":  { "surfaces": ["#0a2826", "#11362f"], "onAccent": "#0a2826" },
  "accents": { "drawer": { "light": "#9e366f", "dark": "#f190c8" } }
}
Exit code: 0 passes, 1 contrast failures, 2 could not run`;

const stop = (message) => {
  console.error(message);
  process.exit(2);
};
const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
if (!file || args.some((arg) => arg.startsWith("--") && arg !== "--json"))
  stop(usage);

const channels = (hex) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) stop(`Not a #rrggbb color: ${hex}`);
  return [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
};
const luminance = (hex) => {
  const [r, g, b] = channels(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const oklab = (hex) => {
  const [r, g, b] = channels(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const oklch = (hex) => {
  const [l, a, b] = oklab(hex);
  return {
    l,
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
};
const hueGap = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

const read = () => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return stop(error.message);
  }
};
const palette = read();
const THEMES = ["light", "dark"];
for (const theme of THEMES)
  if (!palette[theme]?.surfaces?.length || !palette[theme].onAccent)
    stop(`Missing ${theme}.surfaces or ${theme}.onAccent\n\n${usage}`);
const accents = Object.entries(palette.accents ?? {});
if (!accents.length) stop(usage);

const errors = [];
const warnings = [];
const rows = [];
for (const [name, pair] of accents) {
  const tone = {};
  for (const theme of THEMES) {
    const color = pair[theme];
    if (!color) stop(`${name} has no ${theme} color`);
    tone[theme] = oklch(color);
    const { surfaces, onAccent } = palette[theme];
    const worst = Math.min(
      ...[...surfaces, onAccent].map((other) => contrast(color, other)),
    );
    if (worst < 4.5)
      errors.push(`${name} ${theme}: contrast ${worst.toFixed(2)}, needs 4.5`);
    rows.push({
      name,
      theme,
      color,
      l: +tone[theme].l.toFixed(3),
      c: +tone[theme].c.toFixed(3),
      h: Math.round(tone[theme].h),
      worst: +worst.toFixed(2),
    });
  }
  const drift = hueGap(tone.light.h, tone.dark.h);
  // Hue means little in near-neutral colors.
  if (Math.min(tone.light.c, tone.dark.c) >= 0.05 && drift > 15)
    warnings.push(`${name}: hue moves ${Math.round(drift)}° between themes`);
}
for (const theme of THEMES) {
  const own = rows.filter((row) => row.theme === theme);
  const spread =
    Math.max(...own.map((r) => r.l)) - Math.min(...own.map((r) => r.l));
  if (spread > 0.12)
    warnings.push(`${theme}: lightness varies by ${spread.toFixed(2)}`);
  for (const row of own)
    if (row.c > (theme === "light" ? 0.2 : 0.16))
      warnings.push(`${row.name} ${theme}: chroma ${row.c} may look harsh`);
  for (let i = 0; i < own.length; i++)
    for (let j = i + 1; j < own.length; j++) {
      const [a, b] = [oklab(own[i].color), oklab(own[j].color)];
      const distance = Math.hypot(...a.map((v, k) => v - b[k]));
      if (distance < 0.04)
        warnings.push(`${theme}: ${own[i].name} and ${own[j].name} look alike`);
    }
}

if (args.includes("--json"))
  console.log(JSON.stringify({ rows, errors, warnings }, null, 2));
else {
  console.table(rows);
  for (const line of errors) console.log(`FAIL  ${line}`);
  for (const line of warnings) console.log(`warn  ${line}`);
  console.log(`${errors.length} failures, ${warnings.length} warnings`);
}
process.exitCode = errors.length ? 1 : 0;
