# ADR-0001: Run the game backend as a local ASP.NET Core API for the first version

## Title

Run the game backend as a local ASP.NET Core API for the first version

## Status

Proposed (2026-12-24). Records the backend change Simon approved in the stack review (A1, 2026-12-22).

## Context

The standard stack puts a .NET 10 modular monolith with clean-architecture layers (Domain, Application, Infrastructure, Api) on Azure Functions (Flex Consumption). The first version runs only on Simon's Mac (Q-13), with no hosting (PRD non-goals). Each turn streams the game master's narration to the browser as it is written (PRD PLAY-01), and a run lives for 15 to 30 minutes in the backend (PRD Goals, RUN-02). The game is meant for the public later (Q-02).

- Verified (2026-12-22): ASP.NET Core in .NET 10 has built-in Server-Sent Events through `TypedResults.ServerSentEvents` (https://learn.microsoft.com/dotnet/api/microsoft.aspnetcore.http.typedresults.serversentevents).
- Verified (2026-12-22): Azure Functions supports .NET 10 in the isolated worker model on Flex Consumption (https://learn.microsoft.com/azure/azure-functions/dotnet-isolated-process-guide).

## Decision

Run the backend as an ASP.NET Core minimal API on .NET 10 on Simon's Mac. Keep the four clean-architecture layers: the Domain layer holds the game rules, Application the run use cases, Infrastructure the model clients and the run store, Api the HTTP and Server-Sent Events endpoints. Stream each turn to the browser with Server-Sent Events. Scope: gates g1 and g2 of the PRD.

## Alternatives Considered

- **Azure Functions run locally with Core Tools (the standard).** It matches the standard and makes the later move to Azure a deployment, not a change. Rejected for now: streaming long AI turns and holding a running game fit Functions poorly, and it adds local tooling before it is needed.
- **Next.js server routes as the only backend.** One program to start instead of two. Rejected: game rules and AI calls would live in the frontend folder, mixing layers the standard keeps apart.
- **Do nothing (no backend; the browser calls the models).** Rejected: the API keys and the hidden culprit would reach the browser, breaking PRD NFR-03 and NFR-04.

## Consequences

- Positive: streaming narration is simple and built in; the game rules are plain, testable C#; the Domain and Application layers move unchanged to Azure later.
- Negative: two programs to start locally (backend and frontend); the Api layer must be adapted when hosting moves to Functions or Container Apps.
- Risk: the local API is reachable from the home network for mobile play. Mitigation: it listens only on the home network, never the public internet (PRD NFR-01).

## Implementation Plan

1. Create the solution with the four projects and their test projects (gate g1).
2. Add the run endpoints and the turn stream with Server-Sent Events.
3. Document one start command for the backend (PRD NFR-01).

Owner: Simon, built with Claude Code and Codex (Q-11, Q-18).

## Validation

- Gate g1 exit check: two complete runs played in the browser against the local backend.
- A turn's narration starts appearing within the PRD NFR-02 target, measured over 10 turns.
- The hook passes with unit line coverage of at least 80%.

## Review Trigger

Revisit before the public release (PRD gate g3), or earlier if Simon wants others to play from a link.
