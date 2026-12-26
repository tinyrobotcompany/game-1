// Test fixtures and temporary files stay inside the project's ignored .artifacts/
// (global AGENTS.md §3): every mktemp in a shell script names its own template.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const roots = ['../scripts/', '../../scripts/'].map((p) => new URL(p, import.meta.url));
const scripts = roots.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.sh'))
  .map((file) => ({ file, text: readFileSync(new URL(file, dir), 'utf8') })));

test('shell scripts are found', () => assert.ok(scripts.length > 3));

test('no shell script creates a temporary file in a machine-wide location', () => {
  for (const { file, text } of scripts) {
    for (const line of text.split('\n').filter((l) => /\bmktemp\b/.test(l) && !/^\s*#/.test(l))) {
      assert.match(line, /mktemp (-d )?"\$[A-Za-z_{}]+[^"]*\.X{6}"/, `${file}: ${line.trim()}`);
    }
  }
});
