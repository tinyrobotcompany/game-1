---
"game-1": minor
---
Repository foundation: one validation entry point (`scripts/test.sh`) shared by the pre-commit hook and CI, with an 80% unit coverage gate for the backend and frontend once they exist; branch name and PR title checks; a full-history secret scan, workflow pin and permission checks, dependency audits and CodeQL; a single Codex Review; changeset-driven releases; and the five required checks on main. Run `sh scripts/setup-hooks.sh` once in each clone.
