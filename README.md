# samline-skills

Agent skills that encode how samline builds packages and sites: the working
method, the conventions and the lessons learned in production. One source of
truth, installed into each project like any other skill.

## Install

```sh
npx samline-skills list
npx samline-skills add --profile astro-site --dry-run
npx samline-skills add --profile astro-site
npx samline-skills check
npx samline-skills index --check   # maintainers, after editing a skill
```

`add` copies each skill into `.agents/skills/<name>/`, records it in
`skills-lock.json` with `"sourceType": "samline"` and links
`.claude/skills -> ../.agents/skills` when that link is missing. It never
replaces a skill that was edited locally unless `--force` is given. `check`
reports skills that are missing, edited locally or have an update.

Before the package is on npm, run it from this folder:

```sh
node /path/to/samline-skills/bin/samline-skills.mjs add --profile core --dir .
```

Once the repository is on GitHub, the generic installer works too:
`npx skills add samline/samline-skills -s samline-way -a universal --copy -y`.

## Profiles

| Profile          | Skills                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------- |
| core             | samline-way                                                                            |
| package          | samline-way, samline-package                                                           |
| astro-site       | samline-way, samline-catalog, samline-astro, samline-project-kickoff, view-transitions |
| client-work      | samline-way, samline-catalog, task-management-qa                                       |
| astro-maintainer | samline-astro-maintainer and the astro-site skills                                     |
| template         | samline-way, samline-package, package-site                                             |

`silence` is opt-in: `npx samline-skills add silence`.

## Why `.agents/skills` and not `.agents/sam/skills`

Agents discover skills one level deep in `.agents/skills/` (and Claude Code in
`.claude/skills/`). A nested folder would be invisible to them. The lock file
marks which skills are samline's (`sourceType: "samline"`), so they stay
distinguishable from upstream skills without a separate folder.

## Integrity

`skills-index.json` records the SHA-256 of every file and a bundle hash per
skill. `add` refuses a skill whose files no longer match it. After editing a
skill, maintainers run `samline-skills index`; `samline-skills index --check`
fails when the index is stale. The bundle hash uses the same scheme as the
autoskills registry (sorted `path:sha256` lines), so every `computedHash` in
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
  for Claude Code), `add` links each samline skill inside it instead of linking
  the whole folder.

## Upstream skills

They are installed from their own source, never copied here. See `external` in
[skills.json](skills.json).

## Status

Every skill is written in English; agents still reply to the user in their language.

`stable` skills are owned here. `frozen` skills are byte-identical copies of the
repository that owns them today; edit them there until the migration moves
ownership here.

## License

MIT, see [LICENSE.md](LICENSE.md).
