// Required aggregate jobs run with if: always(), so their steps would all be skipped
// on a cancelled run and the job would pass. Each must fail when the run is cancelled.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const directory = new URL('../workflows/', import.meta.url);
const workflows = readdirSync(directory).filter((f) => /\.ya?ml$/.test(f))
  .map((file) => ({ file, text: readFileSync(new URL(file, directory), 'utf8') }));
const jobs = workflows.flatMap(({ file, text }) =>
  [...(text.split(/^jobs:\s*$/m)[1] ?? '').matchAll(/^ {2}([\w-]+):\n((?:(?: {4}.*)?\n)*)/gm)].map(([, id, body]) => ({ file, id, body })));
const aggregates = jobs.filter(({ body }) => /^ {4}if: always\(\)\s*$/m.test(body));

test('there is at least one aggregate gate', () => assert.ok(aggregates.length > 0));

test('every aggregate gate fails when its run is cancelled', () => {
  for (const { file, id, body } of aggregates) {
    assert.match(body, /- name: [^\n]+\n +if: \$\{\{ cancelled\(\) \}\}\n +run: [^\n]*exit 1/, `${file} job ${id}`);
  }
});
