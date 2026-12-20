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

| Skill                 | Use for                                                                     |
| --------------------- | --------------------------------------------------------------------------- |
| `samline-workflow`    | How samline works in every project: authority, Git, tools, evidence, memory |
| `samline-kickoff`     | From a request to a running project; hands the scaffold to the stack skill  |
| `samline-frontend`    | HTML, CSS and platform: tokens, progressive enhancement, images, forms      |
| `samline-components`  | Ownership chain, component folders, variants and states                     |
| `samline-motion`      | Motion principles and the scroll reveal recipe, vanilla CSS and JS          |
| `samline-i18n`        | Visitor copy in typed dictionaries, native locale routing                   |
| `samline-qa`          | Evidence before "done": browser matrix, test policy, Lighthouse protocol    |
| `samline-visual-qa`   | Scan and fix misaligned icons, uneven groups, clipped labels, overflow      |
| `samline-palette`     | Balanced, readable accent colors for light and dark themes                  |
| `samline-design-spec` | Design and document a site before building it                               |
| `samline-debugging`   | Investigate before concluding; dependency patches; destructive commands     |
| `samline-library`     | Design and release rules for any JavaScript library                         |
| `samline-catalog`     | Which @samline package solves each UI behavior                              |
| `samline-tasks`       | Task lists, QA reports and Basecamp to-dos, one task per cycle              |
| `samline-voice`       | Opt-in: public text (posts, READMEs, releases) in samline's voice           |
| `silence`             | Opt-in minimal response mode                                                |

## Profiles

| Profile     | Skills                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| `core`      | workflow, qa, debugging                                                                                        |
| `site`      | workflow, catalog, kickoff, frontend, components, motion, i18n, qa, visual-qa, palette, design-spec, debugging |
| `client-qa` | `site` + tasks                                                                                                 |
| `library`   | workflow, library, qa, debugging                                                                               |

Names in the table omit the `samline-` prefix. `samline-voice` and `silence` are
opt-in: `npx @samline/skills add samline-voice`.

## Evals

`evals/<skill>.json` holds at least three realistic prompts per skill with the behavior
expected from an agent that uses it. They are not shipped to npm.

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
