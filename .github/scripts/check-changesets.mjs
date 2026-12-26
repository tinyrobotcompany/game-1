// Parses each changeset note exactly as the release step will read it.
// Usage: node check-changesets.mjs <file>...   exits 1 on the first invalid note.
import { readFileSync } from 'node:fs';
import { parseChangeset } from './release-plan.mjs';

let failed = false;
for (const file of process.argv.slice(2)) {
  try {
    parseChangeset(readFileSync(file, 'utf8'));
  } catch (error) {
    console.log(`::error::${file}: ${error.message}`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
