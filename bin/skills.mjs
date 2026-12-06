#!/usr/bin/env node
// Installs the samline skill collection into a project's .agents/skills folder.
// Zero dependencies. Every write is previewed with --dry-run and never
// overwrites a modified skill unless --force is given.

import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "skills.json"), "utf8"));
const SOURCE = manifest.source;

const usage = `@samline/skills <command> [options]

Commands
  list                       Show every skill, its profiles and status
  add [names...]             Install skills (by name, or by --profile)
  check                      Compare installed skills with this collection
  index [--check]            Maintainers: write or verify skills-index.json

Options
  --profile <id>             Profile from skills.json (repeatable): ${Object.keys(manifest.profiles).join(", ")}
  --dir <path>               Project root (default: current directory)
  --dry-run                  Print what would change, write nothing
  --force                    Replace installed skills that differ from the collection
`;

const parse = (argv) => {
  const opts = {
    command: argv[0],
    names: [],
    profiles: [],
    dir: process.cwd(),
    dryRun: false,
    force: false,
    check: false,
  };
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      const next = argv[++i];
      if (next === undefined || next.startsWith("--"))
        fail(`Missing value for ${arg}`);
      return next;
    };
    if (arg === "--profile") opts.profiles.push(value());
    else if (arg === "--dir") opts.dir = resolve(value());
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--force") opts.force = true;
    else if (arg === "--check") opts.check = true;
    else if (arg.startsWith("--")) fail(`Unknown option ${arg}`);
    else opts.names.push(arg);
  }
  return opts;
};

const fail = (message) => {
  console.error(`@samline/skills: ${message}`);
  process.exit(1);
};

// Files of a skill folder, sorted, as paths relative to the folder.
const filesOf = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) =>
      relative(dir, join(entry.parentPath ?? entry.path, entry.name))
        .split(sep)
        .join("/"),
    )
    .sort();

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// Per-file hashes and the bundle hash, computed exactly like autoskills'
// registry (sorted "path:sha256" lines), so lock entries share one format.
const digestOf = (dir) => {
  const files = filesOf(dir);
  const fileHashes = Object.fromEntries(
    files.map((file) => [file, sha256(readFileSync(join(dir, file)))]),
  );
  const bundleHash = sha256(
    files
      .map((file) => `${file}:${fileHashes[file]}`)
      .sort()
      .join("\n"),
  );
  return { files, sha256: fileHashes, bundleHash };
};

const hashOf = (dir) => digestOf(dir).bundleHash;

const indexPath = join(root, "skills-index.json");

const buildIndex = () => ({
  version: manifest.version,
  skills: Object.fromEntries(
    Object.keys(manifest.skills)
      .sort()
      .map((name) => [name, digestOf(skillDir(name))]),
  ),
});

// Refuse to install a collection whose files no longer match the index
// published with it (a tampered or half-edited package).
const verifySource = (name) => {
  if (!existsSync(indexPath)) return;
  const recorded = JSON.parse(readFileSync(indexPath, "utf8")).skills?.[name];
  if (!recorded)
    fail(
      `"${name}" is missing from skills-index.json; run "npx @samline/skills index"`,
    );
  if (digestOf(skillDir(name)).bundleHash !== recorded.bundleHash)
    fail(
      `skills/${name} does not match skills-index.json; run "npx @samline/skills index" after editing`,
    );
};

const skillDir = (name) => join(root, "skills", name);

const resolveNames = (opts) => {
  const wanted = new Set(opts.names);
  for (const id of opts.profiles) {
    const profile = manifest.profiles[id];
    if (!profile)
      fail(
        `Unknown profile "${id}". Known: ${Object.keys(manifest.profiles).join(", ")}`,
      );
    for (const name of profile.skills) wanted.add(name);
  }
  if (wanted.size === 0)
    fail('Name a skill or pass --profile. Run "npx @samline/skills list".');
  for (const name of wanted) {
    const entry = manifest.skills[name];
    if (!entry) fail(`Unknown skill "${name}"`);
    if (entry.status === "retired") fail(`"${name}" is retired: ${entry.note}`);
    if (!existsSync(join(skillDir(name), "SKILL.md")))
      fail(`"${name}" is listed but skills/${name}/SKILL.md is missing`);
  }
  return [...wanted].sort();
};

const list = () => {
  for (const [id, profile] of Object.entries(manifest.profiles)) {
    console.log(
      `profile ${id}: ${profile.description}\n  ${profile.skills.join(", ")}`,
    );
  }
  console.log("");
  for (const [name, entry] of Object.entries(manifest.skills)) {
    console.log(`${name.padEnd(28)} ${entry.status.padEnd(8)} ${entry.scope}`);
  }
};

const readLock = (path) => {
  if (!existsSync(path)) return { version: 1, skills: {} };
  let lock;
  try {
    lock = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    fail(`${path} is not valid JSON; fix it before installing`);
  }
  lock.skills ??= {};
  return lock;
};

const add = (opts) => {
  const names = resolveNames(opts);
  const target = join(opts.dir, ".agents", "skills");
  const lockPath = join(opts.dir, "skills-lock.json");
  const lock = readLock(lockPath);
  const plan = [];

  for (const name of names) {
    verifySource(name);
    const from = skillDir(name);
    const to = join(target, name);
    const hash = hashOf(from);
    if (!existsSync(to)) plan.push({ name, action: "install", from, to, hash });
    else if (hashOf(to) === hash)
      plan.push({ name, action: "unchanged", from, to, hash });
    else if (opts.force) plan.push({ name, action: "replace", from, to, hash });
    else
      plan.push({
        name,
        action: "skip (differs, use --force)",
        from,
        to,
        hash,
      });
  }

  for (const step of plan)
    console.log(
      `${opts.dryRun ? "[dry-run] " : ""}${step.action.padEnd(28)} ${step.name}`,
    );
  if (opts.dryRun) return;

  for (const step of plan) {
    if (step.action === "install" || step.action === "replace") {
      rmSync(step.to, { recursive: true, force: true });
      mkdirSync(dirname(step.to), { recursive: true });
      cpSync(step.from, step.to, {
        recursive: true,
        filter: (src) => !src.endsWith(".DS_Store"),
      });
    }
    if (!step.action.startsWith("skip")) {
      lock.skills[step.name] = {
        source: SOURCE,
        sourceType: "samline",
        version: manifest.version,
        computedHash: step.hash,
      };
    }
  }
  lock.skills = Object.fromEntries(
    Object.entries(lock.skills).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);

  // Claude Code reads .claude/skills; point it at the shared tree once.
  const claudeSkills = join(opts.dir, ".claude", "skills");
  const stat = (() => {
    try {
      return lstatSync(claudeSkills);
    } catch {
      return null;
    }
  })();
  if (!stat) {
    try {
      mkdirSync(dirname(claudeSkills), { recursive: true });
      symlinkSync("../.agents/skills", claudeSkills);
      console.log("linked .claude/skills -> ../.agents/skills");
    } catch (error) {
      console.warn(
        `Could not link .claude/skills (${error.code}). Create it by hand: .claude/skills -> ../.agents/skills`,
      );
    }
  } else if (!stat.isSymbolicLink()) {
    // A real folder (autoskills links one skill at a time): link each skill.
    for (const step of plan) {
      if (step.action.startsWith("skip")) continue;
      const link = join(claudeSkills, step.name);
      const wanted = `../../.agents/skills/${step.name}`;
      let current = null;
      try {
        current = lstatSync(link);
      } catch {}
      if (!current) {
        try {
          symlinkSync(wanted, link);
          console.log(`linked .claude/skills/${step.name}`);
        } catch (error) {
          console.warn(
            `Could not link .claude/skills/${step.name} (${error.code})`,
          );
        }
      } else if (!current.isSymbolicLink() || readlinkSync(link) !== wanted) {
        console.warn(
          `.claude/skills/${step.name} exists and is not a link to ${wanted}: Claude Code reads that copy. Merge it first.`,
        );
      }
    }
  } else if (readlinkSync(claudeSkills) !== "../.agents/skills") {
    console.warn(
      ".claude/skills links somewhere other than ../.agents/skills: Claude Code will not see these skills.",
    );
  }
};

const index = (opts) => {
  const fresh = buildIndex();
  const text = `${JSON.stringify(fresh, null, 2)}\n`;
  if (opts.check) {
    const current = existsSync(indexPath)
      ? JSON.stringify(JSON.parse(readFileSync(indexPath, "utf8")))
      : "";
    if (current !== JSON.stringify(fresh)) {
      console.error(
        'skills-index.json is stale; run "npx @samline/skills index"',
      );
      process.exitCode = 1;
    } else console.log("skills-index.json is current");
    return;
  }
  writeFileSync(indexPath, text);
  console.log(
    `wrote skills-index.json (${Object.keys(fresh.skills).length} skills)`,
  );
};

const check = (opts) => {
  const lock = readLock(join(opts.dir, "skills-lock.json"));
  let drift = 0;
  const ours = Object.entries(lock.skills).filter(
    ([, entry]) => entry.sourceType === "samline",
  );
  if (ours.length === 0)
    console.log("No samline skills recorded in skills-lock.json.");
  for (const [name, entry] of ours) {
    const installed = join(opts.dir, ".agents", "skills", name);
    const known = manifest.skills[name];
    let state = "ok";
    if (!known) state = "unknown to this collection";
    else if (known.status === "retired") state = `retired: ${known.note}`;
    else if (!existsSync(installed)) state = "missing";
    else if (hashOf(installed) !== entry.computedHash) state = "edited locally";
    else if (!existsSync(skillDir(name)))
      state = "missing from this collection";
    else if (hashOf(skillDir(name)) !== entry.computedHash)
      state = "update available";
    if (state !== "ok") drift++;
    console.log(`${state.padEnd(28)} ${name}`);
  }
  // Tool folders must only point into .agents; a real copy is a fork.
  for (const tool of [".claude", ".codex"]) {
    const folder = join(opts.dir, tool);
    if (!existsSync(folder)) continue;
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isSymbolicLink()) continue;
        if (entry.isDirectory()) walk(path);
        else if (!["settings.local.json", "launch.json"].includes(entry.name)) {
          drift++;
          console.log(
            `${"real file in tool folder".padEnd(28)} ${relative(opts.dir, path)} (move it into .agents and link it)`,
          );
        }
      }
    };
    walk(folder);
  }
  process.exitCode = drift ? 1 : 0;
};

const opts = parse(process.argv.slice(2));
if (opts.command === "list") list();
else if (opts.command === "add") add(opts);
else if (opts.command === "check") check(opts);
else if (opts.command === "index") index(opts);
else {
  console.log(usage);
  process.exitCode =
    opts.command && opts.command !== "help" && opts.command !== "--help"
      ? 1
      : 0;
}
