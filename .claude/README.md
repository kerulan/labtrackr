# .claude/

Claude Code setup for this project, shared through git so Miguel and Sam get the same behaviour. It makes the root `CLAUDE.md` work: every skill that file names is installed here.

| Folder / file | What it is |
|---|---|
| `skills/` | Instruction packs Claude loads when a task needs them (e.g. `tdd`, `testing`, `impeccable`) |
| `commands/` | Slash commands: `/setup` (project onboarding), `/plan`, `/continue` |
| `agents/` | Specialist helper agents (TDD guardian, TypeScript enforcer, impeccable reviewers, …) |
| `settings.json` | Project hooks: impeccable's design checks at session start, after edits, and at the end of a turn |
| `settings.local.json` | Personal overrides. Gitignored, never committed. |

## Where each piece came from (installed 4 Dec 2026; copies verified with `diff`)
| Source (commit) | What was copied |
|---|---|
| [citypaul/.dotfiles](https://github.com/citypaul/.dotfiles) `67d1b74`, `claude/.claude/` | 24 skills: tdd, testing, mutation-testing, test-design-reviewer, typescript-strict, functional, refactoring, expectations, planning, story-splitting, front-end-testing, react-testing, ci-debugging, hexagonal-architecture, domain-driven-design, twelve-factor, api-design, cli-design, finding-seams, characterisation-tests, storyboard, diagrams, find-skills, find-gaps. Plus all of `commands/` and `agents/` |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) `150bd17` (engine 0.1.35) | `skills/impeccable`, `agents/impeccable-*`, `settings.json` (its hooks) |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) `afa8da9` | web-quality-audit, core-web-vitals, performance, seo, accessibility, best-practices |
| [mattpocock/skills](https://github.com/mattpocock/skills) `5da0a43` | grill-me |
| [vercel/next.js](https://github.com/vercel/next.js/tree/canary/skills) canary `f9e8eef` | next-cache-components-optimizer, next-cache-components-adoption. These replaced the old `vercel-labs/next-skills`; the other two old Next.js skills became built-in Next.js docs. |

**Direction of changes:** the upstream repos are the originals. Don't edit these copies. To update, re-copy from upstream and record the new commit here.

## Not installed (named in CLAUDE.md, but not available here)
- `teach`, `visualize`: Sam's own skills, not in any public repo. Sam can add them under `skills/`.
- `pi` delegation (free Groq model): **deliberately off for Miguel** (decided 4 Dec; small savings, extra setup). Sam can keep it on his machine. Without it, Claude does those checks itself.
- Obsidian rules: refer to Sam's own vault, so they only apply on Sam's machine.

Rule: nothing else goes in this folder. Keep the table above current when skills change.
