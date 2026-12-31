# ADR-0006: Enforce the fixed game rules in code and check every AI turn with a rules keeper

## Title

Enforce the fixed game rules in code and check every AI turn with a rules keeper

## Status

Proposed (2026-12-24). Records the game architecture in the PRD Simon approved (A2, 2026-12-23).

## Context

Simon wants a probabilistic game where AI agents invent the setting, the story and some rules (Q-01, F-02), with only the culprit fixed at the start (F-10), a ticking clock with one accusation and a reveal (F-12), and a rules keeper that keeps the story consistent (Q-21). A language model's output can drift or contradict itself, so the parts that must never change cannot depend on a prompt alone.

## Decision

The game code in the backend's Domain layer stores and enforces what never changes in a run: the culprit, the turn limit, the single accusation and the reveal (PRD NFR-05). No model output can change them. Everything else is improvised by the game master (PRD CASE-03). Before a turn is shown, the rules keeper agent checks the narration and any new rule against the culprit and the facts already shown; a contradiction is rejected and rewritten, up to two rewrites, then a neutral line is shown and the turn does not count (PRD RULE-02).

## Alternatives Considered

- **The AI decides everything turn by turn, with no stored case file.** The most surprising runs. Rejected: Simon chose a mix (F-02), and with nothing fixed the mystery can become unsolvable or unfair.
- **A full hidden case file fixed at the start (culprit, motive, key clues).** Fairer, more puzzle-like runs. Rejected: Simon chose to fix only the culprit (F-10).
- **Do nothing (prompts only, no rules keeper).** Rejected: no check that the story stays consistent (Q-21).

## Consequences

- Positive: the fixed rules are fully testable code; runs stay fair while staying different.
- Negative: an extra model call per turn adds time and cost.
- Risk: the rules keeper misses a contradiction or rejects good turns. Mitigation: a fast model for the check, evals run by Simon, and logged rejections (PRD NFR-08).

## Implementation Plan

1. Gate g1: the run, clock and accusation rules in the Domain layer, test first; the established-facts log; the rules keeper with fake-client tests.
2. Gate g1 evals: play runs against the live models and count missed and false rejections.

Owner: Simon, built with Claude Code and Codex.

## Validation

- Unit tests show no model output can change the culprit, the turn limit or the single accusation.
- A test feeds a narration that clears the culprit and checks it is rejected.
- Gate g1 exit check: Simon finds no contradiction of the culprit in two complete runs.

## Review Trigger

Revisit if gate g1 play shows unfair or dull runs, or if the rules keeper's rejections make turns too slow.
