#!/usr/bin/env node
// Finds layout defects that look fine in code: misaligned icons, option groups
// that align differently, clipped control labels and page overflow.
// Run it from a project that has Playwright installed. Read-only.

import { createRequire } from "node:module";
import { join } from "node:path";

const usage = `node scan.mjs <url...> [--widths 320,390,768,1440] [--themes light,dark] [--theme-attr data-theme] [--json]

  --theme-attr  Also set this attribute on <html>, for sites with a manual theme
Exit code: 0 no findings, 1 findings, 2 could not run`;

const stop = (message) => {
  console.error(message);
  process.exit(2);
};

const urls = [];
const opts = { widths: "320,390,768,1440", themes: "light,dark" };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const name = argv[i].replace(/^--/, "");
  if (argv[i] === "--json") opts.json = true;
  else if (["--widths", "--themes", "--theme-attr"].includes(argv[i])) {
    if (!argv[i + 1] || argv[i + 1].startsWith("--"))
      stop(`Missing value for ${argv[i]}\n\n${usage}`);
    opts[name] = argv[++i];
  } else if (argv[i].startsWith("--")) stop(usage);
  else urls.push(argv[i]);
}
const widths = opts.widths.split(",").map(Number);
const themes = opts.themes.split(",");
if (
  !urls.length ||
  widths.some((w) => !(w > 0)) ||
  themes.some((t) => !["light", "dark"].includes(t))
)
  stop(usage);

// Playwright belongs to the project, not to this skill.
const require = createRequire(join(process.cwd(), "package.json"));
const load = () => {
  for (const name of ["@playwright/test", "playwright"]) {
    try {
      return require(name);
    } catch {}
  }
  return stop("Playwright is not installed in this project.");
};

const audit = () => {
  const out = [];
  const CONTROL =
    "a, button, summary, label, [role=button], [role=tab], [role=radio], [role=option], [role=menuitem]";
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return (
      r.width > 1 &&
      r.height > 1 &&
      el.checkVisibility({ visibilityProperty: true })
    );
  };
  const text = (el) => el.textContent.trim().replace(/\s+/g, " ");
  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${[...el.classList]
      .slice(0, 2)
      .map((c) => `.${c}`)
      .join("")} "${text(el).slice(0, 32)}"`;
  // Line boxes of the visible text inside an element.
  const lines = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent.trim() || node.parentElement.closest("svg"))
        continue;
      if (!visible(node.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rects.push(...range.getClientRects());
    }
    return rects.filter((r) => r.width > 1);
  };
  const midY = (r) => r.top + r.height / 2;

  // 1. Icon center against the first text line, or against the whole text block
  // (a disclosure arrow beside a question that wraps).
  for (const svg of document.querySelectorAll("svg")) {
    const row = svg.parentElement;
    if (!row || !visible(svg)) continue;
    const icon = svg.getBoundingClientRect();
    if (icon.height > 40) continue; // an illustration, not an icon
    const rects = lines(row);
    const line = rects[0];
    if (!line) continue;
    const stacked = line.left < icon.right - 1 && line.right > icon.left + 1;
    if (stacked || Math.abs(midY(line) - midY(icon)) > 40) continue;
    const off = midY(icon) - midY(line);
    const block =
      (line.top + Math.max(...rects.map((r) => r.bottom))) / 2 - midY(icon);
    if (Math.abs(off) > 2.5 && Math.abs(block) > 2.5)
      out.push({
        check: "icon-text",
        detail: `icon ${off.toFixed(1)}px from its text center`,
        where: name(row),
      });
  }

  // 2. Options of one group must align their content the same way.
  const alignOf = (el) => {
    const box = el.getBoundingClientRect();
    const parts = [
      ...lines(el),
      ...[...el.querySelectorAll("svg")]
        .filter(visible)
        .map((s) => s.getBoundingClientRect()),
    ];
    if (!parts.length) return null;
    const gap = (a, b) => {
      const start = Math.min(...parts.map((p) => p[a])) - box[a];
      const end = box[b] - Math.max(...parts.map((p) => p[b]));
      // Content that fills its box has no alignment to compare.
      if (start < 3 && end < 3) return null;
      if (Math.abs(start - end) <= 3) return "center";
      return start < end ? "start" : "end";
    };
    return { x: gap("left", "right"), y: gap("top", "bottom") };
  };
  for (const parent of document.querySelectorAll("body *")) {
    const items = [...parent.children].filter((c) => visible(c) && text(c));
    if (items.length < 2 || items.length > 8) continue;
    const first = items[0].getBoundingClientRect();
    const alike = items.every((c) => {
      const r = c.getBoundingClientRect();
      return (
        c.tagName === items[0].tagName &&
        r.height < 80 &&
        Math.abs(r.top - first.top) < 2 &&
        Math.abs(r.width - first.width) < 2
      );
    });
    // Equal boxes in one row: a segmented control, tabs or a button pair.
    if (!alike) continue;
    const aligned = items.map(alignOf);
    // A box that hugs its text has no vertical alignment to compare.
    const axes = first.height < 28 ? ["x"] : ["x", "y"];
    for (const axis of axes) {
      const kinds = new Set(aligned.map((a) => a?.[axis]).filter(Boolean));
      if (kinds.size > 1 && kinds.has("center"))
        out.push({
          check: "group-alignment",
          detail: `options align differently (${axis}): ${items
            .map((c, i) => `${text(c).slice(0, 16)}=${aligned[i]?.[axis]}`)
            .join(", ")}`,
          where: name(parent),
        });
    }
  }

  // 3. Text that leaves its control.
  for (const el of document.querySelectorAll(CONTROL)) {
    const style = getComputedStyle(el);
    if (!visible(el) || style.display === "inline") continue;
    if (style.textOverflow === "ellipsis") continue; // truncated on purpose
    const box = el.getBoundingClientRect();
    const spill = Math.max(
      0,
      ...lines(el).map((r) =>
        Math.max(r.right - box.right, box.left - r.left, r.bottom - box.bottom),
      ),
    );
    if (spill > 2)
      out.push({
        check: "control-text",
        detail: `text leaves the control by ${spill.toFixed(1)}px`,
        where: name(el),
      });
  }

  // 4. Horizontal page overflow.
  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth + 1)
    out.push({
      check: "page-overflow",
      detail: `page is ${root.scrollWidth - root.clientWidth}px too wide`,
      where: "html",
    });
  return out;
};

const { chromium } = load();
const browser = await chromium
  .launch()
  .catch((error) => stop(`Could not start Chromium: ${error.message}`));
const found = new Map();
try {
  for (const url of urls)
    for (const theme of themes)
      for (const width of widths) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          colorScheme: theme,
          reducedMotion: "reduce",
        });
        const response = await page.goto(url, { waitUntil: "load" });
        if (response && !response.ok())
          throw new Error(`${url} answered ${response.status()}`);
        if (opts["theme-attr"])
          await page.evaluate(
            ([attr, value]) =>
              document.documentElement.setAttribute(attr, value),
            [opts["theme-attr"], theme],
          );
        await page.evaluate(() => document.fonts.ready);
        for (const item of await page.evaluate(audit)) {
          const key = [url, item.check, item.where, item.detail].join("|");
          const entry = found.get(key) ?? { url, ...item, seen: [] };
          entry.seen.push(`${width} ${theme}`);
          found.set(key, entry);
        }
        await page.close();
      }
} catch (error) {
  await browser.close();
  stop(error.message);
}
await browser.close();

const findings = [...found.values()];
if (opts.json) console.log(JSON.stringify(findings, null, 2));
else {
  for (const f of findings)
    console.log(
      `${f.check}  ${f.where}\n  ${f.detail}\n  ${f.url} at ${f.seen.join(", ")}`,
    );
  console.log(
    `${findings.length} findings in ${urls.length * widths.length * themes.length} renders`,
  );
}
process.exitCode = findings.length ? 1 : 0;
