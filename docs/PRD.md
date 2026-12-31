# game-1: an AI-written mystery game (working title)

| Owner | Status | Backlog | Decisions |
|---|---|---|---|
| Simon | Draft for review (A2) | Pending: prefix `GAME`, board named after the game, created after the repository exists under tinyrobotcompany (F-01, F-08) | Pending: five ADRs for the approved stack changes, written in S7 (see Gates and Verified facts) |

Every decision below comes from Simon's answers in the Plan tab on 2026-12-22 (question IDs in brackets) and the tech stack he approved (A1) on 2026-12-22.

## Problem

Most mystery and story games are written in advance: once a player has solved a case, replaying it is dull because the culprit, the clues and the twists are the same. Simon wants a game that is different every run, because AI agents invent the setting, the story and even some of the rules as the player progresses (Q-01, idea). Today no such game exists in his hands, and he has no game-development experience, so the product must rest on clear game rules that keep an unpredictable AI fair and fun (Q-09, Q-10).

## Users and working model

- **First version:** Simon only, on his own Mac, playing in a desktop or mobile browser that reaches the backend on that Mac (Q-07, Q-13, Q-17). No accounts, no saved data (Q-16, Q-17).
- **Later:** the public (Q-02). Simon owns it; there is no customer or contract (Q-03). Opening it to the public is a later gate with its own decisions.
- **How a run works:** the player starts a new run. A **case writer** agent invents a setting (a manor, a space station, a ship, a village…, new each run, F-06), a cast of suspects, a few house rules for this run, and fixes **one culprit**, which the game code stores and never shows the player (F-02, F-10). The **game master** agent then improvises everything else turn by turn: scenes, witnesses, clues, twists and new rules (F-02, F-10). A **rules keeper** agent checks every turn so the story never contradicts the culprit or what the player has already been told (Q-21). The game code runs a **ticking clock**: a turn limit, tension rising as turns run out, and **one accusation** followed by a full reveal (F-12).
- **Language:** English (F-07).
- **Who builds and maintains it:** Simon, with Claude Code and Codex (Q-11, Q-18).

## Goals

1. **First playable mystery (gate g1):** Simon plays one complete run in the browser, from a generated case to the reveal, in 15 to 30 minutes (Q-04, Q-21).
2. **Runs clearly differ:** in two runs started one after the other, the setting, the culprit's identity among the suspects and the clues differ (Q-04).
3. **The story stays fair:** across a full run, no narration shown to the player contradicts the fixed culprit or an earlier fact, as judged by the rules keeper and by Simon's own play (Q-21, F-10).
4. **The full first version (gate g2):** each scene and suspect has an AI-generated image, and text and images come from both Claude and OpenAI models, so runs mix the two (F-04, F-13).

## Non-goals

For the first version, from Simon's answers:

- No accounts, sign-in or player roles (Q-17).
- No stored data between runs: no saved games, history or analytics (Q-16).
- No hosting: nothing is deployed to Azure or elsewhere; it runs only on Simon's Mac (Q-13).
- No GitHub repository, CI or project board until Simon says so (F-01).
- No language other than English (F-07).
- No public release; content limits are decided before one (F-09, Q-02).

Simon excluded nothing else (Q-05). Multiplayer, sound and app-store versions are neither planned nor excluded.

## Functional requirements

### RUN-01 Start a new run

The player can start a new run from the home screen. The backend asks the case writer for a new case and shows the opening scene.

- Example: Simon presses "New mystery"; within the run's start time (NFR-02) he sees the setting's name, an opening scene and the list of suspects.
- Failure: if the case writer fails or returns a case that fails CASE-02, the backend retries once, then shows "The case could not be written. Try again." and no run starts.

### RUN-02 One active run at a time

The backend holds one active run. Starting a new run ends the current one without a reveal, after the player confirms.

- Example: during a run, Simon presses "New mystery", confirms, and the old run is gone.
- Failure: if he cancels, the current run continues unchanged.

### CASE-01 Invent a new case each run

The case writer invents, for each run, a setting, between a minimum and maximum number of suspects set in code, a short description of each, and the house rules for the run (F-06, Q-21).

- Example: one run is set on a storm-bound lighthouse with five suspects; the next is on a generation ship with four.
- Failure: covered by RUN-01.

### CASE-02 Fix the culprit at the start and keep it hidden

At the start of a run, the case writer names exactly one culprit among the suspects. The game code stores it in the run's state and never changes it during the run (F-10). It is never sent to the browser before the reveal (NFR-04).

- Example: the case's culprit is "the lighthouse keeper's niece"; no API response before the accusation contains her culprit status.
- Failure: a case with no culprit, several culprits, or a culprit outside the suspect list is rejected and RUN-01's retry applies.

### CASE-03 Improvise everything else

Apart from the culprit and the clock, everything is improvised turn by turn by the game master: scenes, witnesses, clues, red herrings and twists (F-02, F-10).

- Example: the same question to the same suspect in two different runs gets different answers and leads to different clues.

### RULE-01 House rules per run

Each run has a small set of house rules written by the AI: rules invented by the case writer at the start, and new rules the game master may add during the run (F-02, F-10, Q-21). The side panel lists the rules in force.

- Example: "Every third turn the lights fail and one suspect moves room." Once added, it is shown in the panel and applies until the run ends.
- Failure: a proposed rule that would change the culprit, the turn limit or the single accusation is rejected by the rules keeper (RULE-02) and not added.

### RULE-02 The rules keeper checks every turn

Before a turn is shown, the rules keeper checks the game master's narration, and any new rule, against the culprit and the facts already shown to the player in this run. A contradiction is rejected and the game master rewrites the turn (Q-21).

- Example: the narration says the culprit was seen in another city at the time of the crime, which would clear them; the rules keeper rejects it and the player sees the rewritten turn.
- Failure: after two rejected rewrites, the player sees a neutral line ("The trail goes quiet for a moment.") and the turn does not count against the clock. Each rejection is logged locally (NFR-06).

### PLAY-01 Play a turn

The player plays a turn by choosing a suggested action (question a suspect, search a place, examine a clue) or typing a free-text action. The game master answers, and the narration streams into the page as it is written (stack: Server-Sent Events).

- Example: Simon types "Ask the cook where she was at midnight"; the answer appears word by word, and any new clue is added to the panel.
- Failure: if the stream breaks, the page says "The game master lost the thread. Try that turn again." and the turn is not counted.

### PLAY-02 Side panel

Beside the narration, a panel shows the suspects, the clues found, the house rules in force and the turns left (F-04). On a phone it folds below the story.

- Example: after finding a muddy glove, the panel lists it under Clues.

### CLK-01 Ticking clock

Each run has a turn limit fixed in code (Open decisions). The turns left are always visible. As the end nears, the game master is told to raise tension, for example a second crime or evidence vanishing (F-12).

- Example: with three turns left, the narration announces that a witness has disappeared.
- Failure: when no turns are left, the player must accuse (ACC-01); no further actions are accepted.

### ACC-01 One accusation

The player may accuse one suspect at any time, once per run. The accusation ends the run (F-12).

- Example: Simon accuses the niece; the run moves straight to the reveal.
- Failure: the game asks for confirmation before accusing; cancelling returns to play without using the accusation.

### ACC-02 Full reveal

After the accusation, the game says whether the player was right, names the true culprit and tells how the clues fit together, drawn from the run's facts (F-12).

- Example: "You were wrong. It was the doctor: the glove, the late train and the missing key all pointed to her."

### IMG-01 An image per scene and suspect

Each new scene and each suspect has an AI-generated image from OpenAI's image model, shown with the narration and in the panel (F-04, F-11, F-13). Images are kept only for the run (stack: in memory).

- Example: the opening scene of the lighthouse run shows the lighthouse in a storm; each suspect has a portrait.
- Failure: if an image fails or is slow, the text is shown at once with a plain placeholder, and play is never blocked by an image.

### AI-01 Mix Claude and OpenAI

Every model call goes through one model router in the backend. The router picks the provider and model for each role and turn, so text is written by both Claude and OpenAI models in the same run; images come from OpenAI, because Claude does not create images (F-03, F-13, stack).

- Example: in one run, the case writer and some scenes come from Claude, some suspects' answers from OpenAI, and the rules keeper from a fast Claude model.
- Failure: if one provider fails or is unavailable, the router uses the other for that call; if both fail, the turn is not counted and PLAY-01's failure message is shown.

### AI-02 Prompts kept apart from code

Each agent's instructions (case writer, game master, rules keeper, image prompts) live in the backend's prompt registry, versioned with the code, so they can be tuned without changing game logic (stack).

- Example: changing how the game master builds tension is a prompt change, and the game rules' tests still pass.

## Non-functional requirements

### NFR-01 Runs locally on Simon's Mac

The backend (ASP.NET Core on .NET 10) and the frontend (Next.js) start with one documented command each on Simon's Mac, and the game is playable in a desktop browser and in a mobile browser on the same network (Q-07, Q-13, stack). The backend listens only on Simon's home network, never on the public internet.

### NFR-02 Response times

A new run shows its opening text within 20 seconds of "New mystery", and a turn's narration starts appearing within 5 seconds, measured on Simon's Mac over 10 turns (proposed targets; see Not yet verified). Images may arrive later (IMG-01).

### NFR-03 API keys stay in the backend

The Claude and OpenAI API keys are stored in .NET user-secrets on Simon's Mac, read only by the backend, never committed, logged or sent to the browser (stack). A check in the test suite fails if a key-shaped value appears in a response or a log line.

### NFR-04 The culprit stays hidden

Before ACC-01, no API response, page source or browser storage contains which suspect is the culprit. A test plays a run with fake models and checks every response before the accusation.

### NFR-05 Rules that never change are code

The culprit, the turn limit, the single accusation and the reveal are enforced by tested game code in the backend's Domain layer, not by prompts. No model output can change them (F-02, F-10, F-12).

### NFR-06 Deterministic tests and the coverage gate

Unit tests use fake model clients and recorded responses: no live API key or network in the hook or CI. Unit line coverage is at least 80% for each component (backend and frontend). Live-model runs are evals that Simon starts on purpose and never run in the hook (stack, AGENTS.md §4).

### NFR-07 Bounded memory

The backend holds at most one active run in memory (RUN-02), including its images, with an explicit size limit, so a long session cannot grow without bound (stack fact on IMemoryCache).

### NFR-08 Local logs and cost per run

The backend logs, locally, each model call's role, provider, model, duration and token count, and the estimated cost of each run. Nothing is sent to an outside logging service (Q-14, Q-15: costs to be decided by need, so they must be visible).

### NFR-09 Accessible and usable on a phone

The page meets WCAG 2.2 AA: keyboard play, visible focus, text contrast, text that can grow to 200%, and a text description for each image. On a phone-width screen the story and the panel stay readable without horizontal scrolling (Q-07).

### NFR-10 AI content is labelled

The page says that the story and images are generated by AI (EU AI Act transparency; a full review comes before public release, gate g3).

## Gates

There is no fixed date; gates are milestones (Q-06).

### phase:g1

**First playable mystery, text only (Q-21).** RUN-01, RUN-02, CASE-01 to CASE-03, RULE-01, RULE-02, PLAY-01, PLAY-02, CLK-01, ACC-01, ACC-02 and AI-02 work with Claude only; NFR-01 to NFR-09 hold.
Exit check: Simon plays two complete runs in the browser on his Mac, each 15 to 30 minutes and ending in a reveal; the two runs differ in setting, culprit and clues; he finds no contradiction of the culprit; the hook passes with coverage at least 80%.

### phase:g2

**The full first version: images and mixed providers (F-04, F-13).** IMG-01, AI-01 and NFR-10 are added.
Exit check: in one complete run, every scene and suspect has an image, the local log (NFR-08) shows text calls to both Claude and OpenAI, and stopping one provider's key mid-run still lets the run finish.

### phase:g3

**Ready for the public (Q-02).** Before any public release, Simon decides the content limits (F-09), hosting moves back to the standard stack (Azure in francecentral, Bicep, Key Vault), and a GDPR and EU AI Act review is done.
Exit check: every open decision below is settled, the stack review is revisited for the five local-first changes, and the reviews are recorded.

## Open decisions

These do not block the PRD; each becomes a `type:decision` issue when the backlog is created.

- **Turn limit:** how many turns a run has (CLK-01). Proposed: about 20, to fit 15 to 30 minutes (assumption below).
- **Number of suspects:** the minimum and maximum the case writer may use (CASE-01).
- **Which OpenAI text model** the router uses alongside Claude (AI-01), and how the router splits roles between providers.
- **Content limits** for violence and mature themes, before any public release (F-09).
- **The game's name**, which also names the project board (F-08).
- **Licence** for when the repository is created; private for now (Q-20).
- **Monthly running cost limit,** once NFR-08 shows real costs per run (Q-15).

## Verified facts

Checked on the web on 2026-12-22, during the stack review Simon approved (A1):

- .NET 10 is an LTS release, supported until 14 November 2028. Source: https://dotnet.microsoft.com/platform/support/policy/dotnet-core (checked 2026-12-22).
- ASP.NET Core in .NET 10 has built-in Server-Sent Events (`TypedResults.ServerSentEvents`). Source: https://learn.microsoft.com/dotnet/api/microsoft.aspnetcore.http.typedresults.serversentevents (checked 2026-12-22).
- Azure Functions supports .NET 10 in the isolated worker model on Flex Consumption, so the standard hosting path stays open for gate g3. Source: https://learn.microsoft.com/azure/azure-functions/dotnet-isolated-process-guide (checked 2026-12-22).
- Next.js 16.5 was released on 2 December 2026, and a security release for 16.5.x was announced for 15 December 2026. Sources: https://nextjs.org/blog/next-16-5 and https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026 (checked 2026-12-22).
- `IMemoryCache` lives in the web server's memory and grows without bound unless a size limit is set. Source: https://learn.microsoft.com/aspnet/core/performance/caching/memory (checked 2026-12-22).
- The official Next.js Vitest guide does not support async Server Components, which need end-to-end tests. Source: https://nextjs.org/docs/app/guides/testing/vitest (checked 2026-12-22).
- The .NET Secret Manager stores values unencrypted in the user profile and is meant for development only. Source: https://learn.microsoft.com/aspnet/core/security/app-secrets (checked 2026-12-22).
- Microsoft Agent Framework for .NET supports Anthropic through the prerelease package `Microsoft.Agents.AI.Anthropic`. Source: https://learn.microsoft.com/agent-framework/agents/providers/anthropic (checked 2026-12-22).
- Current Claude models include Sonnet 5.6 (`claude-sonnet-5-6`, fast) and Haiku 5.5 (`claude-haiku-5-5`, fastest); they produce text only, not images. Source: https://platform.claude.com/docs/en/models/overview (checked 2026-12-22).
- OpenAI's latest image model in the Image API is `gpt-image-2`. Source: https://developers.openai.com/api/docs/guides/image-generation (checked 2026-12-22).
- GitHub Free includes 2,000 Actions minutes a month for private repositories. Source: https://docs.github.com/billing/managing-billing-for-your-products/managing-billing-for-github-actions (checked 2026-12-22).

## Not yet verified

- **Assumption:** about 20 turns fit a 15 to 30 minute run. To be checked in gate g1 play.
- **Assumption:** the response-time targets in NFR-02 (20 seconds to start, 5 seconds per turn) are reachable with the chosen models; they are proposed, not measured.
- **Assumption:** a rules keeper on a fast model can catch contradictions reliably enough within two rewrites (RULE-02). To be checked with evals in gate g1.
- **Assumption:** the prerelease Agent Framework Anthropic package is stable enough for gate g1; if not, the router calls the Anthropic SDK directly, as the approved stack allows.
- **Unknown:** the cost of a run with Claude and OpenAI text plus images; NFR-08 measures it in gate g2.
- **Unknown:** whether the mobile browser on the same network can reach the backend on Simon's Mac without extra set-up (NFR-01).
