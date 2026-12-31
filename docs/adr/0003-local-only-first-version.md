# ADR-0003: Run the first version locally without Azure

## Title

Run the first version locally without Azure

## Status

Proposed (2026-12-24). Records the hosting and infrastructure change Simon approved in the stack review (A1, 2026-12-22).

## Context

The standard stack uses Azure, Bicep and GitHub Actions with OIDC, in francecentral by default. Simon chose local only for the first version (Q-13), with costs decided by need (Q-15). Only Simon plays at first (Q-17); the public comes later (Q-02). There is no GitHub repository until Simon says so (F-01).

- Verified (2026-12-22): .NET 10 runs on Azure Functions Flex Consumption in the isolated worker model, so the standard hosting path stays open (https://learn.microsoft.com/azure/azure-functions/dotnet-isolated-process-guide).

## Decision

Run gates g1 and g2 only on Simon's Mac: no Azure resources, no Bicep, no deployment pipeline. Simon starts the backend and the frontend locally and plays in a desktop or mobile browser on his home network.

## Alternatives Considered

- **Azure from the start (Functions Flex Consumption or Container Apps, in francecentral).** Friends could play from a link early, and the deploy pipeline is proven from day one. Rejected for now: monthly cost, a resource group, OIDC set-up and Bicep for a game only Simon plays yet.
- **Do nothing differently (follow the standard now).** The same as the first alternative.

## Consequences

- Positive: no Azure cost or set-up; faster first slice.
- Negative: nobody else can play yet; the deployment path is untested until gate g3.
- Risk: local-only habits leak into code that must later run on Azure. Mitigation: config from the environment and the clean-architecture layers (ADR-0001), so only Infrastructure and Api change.

## Implementation Plan

1. Document the local start commands in the README (gate g1).
2. Before gate g3, revisit this record and add the standard Bicep and deploy pipeline.

Owner: Simon.

## Validation

- Gates g1 and g2 are played end to end on Simon's Mac with no cloud resources.

## Review Trigger

Revisit before any public release (PRD gate g3) or when Simon wants others to play remotely.
