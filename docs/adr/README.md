# Architecture decision records

These records explain the significant architecture decisions for game-1. ADR-0001 to ADR-0005 record the five changes from the standard stack that Simon approved in the stack review (A1, 2026-12-22). ADR-0006 records the game architecture from the approved PRD (A2, 2026-12-23). Layers that keep the standard (language and runtime, frontend, CI/CD, testing) need no record.

| ADR | Title | Status | Stack layer |
|---|---|---|---|
| [ADR-0001](0001-local-aspnet-core-backend.md) | Run the game backend as a local ASP.NET Core API for the first version | Proposed | Backend |
| [ADR-0002](0002-in-memory-game-state.md) | Hold game state in memory for the first version | Proposed | Data and storage |
| [ADR-0003](0003-local-only-first-version.md) | Run the first version locally without Azure | Proposed | Hosting and infrastructure (IaC) |
| [ADR-0004](0004-api-keys-in-user-secrets.md) | Store API keys in .NET user-secrets while the game runs locally | Proposed | Identity and security |
| [ADR-0005](0005-claude-and-openai-behind-model-router.md) | Use Claude and OpenAI together behind the model router | Proposed | AI and agent frameworks |
| [ADR-0006](0006-fixed-rules-in-code-with-rules-keeper.md) | Enforce the fixed game rules in code and check every AI turn with a rules keeper | Proposed | None (game architecture) |
