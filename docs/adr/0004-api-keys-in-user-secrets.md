# ADR-0004: Store API keys in .NET user-secrets while the game runs locally

## Title

Store API keys in .NET user-secrets while the game runs locally

## Status

Proposed (2026-12-24). Records the identity and security change Simon approved in the stack review (A1, 2026-12-22).

## Context

The standard stack uses managed identity, Key Vault, least-privilege RBAC and private networking, and the client holds no privileged credentials. The first version has no accounts (Q-17), holds no data (Q-16) and runs without Azure (Q-13, ADR-0003), so there is no Key Vault or managed identity. The backend needs a Claude key and an OpenAI key (F-03, F-13). The browser must never see them (F-11, PRD NFR-03).

- Verified (2026-12-22): the .NET Secret Manager stores values unencrypted in a JSON file in the user profile and is meant for development only (https://learn.microsoft.com/aspnet/core/security/app-secrets).

## Decision

No sign-in for the first version. Store the Claude and OpenAI API keys with the .NET Secret Manager (user-secrets) on Simon's Mac, outside the repository. Only the backend reads them, through the configuration system; they are never committed, logged or sent to the browser.

## Alternatives Considered

- **A local .env file, git-ignored.** Familiar and works with any tool. Rejected: it sits inside the project folder, where it is easier to commit or copy by mistake.
- **Key Vault now.** The same secret handling as production from day one. Rejected: it needs Azure, which the first version does not use.
- **Do nothing (keys in appsettings or code).** Rejected: keys would end up in git.

## Consequences

- Positive: keys stay outside the repository; no cloud needed; the standard rule that the client holds no credentials still holds.
- Negative: the Secret Manager does not encrypt, so anyone with access to Simon's user account can read the keys.
- Risk: a key leaks through a log or a response. Mitigation: a test fails if a key-shaped value appears in a response or a log line (PRD NFR-03).

## Implementation Plan

1. Enable user-secrets in the Api project and document the two key names in the README, never their values (gate g1 for Claude, g2 for OpenAI).
2. Add the leak test.

Owner: Simon.

## Validation

- The leak test passes in the hook.
- A secret scan of the repository finds no key once it exists on GitHub.

## Review Trigger

Revisit when the game moves to Azure (move to Key Vault with managed identity) or when accounts are added (PRD gate g3).
