# ADR-0002: Hold game state in memory for the first version

## Title

Hold game state in memory for the first version

## Status

Proposed (2026-12-24). Records the data and storage change Simon approved in the stack review (A1, 2026-12-22).

## Context

The standard stack names no data layer in section 11; the Azure baseline uses managed storage, with Cosmos DB Serverless off by default. Simon decided the first version holds no data (Q-16), has no accounts (Q-17) and runs locally (Q-13). The hidden culprit must never reach the browser before the accusation (PRD NFR-04). The backend holds one active run at a time (PRD RUN-02).

- Verified (2026-12-22): `IMemoryCache` lives in the web server's memory and grows without bound unless a size limit is set (https://learn.microsoft.com/aspnet/core/performance/caching/memory).

## Decision

Keep each run's state, including the hidden culprit, the facts established so far and the run's images, in the backend's memory. No database for the first version. The store holds at most one active run and has an explicit size limit (PRD NFR-07). A run disappears when it ends, when a new run starts, or when the backend restarts.

## Alternatives Considered

- **A local SQLite file.** A game survives a backend restart and past runs can be replayed. Rejected: it adds a schema and migrations for data nobody needs in the first version.
- **Azure Storage or Cosmos DB Serverless now.** Ready for public players. Rejected: no Azure in the first version (ADR-0003).
- **Do nothing (state in the browser).** Rejected: the culprit would be visible in the browser, breaking PRD NFR-04.

## Consequences

- Positive: no storage to set up or secure; no personal data held; the culprit stays on the server.
- Negative: a backend restart loses the current run; no replays or saved games.
- Risk: memory growth from images. Mitigation: one active run and a size limit (PRD NFR-07).

## Implementation Plan

1. Define a run store interface in the Application layer, with an in-memory implementation in Infrastructure (gate g1).
2. Set the size limit and the one-run rule, with tests.

Owner: Simon, built with Claude Code and Codex.

## Validation

- A test starts a second run and checks the first is gone (PRD RUN-02).
- A test checks that no response before the accusation contains the culprit (PRD NFR-04).
- Memory stays flat across repeated runs in gate g2 play with images.

## Review Trigger

Revisit when saved games, replays or public players are wanted, or before PRD gate g3.
