# game-1

A browser mystery game whose cases, story and rules are written by AI agents as you play. This commit holds only the repository foundation: the delivery controls every later change goes through. The product documents, decisions and agent instructions arrive in the first pull request, and the game itself in later ones.

## One-time setup

Requirements: Git, Node.js 26 or later, and Go (only for the local secret scan). The .NET 10 SDK is needed once `backend/` exists.

```sh
git clone https://github.com/tinyrobotcompany/game-1.git
cd game-1
sh scripts/setup-hooks.sh    # sets core.hooksPath=.githooks for this clone; safe to run again
```

A plain clone does not activate the versioned hook: run `scripts/setup-hooks.sh` once in each clone. Linked worktrees under `.worktrees/` share the setting; check with `git config core.hooksPath`.

## Commands

| Command | What it does |
|---|---|
| `sh scripts/test.sh` | The single validation entry point: repository script tests, then the backend and frontend tests with the 80% unit line-coverage gate once those folders exist. CI runs the same command. |
| `sh scripts/test.sh --staged` | The same validation on the staged snapshot only. The pre-commit hook runs this, so an unstaged edit cannot hide a broken staged file. |
| `sh scripts/security.sh` | Secret scanner self-test, full-history and staged secret scans, action pins and workflow permissions, and dependency audits. |
| `npm test`, `npm run security` | Shortcuts for the two scripts above. |

The validation fails when any test fails, when a suite or test file discovers zero tests, when a backend test project runs no tests, when a lock file is stale, or when unit line coverage of the backend or the frontend is below 80%. A missing required tool fails visibly; nothing is skipped silently.

## Checks on a pull request

| Check | Workflow | Trigger | Required |
|---|---|---|---|
| Branch Name | `pr-checks.yaml` | pull request opened, edited, synchronised, reopened | yes |
| PR Title (Conventional Commits) | `pr-checks.yaml` | the same, so a title edit is re-checked | yes |
| CI Required | `ci.yaml` | pull request and push to main | yes |
| Security Scan | `security-audit.yaml` | pull request, push to main, weekly | no (feeds the aggregate) |
| CodeQL Analysis | `security-audit.yaml` | the same | no (feeds the aggregate) |
| Security Audit Required | `security-audit.yaml` | the same | yes |
| Codex Review | `codex-pr-review.yaml` | pull request opened, synchronised, reopened, ready for review | yes |
| CodeQL | added by GitHub when results are uploaded | the same | no |

That is eight visible checks on a typical pull request. `.github/required-checks.json` lists the five required checks, and `ensure-codex-ruleset.yaml` applies them to main as an active ruleset on each push to main. `check-budget.test.mjs` fails if a pull request would show more than eight checks or a duplicate name.

CI runs on pull requests and on main, not on every branch push, so each check name appears once per head commit.

- **CI Required** runs the changeset check and `scripts/test.sh` as steps of one job.
- **Security Scan** runs gitleaks v8.24.3, built from a pinned commit, over the full history. It also checks action pins and workflow permissions, and audits dependencies.
- **CodeQL Analysis** covers JavaScript/TypeScript and GitHub Actions. C# is added in the pull request that creates `backend/`, because CodeQL fails a language that has no source files.
- **Security Audit Required** blocks high-severity CodeQL findings, and fails unless every security job succeeded.

## Codex review

One review, `Codex Review`, runs on `pull_request_target` with the scripts and rubrics of the base commit. The pull request diff is treated as data, and code from the pull request's head is never run with the key. It reviews the whole diff at the latest head commit. Critical and High findings, a missing key, a provider error, malformed output or a diff over `CODEX_REVIEW_DIFF_MAX` (120,000 characters) all fail the check. Generated lock files are left out of the review and listed with their hashes. Pull requests from forks fail before any paid call.

**Known gap (owner decision pending):** GitHub gives Dependabot pull requests only Dependabot secrets and a read-only token. So on the monthly Actions update, `Codex Review` has no `OPENAI_API_KEY` and cannot post its review, and the required check fails. The standard allows no passing fallback, so until Simon decides how these pull requests are reviewed, a Dependabot pull request stays blocked and needs his decision.

## Changesets and releases

Every pull request that changes a releasable path (`backend/`, `frontend/`, `scripts/`, `.github/`, `.githooks/`, `package.json`, `package-lock.json`) adds one note under `.changeset/`; see `.changeset/README.md`. Docs-only changes and pull requests that only bump pinned action versions are exempt.

After CI succeeds on a push to main, `release.yml` collects the pending notes, computes the next version, tags exactly that commit `vX.Y.Z` and publishes a GitHub Release whose body is the notes, grouped by major, minor and patch. A retry after tagging but before publication produces the same tag and one release.

**Known gap (to fix in its own pull request):** if `gh release create` fails after the release tag was pushed, that tag stays without a GitHub Release. The next release then starts after it, so those notes are never published. The standard forbids rerunning the workflow by hand without permission, so a failed publication needs Simon's decision until the release planner handles it.

**Known gap (nit):** `check-workflow-security.mjs` reads a job's body only while each line is indented by four spaces. A whitespace-only line with fewer spaces ends the body early, so a `run:` step after it in a job with `security-events: write` would not be caught.

**Known gap:** a changeset file whose name has non-ASCII characters or spaces breaks the release planner and the changeset check. Git quotes such paths in its output, and the check splits names on spaces. Until this is fixed, name changesets with lowercase ASCII letters, digits and dashes only.

**Known gap (security):** `check-workflow-security.mjs` checks `security-events: write` only inside a job, written in block style. A workflow-level grant, or a job's flow-style `permissions: { … }` map, is not caught when that job runs repository code.

**Known gap (nit, security):** the Codex review escapes only the exact lowercase closing tag of its untrusted-content block. A differently cased or spaced closing tag in a pull request could look like the end of the block to the model.

## Deployment

None. The first version runs only on Simon's Mac; there are no Azure resources, no infrastructure code and no deploy pipeline.

## Secrets (names only)

| Secret | Used by | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | `codex-pr-review.yaml`, provider step only | The Codex Review |
| `REPO_ADMIN_TOKEN` | `ensure-codex-ruleset.yaml` | Applies the required-checks ruleset to main (repository Administration: write) |

No GitHub Environments are used. Never commit secret values.

## Troubleshooting

- **The hook does not run:** `git config core.hooksPath` must print `.githooks`. Run `sh scripts/setup-hooks.sh`.
- **"discovered zero tests":** a test file defines no test, or a suite found no files. Add the test or remove the empty file.
- **"The index changed while tests ran":** a file was staged during the hook. Commit again.
- **The Codex Review failed:** read that run's log to find the failing step, and prove the fix offline. Do not rerun a paid review just to try again.
- **The secret scan cannot start:** it needs Go to build the pinned gitleaks into `.artifacts/tools/`.

## Origin

Generated from `simonholmes001/project-template` at `ded9fcf` (profile `repo-only`, see `.project-template.yml`). The controls were then replaced with the ones in `tinyrobotcompany/Switchboard` at `a2a5197`, because they meet the current engineering standard that the template does not yet meet.
