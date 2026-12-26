# ADR-0005: Use Claude and OpenAI together behind the model router

## Title

Use Claude and OpenAI together behind the model router

## Status

Proposed (2026-12-24). Records the AI and agent framework change Simon approved in the stack review (A1, 2026-12-22).

## Context

The standard stack uses OpenAI models server-side through a model router and prompt registry, with Microsoft Agent Framework for .NET. Simon chose Anthropic Claude, server-side (F-03), images for each scene and suspect (F-04), and both Claude and OpenAI for text and images so the game really mixes it up (F-13). The game has three agents: a case writer, a game master and a rules keeper (Q-21, PRD).

- Verified (2026-12-22): Microsoft Agent Framework for .NET supports Anthropic through the prerelease package `Microsoft.Agents.AI.Anthropic` (https://learn.microsoft.com/agent-framework/agents/providers/anthropic).
- Verified (2026-12-22): current Claude models such as Sonnet 5.6 and Haiku 5.5 produce text only, not images (https://platform.claude.com/docs/en/models/overview).
- Verified (2026-12-22): OpenAI's latest image model in the Image API is `gpt-image-2` (https://developers.openai.com/api/docs/guides/image-generation).

## Decision

Use Microsoft Agent Framework (.NET) with two providers behind the model router: Anthropic Claude and OpenAI for text, and OpenAI `gpt-image-2` for images. The router picks the provider and model for each role and turn (PRD AI-01), and falls back to the other provider when one fails. Agent instructions live in the prompt registry (PRD AI-02). If the prerelease Anthropic package falls short, the router's Claude adapter calls the Anthropic SDK directly behind the same interface. Gate g1 uses Claude only; gate g2 adds OpenAI text and images.

## Alternatives Considered

- **OpenAI only, as the standard says.** One provider, one key, and the Agent Framework's most mature support. Rejected: it drops the Claude-and-OpenAI mix Simon chose for variety. It stays the fallback if mixing does not improve play.
- **Call the Anthropic and OpenAI SDKs directly, without the Agent Framework.** No prerelease package and less abstraction. Rejected: it leaves the standard agent framework, so workflows, tools and tracing must be rebuilt by hand.
- **Claude only, with no images.** The cheapest and simplest first slice. Rejected for the first version: Simon chose images (F-04); it is effectively what gate g1 builds first.

## Consequences

- Positive: more varied runs; one interface hides providers, so a model or provider can change without touching game logic; a provider outage does not end a run.
- Negative: two keys, two bills and two sets of model behaviour to test and tune.
- Risk: the Anthropic package is prerelease. Mitigation: the adapter can switch to the Anthropic SDK directly.
- Risk: unknown cost per run. Mitigation: local logs of tokens and estimated cost per run (PRD NFR-08).

## Implementation Plan

1. Gate g1: the router interface with a Claude adapter and fake clients for tests; the three agents with prompts in the registry.
2. Gate g2: the OpenAI text adapter, the `gpt-image-2` image adapter, role splitting and fallback.
3. Open decision (PRD): which OpenAI text model, and how roles are split between providers.

Owner: Simon, built with Claude Code and Codex.

## Validation

- Gate g2 exit check: the local log shows text calls to both providers in one run, and removing one provider's key mid-run still lets the run finish.
- Unit tests use fake clients only (PRD NFR-06); live-model evals are run by Simon on purpose.

## Review Trigger

Revisit when the Anthropic package leaves prerelease, if mixing providers does not improve play in gate g2, or when NFR-08 shows a run costs more than Simon's limit.
