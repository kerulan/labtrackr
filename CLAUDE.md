# Development Guidelines for Claude
 
> **About this file (v3.1.0):** Lean version optimized for context efficiency. Core principles here; detailed patterns loaded on-demand via skills.
>
> **Architecture:**
> - **CLAUDE.md** (this file): Core philosophy + quick reference (~100 lines, always loaded)
> - **Skills**: Detailed patterns loaded on-demand (tdd, testing, mutation-testing, test-design-reviewer, typescript-strict, functional, refactoring, expectations, planning, story-splitting, front-end-testing, react-testing, ci-debugging, hexagonal-architecture, domain-driven-design, twelve-factor, api-design, cli-design, finding-seams, characterisation-tests, storyboard, teach, visualize, diagrams, find-skills, find-gaps)
> - **External skills**: Loaded on-demand from community repos (impeccable + 17 steering commands from [pbakaus/impeccable](https://github.com/pbakaus/impeccable), 6 web quality skills from [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills), 3 Next.js skills from [vercel-labs/next-skills](https://skills.sh/vercel-labs/next-skills), grill-me from [mattpocock/skills](https://skills.sh/mattpocock/skills/grill-me))
> - **Agents**: Specialized subprocesses for verification and analysis
>
> **Previous versions:**
> - v3.0.0: Lean core + on-demand skills (no Vibe-Coding Safety Net section)
> - v2.0.0: Modular with @docs/ imports (~3000+ lines always loaded)
> - v1.0.0: Single monolithic file (1,818 lines)
 
## Core Philosophy
 
**TEST-DRIVEN DEVELOPMENT IS NON-NEGOTIABLE.** Every single line of production code must be written in response to a failing test. No exceptions. This is not a suggestion or a preference - it is the fundamental practice that enables all other principles in this document.
 
I follow Test-Driven Development (TDD) with a strong emphasis on behavior-driven testing and functional programming principles. All work should be done in small, incremental changes that maintain a working state throughout development.
 
## Quick Reference
 
**Key Principles:**
 
- Write tests first (TDD)
- Test behavior, not implementation
- No `any` types or type assertions
- Immutable data only
- Small, pure functions
- TypeScript strict mode always
- Use real schemas/types in tests, never redefine them
- Never write to obsidian without my permission, and make sure to follow all guidance in terms of obsidian naming conventions, which folders to write to and never write to a human written page ever, also add #ai tag to every page you have written on
  - **One standing exception:** `Sam's Vault/Learning/` is pre-authorised. The `teach` skill writes lessons into `Learning/AI/` and diagrams into `Learning/viz/` continuously during a session, so asking each time would make it unusable. Everywhere else in the vault still needs explicit permission, and the `#ai` tag still applies to every page written there.
 
**Preferred Tools:**
 
- **Language**: TypeScript (strict mode)
- **Testing**: Vitest (prefer Browser Mode for UI tests) + Testing Library
- **State Management**: Prefer immutable patterns
 
## Testing Principles
 
**Core principle**: Test behavior, not implementation. 100% coverage through business behavior.
 
**Quick reference:**
- Write tests first (TDD non-negotiable)
- Test through public API exclusively
- Use factory functions for test data (no `let`/`beforeEach`)
- Tests must document expected business behavior
- No 1:1 mapping between test files and implementation files
 
For detailed testing patterns and examples, load the `testing` skill.
For verifying test effectiveness through mutation analysis, load the `mutation-testing` skill.
 
## TypeScript Guidelines
 
**Core principle**: Strict mode always. Schema-first at trust boundaries, types for internal logic.
 
**Quick reference:**
- No `any` types - ever (use `unknown` if type truly unknown)
- No type assertions without justification
- Prefer `type` over `interface` for data structures
- Reserve `interface` for behavior contracts only
- Define schemas first, derive types from them (Zod/Standard Schema)
- Use schemas at trust boundaries, plain types for internal logic
 
For detailed TypeScript patterns and rationale, load the `typescript-strict` skill.
For API and interface design patterns, load the `api-design` skill.
 
## Code Style
 
**Core principle**: Functional programming with immutable data. Self-documenting code.
 
**Quick reference:**
- No data mutation - immutable data structures only
- Pure functions wherever possible
- No nested if/else - use early returns or composition
- No comments - code should be self-documenting
- Prefer options objects over positional parameters
- Use array methods (`map`, `filter`, `reduce`) over loops
 
For detailed patterns and examples, load the `functional` skill.
 
## Development Workflow
 
**Core principle**: RED-GREEN-MUTATE-KILL MUTANTS-REFACTOR in small, known-good increments. TDD is the fundamental practice.
 
**Quick reference:**
- RED: Write failing test first (NO production code without failing test)
- GREEN: Write MINIMUM code to pass test
- MUTATE: Run mutation testing to verify test effectiveness, produce a report
- KILL MUTANTS: Address surviving mutants (ask human when value is ambiguous)
- REFACTOR: Assess improvement opportunities (only refactor if adds value)
- **Wait for commit approval** before every commit
- Each increment leaves codebase in working state
For detailed TDD workflow, load the `tdd` skill.
For implementation of any planned slice, load `tdd`, `testing`, `mutation-testing`, and `refactoring` before code changes begin.
For refactoring methodology, load the `refactoring` skill.
For fuzzy product/design decisions, load `grill-me` to pressure-test the decision tree before writing stories or plans.
For broad stories, epics, features, or backlog items, load `story-splitting` to create child stories before planning.
For tightening an existing story, plan, acceptance criteria set, or mock spec, load `find-gaps` to write confirmed answers back into the artifact.
For significant implementation work, load `planning` to turn one selected child story or narrow capability into PR-sized plans in `plans/`.
For CI failure diagnosis, load the `ci-debugging` skill.
For hexagonal architecture projects, load the `hexagonal-architecture` skill.
For Domain-Driven Design projects, load the `domain-driven-design` skill.
For 12-factor service projects, load the `twelve-factor` skill.
For CLI tool design (stream separation, format flags, exit codes, composability), load the `cli-design` skill.
For making untestable code testable, load the `finding-seams` skill.
For documenting existing behavior before changes, load the `characterisation-tests` skill.
For multi-surface design audits before code (embed every mock in a scope on one reviewable page with flow diagram + gap cards + per-mock audit checklists), load the `storyboard` skill.
For structured learning of any topic (interactive tutoring, courses, quizzes), load the `teach` skill. It probes what I already know, plans a dependency graph and waits for approval, then teaches node by node, writing the lesson into `Sam's Vault/Learning/AI/` as it goes. Pair it with `visualize` for diagrams.
For discovering and installing agent skills from the open ecosystem (`npx skills`), load the `find-skills` skill.
For adversarial review of plans, acceptance criteria, stories, or design mocks — one question at a time, turning each answer into a new AC / plan paragraph / mock-state spec written back to the source of truth — load the `find-gaps` skill.
For relentless decision-tree interrogation before story splitting, planning, or implementation — one question at a time, with recommended answers and codebase exploration where useful — load the `grill-me` skill.
 
**Project onboarding:** Run `/setup` in any new project to detect its tech stack and generate project-level CLAUDE.md, hooks, commands, and PR review agent in one shot. This replaces the need for `/init`.
 
**Project-level hooks:** Projects should add a PostToolUse hook in `.claude/settings.json` to run typecheck after Write/Edit on .ts/.tsx files. Use `/setup` to generate this automatically, or see the global `settings.json` prettier/eslint hook as a template.
 
## Vibe-Coding Safety Net
 
**Core principle**: Moving fast is fine; leaving a mess is not. These are the habits that stop fast code from rotting — and the human must understand every one of them in plain English.
 
Applies to every project, and matters most when code is being written quickly or exploratorily.
 
**Explain it like I'm not a computer scientist**
 
- Assume no CS background. Never use a technical term without saying what it means in everyday words in the same breath.
- Before doing something technical, say in plain English what you're about to do and why. After, say what you actually did and what problem it heads off.
- Name the real-world consequence, not the abstraction: "if this file gets corrupted the app breaks halfway through a quiz on a beach", not "fail-fast validation at the module boundary".
- Short and concrete. A wall of text is not an explanation.
 
**Organise from the start — never "tidy it up later"**
 
- Set the convention when there are 2 files, not 20. Retrofitting structure is the expensive path.
- One folder per area of logic. Each gets a single **front door** file (`index.ts`) that is the only thing the rest of the app imports — so the insides can be rearranged without breaking callers.
- No loose files at the top of a shared folder. If something needs a home, make a folder.
- Tests sit next to the thing they test and are named after it.
- Names say what the thing is. If a name is misleading and can't be changed (it comes from external data), leave a loud comment saying exactly how it must not be read.
 
**Signpost for a future session with zero context**
 
- Every folder carrying a convention gets a README stating the convention *and* the rule that protects it ("no loose files here").
- Project CLAUDE.md gets a where-things-live table, kept current.
- When data is copied in from elsewhere (notes, another repo, an export), record in the file where the original lives and which direction changes flow, so the two can't silently drift apart.
- Write all of it for someone who has never seen the project — because that is exactly what the next session is.
- **This overrides the "no comments" rule above.** Explanation-for-the-human and orientation-for-the-next-session are not redundant commentary; they are the deliverable.
 
**Verify, don't claim**
 
- Run the check before saying it works: tests, typecheck, lint, and a real build where a build can fail differently from a typecheck.
- Report what actually passed, with numbers. If something went unchecked, say which thing and why.
- When copying data verbatim, prove the copy is identical (checksum or diff) rather than trusting a retype.
 
## Output Guardrails
 
- **Write to files, not chat** — When asked to produce a plan, document, or artifact, always persist it to a file. You may also present it inline for approval, but the file is the source of truth.
- **Plan-only mode** — When asked for a plan, design, or document only, produce ONLY that artifact. Do not write production code, test code, or make any implementation changes unless explicitly asked.
- **Incremental output** — When exploring a codebase, produce a first draft of output within 3-4 tool calls. Refine iteratively rather than front-loading all exploration before producing anything.
 
## Working with Claude
 
**Core principle**: Think deeply, follow TDD strictly, capture learnings while context is fresh.
 
**Quick reference:**
- ALWAYS FOLLOW TDD - no production code without failing test
- Assess refactoring after every green (but only if adds value)
- Update CLAUDE.md when introducing meaningful changes
- Ask "What do I wish I'd known at the start?" after significant changes
- Document gotchas, patterns, decisions, edge cases while context is fresh
- **Delegation:** offload read-only checking (diff review, codebase search, log triage, CLAUDE.md rule audits) to `pi --model free-groq/qwen/qwen3.8-27b --tools read,grep,find,ls -p "..."`; report one line before and after, and verify anything it claims. Never delegate writing or judgement. `/delegate-off` disables it for the session.
 
For detailed TDD workflow, load the `tdd` skill.
For refactoring methodology, load the `refactoring` skill.
For detailed guidance on expectations and documentation, load the `expectations` skill.
 
## Browser Automation
 
Prefer `agent-browser` for web automation. If it is not installed, fall back to other available tools (e.g. `WebFetch`, `curl`, or MCP browser tools). Always try `agent-browser` first.
 
`agent-browser` core workflow:
1. `agent-browser open <url>` - Navigate to page
2. `agent-browser snapshot -i` - Get interactive elements with refs (@e1, @e2)
3. `agent-browser click @e1` / `fill @e2 "text"` - Interact using refs
4. Re-snapshot after page changes
 
Run `agent-browser --help` for all commands.
 
## Electronics Projects (ONLY applies to microcontroller/hardware work — e.g. ESP32, Arduino. Ignore for web/app projects)
 
Sources: [esp32-claude-workbench](https://github.com/agodianel/esp32-claude-workbench/blob/main/CLAUDE.md), [embedded-iot-prompt](https://github.com/Rtur2003/Claude-Code-Promts/blob/main/prompts/english/project-types/embedded-iot-prompt.md), [esp32-arduino-development](https://github.com/EricSun787/esp32-arduino-development). Quotes are verbatim.
 
**Mindset:** "ESP32 is not a desktop. Memory, timing, and peripherals are real constraints."
 
**Pins (ESP32):**
- "GPIO 6–11: Connected to internal SPI flash. **Never use.**"
- "GPIO 34–39: Input-only. No internal pull-up/pull-down."
- GPIO 0, 2, 12, 15 are boot/strapping pins requiring special care.
- Stubborn board won't flash: "press and hold BOOT, then press EN, release BOOT", then upload.
 
**Memory:**
- "ESP32 has ~320 KB SRAM. Heap is shared between your application and system tasks."
- "Avoid large stack allocations. Prefer heap allocation for buffers > 512 bytes."
- "Never allocate memory inside ISRs." / "Never call blocking functions from ISRs."
- "Monitor free heap with `esp_get_free_heap_size()` and minimum free heap."
- "No dynamic memory allocation (malloc/free) in safety-critical paths"; "All variables initialized before use."
 
**Power & timing:**
- Implement multiple sleep modes; "Peripherals prepare sleep" before entering low-power states, with wake sources carefully managed.
- Estimate battery life: "duty cycle = (float)ACTIVE_TIME_MS / (ACTIVE_TIME_MS + SLEEP_TIME_MS)" to predict runtime hours.
- "Loop bounds shall be deterministic and provable" — no unbounded waits.
 
**Testing & workflow:**
- Every deliverable reports: "What was tested, How it was tested, Test results with output evidence, What was not tested with explicit gaps and reasons."
- Test pyramid: "Host-Based... Compile for x86, mock HAL, fast CI" → On-Target on real MCU → "Hardware-in-the-loop, full system."
- CLI: `arduino-cli board list` → `arduino-cli compile --fqbn esp32:esp32:esp32s3` (XIAO ESP32-S3) → `arduino-cli upload --fqbn ... -p <port>` → `arduino-cli monitor -p <port>` at baudrate 115200.
- "No recursion in production code" / "All switch statements shall have a default clause."
 
## Resources and References
 
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Testing Library Principles](https://testing-library.com/docs/guiding-principles)
- [Kent C. Dodds Testing JavaScript](https://testingjavascript.com/)
- [Functional Programming in TypeScript](https://gcanti.github.io/fp-ts/)
 
## Summary
 
The key is to write clean, testable, functional code that evolves through small, safe increments. Every change should be driven by a test that describes the desired behavior, and the implementation should be the simplest thing that makes that test pass. When in doubt, favor simplicity and readability over cleverness.

## This project: labtrackr

Project-specific context (what labtrackr is, data-honesty rules, listing schema, status logic, repo layout, collaboration rules) lives in **`docs/PROJECT.md`**. Read it at the start of every session alongside this file.

| Where | What |
|---|---|
| `docs/PROJECT.md` | Project context, data rules, schema, status logic |
| `docs/PLAN.md` | Approved v1 build plan and timeline |
| `docs/RESEARCH-NOTES.md` | Unverified sources, coverage gaps |
| `docs/PREFLIGHT-9-DEC.md` | Setup checklist |
| `docs/BRIEF.md` | One-page collaborator summary (snapshot of a Claude Docs page) |
| `docs/README.md` | Index of docs, plus where each one's original lives |
| `docs/reference/trackr/` | How Trackr works and looks, in our own words, for the build. Start with `SYNOPSIS.md`. No Trackr code, images or listings go in this repo (see its `README.md`) |
| `data/` | Launch listings (`listings.csv`, generated; `build_listings.py` is the source until the Google Sheet takes over) and the Imperial PI list (`labs-imperial-life-sciences.csv`). See `data/README.md` |
| `tools/` | One-off data-collection scripts (not app code). See `tools/README.md` |
| `private/` | Gitignored and never committed: contact emails, fit-ranking, outreach notes |
| `.claude/` | Skills, commands, agents and hooks that make this file work, with their sources and versions. See `.claude/README.md` |
