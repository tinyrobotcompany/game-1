// The paid Codex Review skips drafts and reviews when a PR is marked ready (global AGENTS.md §7).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const text = readFileSync(new URL('../workflows/codex-pr-review.yaml', import.meta.url), 'utf8');

test('Codex Review does not run on draft pull requests', () => {
  assert.match(text, /^ {4}if: \$\{\{ !github\.event\.pull_request\.draft \}\}$/m);
});

test('Codex Review runs when a pull request is marked ready for review', () => {
  assert.match(text, /types: \[[^\]]*ready_for_review[^\]]*\]/);
});
