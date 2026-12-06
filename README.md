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
