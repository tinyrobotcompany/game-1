# CLAUDE.md: game-1

All project instructions are in [AGENTS.md](AGENTS.md). Read it, [docs/PRD.md](docs/PRD.md) and [docs/adr/README.md](docs/adr/README.md) before every task. This file adds only what is specific to Claude Code.

- Load `branch-discipline` and then `test-driven-development` before any change; `ui-ux-design` for any screen; `clean-architecture` for backend layering.
- Before every push, run `/code-review medium` on the whole branch against `main` (`/code-review high` for the run store, the culprit-hiding API and the secret handling), and judge the result with `pull-request-review`.
- For Claude API work in the backend, load the `claude-api` skill and check model IDs in the Claude docs; never pick a model ID from memory.
