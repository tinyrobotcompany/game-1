# AGENTS.md: game-1

Project instructions for every coding agent working in this repository (Claude Code, Codex). They refine Simon's global engineering standard (`~/.codex/AGENTS.md`, imported by `~/.claude/CLAUDE.md`). They never replace or weaken it. If a rule here seems to conflict with the global standard, stop and show Simon both rules. Simon decides.

## What we are building

A browser mystery game in which AI agents write the case, the story and some of the rules as the player goes, so every run is different. Only the culprit is fixed at the start, and the game code enforces it. A rules keeper agent stops the story from contradicting it. There is a ticking clock, one accusation and a full reveal.

- Product requirements: [docs/PRD.md](docs/PRD.md). Requirement IDs (`RUN-01`, `NFR-04`…) are stable; cite them in issues, tests and PRs.
- Architecture decisions: [docs/adr/README.md](docs/adr/README.md). ADR-0001 to ADR-0005 record the stack changes from the standard, and ADR-0006 the game architecture.
- Owner: Simon. Builders: Claude Code and Codex.

## Approved constraints

Do not change these without a new ADR approved by Simon:

- **Local only** for the first version: no Azure, no Bicep, no deployment (ADR-0003).
- **Backend:** ASP.NET Core minimal API on .NET 10 in `backend/`, with clean-architecture layers (Domain, Application, Infrastructure, Api). Turns stream to the browser over Server-Sent Events (ADR-0001).
- **Frontend:** Next.js with TypeScript in `frontend/`. Create it only with `npx create-next-app@latest frontend --yes`, and keep the generated structure as generated.
- **State:** in memory only. One active run, with a size limit. The culprit is never sent to the browser before the accusation (ADR-0002, PRD NFR-04). The size limit bounds the images. The run itself, including its culprit and established facts, must never be evicted while the run is active. Test this by filling the image budget and checking that the run survives.
- **Secrets:** API keys live in .NET user-secrets, read only by the backend. Never commit, log or print a key (ADR-0004, PRD NFR-03).
- **AI:** Microsoft Agent Framework (.NET). Claude and OpenAI sit behind one model router; images come from OpenAI `gpt-image-2`, and prompts live in the prompt registry (ADR-0005).
- **Fixed rules are code:** the culprit, the turn limit, the single accusation and the reveal live in the Domain layer. No model output can change them (ADR-0006, PRD NFR-05).
- **No Python** anywhere in the repository.

## Repository layout (as it is today)

| Path | What it holds |
|---|---|
| `docs/PRD.md`, `docs/adr/` | Approved product requirements and decisions |
| `scripts/test.sh` | The single validation entry point (hook and CI) |
| `scripts/security.sh` | The local security command |
| `scripts/setup-hooks.sh` | Activates `.githooks/` for this clone |
| `.githooks/pre-commit` | Runs `sh scripts/test.sh --staged` |
| `.github/workflows/`, `.github/scripts/` | CI, security audit, Codex Review, releases, the ruleset, and their tests |
| `.changeset/` | Release notes, one per releasable PR |

**Future, not yet created:** `backend/` (gate g1) and `frontend/` (gate g1). As soon as each folder exists, `scripts/test.sh` runs its tests. For the backend, `backend/` needs exactly one solution file, a `global.json` and `packages.lock.json` files. Every `*.Tests` project must also reference the `coverlet.msbuild` package, pinned and locked. `dotnet new xunit` adds only `coverlet.collector`, and without `coverlet.msbuild` the 80% threshold is silently ignored. Check that the coverage table appears in the test output. Known gap: `scripts/test.sh` does not yet fail when it is missing; that fix belongs in its own PR. For the frontend, `create-next-app` alone is not enough: the PR that creates `frontend/` must also add Vitest as the official Next.js Vitest guide describes, with an 80% line threshold in `vitest.config.mts`. Without that threshold, the gate is missing. When you add `backend/`, also add C# to CodeQL in `.github/workflows/security-audit.yaml` and a `nuget` entry to `.github/dependabot.yml`. When you add `frontend/`, add an `npm` entry to Dependabot.

## Commands

Verified on 2026-12-26 on the root commit:

```sh
sh scripts/setup-hooks.sh      # once per clone; check with: git config core.hooksPath
sh scripts/test.sh             # all tests; fails on any failure, zero discovered tests, or coverage < 80%
sh scripts/security.sh         # secret scans, workflow pins and permissions, dependency audits (needs Go)
```

The pre-commit hook runs `sh scripts/test.sh --staged` on every commit and validates the staged snapshot. CI runs `sh scripts/test.sh` in the `CI Required` job.

## How to work

- **Branches and worktrees:** follow `branch-discipline`. Sync `main`, then create one branch per issue and a worktree under `.worktrees/`. Branch names: `<feature|feat|fix|chore|docs|refactor|test|ci>/<short-description>`.
- **PR titles:** Conventional Commits, for example `feat(backend): add run store`.
- **Tests first:** Red → Green → Refactor. State the behaviours, cite the PRD IDs, and run each test red before writing code. Record the red and green runs in the PR's Instruction check.
- **Coverage:** unit line coverage is at least 80% for the backend and for the frontend. The Domain layer's fixed rules are tested exhaustively. Never lower a gate or exclude files from it.
- **AI in tests:** unit tests use fake model clients and recorded responses only, with no live keys or network (PRD NFR-06). Live-model evals run only when Simon starts them.
- **Changesets:** one `.changeset/<lowercase-ascii-name>.md` for every releasable PR. Docs-only PRs are exempt. Use lowercase ASCII names only (see the README's known gaps).
- **Never** use `--no-verify`, weaken a hook, test, check or ruleset, force-push, merge, or start a workflow by hand.
- **Before every push:** run the local review of the whole branch against `main`, fix significant findings test-first, then push once. Keep each PR diff well under 120,000 characters, and split the work when it would not be.
- **Approval:** only Simon merges.

## Proof-of-concept exceptions (Simon, 2026-12-26)

Simon has accepted these gaps while this project is a proof of concept. Every one of them must be closed before the game is opened to anyone else:

- The repository is **public**, because tinyrobotcompany is on GitHub Free, where private repositories get no rulesets or code scanning. No licence has been chosen yet.
- **No repository secrets** are set: no `OPENAI_API_KEY` and no `REPO_ADMIN_TOKEN`. So `Codex Review` fails on every PR, and the required-checks ruleset has **not** been applied, which leaves `main` unprotected. Do not treat a red `Codex Review` caused by the missing key as a finding about your change. Say in the report that it fails for this reason.
- The README lists the known gaps in the inherited controls. Do not build on them without fixing them first.

## Where the approved documents are out of date

`docs/PRD.md` and `docs/adr/` are kept byte for byte as Simon approved them: the PRD at A2 on 2026-12-23, the ADRs at A3 on 2026-12-24. They were written before the repository existed, so a few statements are out of date. Until Simon approves revised documents, these facts apply:

- The PRD **was approved** (A2), and the six ADRs exist and were approved (A3). The PRD header still says "Draft for review (A2)" and "Pending: five ADRs"; ignore that.
- The repository **exists**: it is public, and CI runs on every PR. Where the PRD's non-goals, its open decision on the licence, ADR-0003 or ADR-0004 say there is no GitHub repository or that it stays private, the proof-of-concept exceptions above apply instead.

**Open decision for Simon (security), not yet in the PRD:** NFR-01 and ADR-0001 let the backend listen on the home network so a phone can play. The API has no sign-in, though, so any device on that network could start runs and spend the paid Claude and OpenAI credits. The proposal: listen on loopback by default, allow the home network only by explicit opt-in, and add a per-session token and a strict CORS origin. Until Simon decides, any backend change that listens beyond loopback must stop and ask him.

## Return report

End every piece of work with this report:

```
AGENT: <name>
Baseline SHA / worktree: <sha> / <path>
PR(s): <links, in merge order>
Diff size vs main: <characters per PR>
Changes: <bullets, citing PRD and ADR IDs>
Tests and evidence: <commands, pass/fail, counts; red run then green run>
Unresolved findings: <bullets>
Cross-component requests: <bullets, or "none">
Risks and readiness: <bullets; "ready for review" or why not>
Questions for Simon: <numbered, or "none">
```

Distinguish executed tests, source inspection and inferred behaviour. Never report a check you did not run as passed.
