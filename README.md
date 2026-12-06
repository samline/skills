# @samline/skills

Agent skills that work the way samline works: the workflow, the kickoff of a
new project, frontend and component conventions, QA and the lessons learned in
production. They are generic: any project, any stack.

## Three layers

| Layer   | Lives in                                                  | Skill names       | Example            |
| ------- | --------------------------------------------------------- | ----------------- | ------------------ |
| Generic | this package                                              | `samline-<area>`  | `samline-workflow` |
| Stack   | its starter: `@samline/astro` (Next.js and Laravel later) | `samline-<stack>` | `samline-astro`    |
| Package | each package (`@samline/drawer`, `@samline/forms`…)       | `<package>`       | `drawer`           |

A generic skill never assumes a stack. When it needs stack details it defers to
the stack skill installed next to it.

## Install

```sh
npx @samline/skills list
npx @samline/skills add --profile site --dry-run
npx @samline/skills add --profile site
npx @samline/skills check
```

`add` copies each skill into `.agents/skills/<name>/`, records it in
`skills-lock.json` with `"sourceType": "samline"` and links
`.claude/skills -> ../.agents/skills` when that link is missing. It never
replaces a skill that was edited locally unless `--force` is given. `check`
reports skills that are missing, edited locally or have an update.

Before the package is on npm, run it from a checkout:

```sh
node /path/to/skills/bin/skills.mjs add --profile site --dir .
```

## Skills

| Skill              | Use for                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| `samline-workflow` | How samline works in every project: authority, Git, tools, evidence, memory |
| `samline-catalog`  | Which @samline package solves each UI behavior                              |
| `samline-tasks`    | Task lists, QA reports and Basecamp to-dos, one task per cycle              |
| `silence`          | Opt-in minimal response mode                                                |

## Profiles

| Profile     | Skills                                           |
| ----------- | ------------------------------------------------ |
| `core`      | samline-workflow                                 |
| `site`      | samline-workflow, samline-catalog                |
| `client-qa` | samline-workflow, samline-catalog, samline-tasks |
| `library`   | samline-workflow                                 |

`silence` is opt-in: `npx @samline/skills add silence`.

## Why `.agents/skills` and not `.agents/sam/skills`

Agents discover skills one level deep in `.agents/skills/` (and Claude Code in
`.claude/skills/`). A nested folder would be invisible to them. The lock file
marks which skills are samline's (`sourceType: "samline"`).

## Integrity

`skills-index.json` records the SHA-256 of every file and a bundle hash per
skill. `add` refuses a skill whose files no longer match it. After editing a
skill, maintainers run `npx @samline/skills index`; `index --check` fails when
the index is stale. The bundle hash uses the same scheme as the autoskills
registry (sorted `path:sha256` lines), so every `computedHash` in
`skills-lock.json` has one format.

## Next to autoskills

Both tools share `.agents/skills/` and `skills-lock.json` without conflict:
autoskills keeps entries it did not write, and this tool only touches entries
with `"sourceType": "samline"`.

- Run `npx autoskills -y -a universal`. With `-a universal` it installs only into
  `.agents/skills/` and does not touch `.claude/` or `CLAUDE.md`.
- autoskills adds its `bun` skill whenever it finds `bun.lock`, `bun.lockb` or
  `bunfig.toml`. Delete it after every refresh: it teaches `bun install`.
- autoskills replaces an edited skill silently when its hash differs; this tool
  refuses unless `--force` is given.
- When `.claude/skills` is a real folder (autoskills links skills one by one
  for Claude Code), `add` links each samline skill inside it.

## Upstream skills

They are installed from their own source, never copied here. See `external` in
[skills.json](skills.json).

Every skill is written in English; agents still reply to the user in their
language.

## License

MIT, see [LICENSE.md](LICENSE.md).
