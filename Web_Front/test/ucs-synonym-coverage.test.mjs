// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// The UCS synonym library's coverage never drops and its rings never get looser.
//
// Issue #1: the hand-kept thesaurus (src/ucsThesaurus.json) has to reach every UCS
// subcategory with words beyond the UCS's own, and a ring that joins unrelated words
// ("bass" the fish and the instrument) has to fail here, not in a search. The measures
// live in scripts/ucs-synonym-coverage.mjs (which also writes the readable report,
// Documentation/Specs/ucs_synonym_coverage.md); the ratchet is the hand-kept
// test/ucs-synonym-coverage.baseline.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadAndMeasure, measure } from '../scripts/ucs-synonym-coverage.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const baseline = JSON.parse(readFileSync(join(here, 'ucs-synonym-coverage.baseline.json'), 'utf8'));
const m = loadAndMeasure();
const show = (k) => k.replace('\u001f', ' › ');

test('the floor only rises: it is at least 3 words per subcategory', () => {
  assert.ok(Number.isInteger(baseline.floor) && baseline.floor >= 3, 'issue #1 asks for at least 3 words beyond the UCS\'s own');
});

test('every UCS subcategory is reached by at least `floor` thesaurus words beyond its own', () => {
  const thin = [...m.coverage].filter(([, s]) => s.size < baseline.floor)
    .map(([k, s]) => `${show(k)} (${s.size}: ${[...s].join(', ') || 'none'})`);
  assert.deepEqual(thin, [], `add a ring for these (see node scripts/ucs-synonym-coverage.mjs)`);
  assert.equal(m.coverage.size, m.library.subcategories.length);
});

test(`no new thesaurus word reaches more than looseLimit subcategories beyond its strongest UCS word`, () => {
  const limit = baseline.looseLimit;
  assert.ok(limit <= 20, 'the looseness limit may only fall');
  const worse = [];
  for (const [w, v] of m.spread) {
    if (v.spread <= limit) continue;
    const held = baseline.grandfathered[w];
    if (held === undefined) worse.push(`${w}: spread ${v.spread} (new)`);
    else if (v.spread > held) worse.push(`${w}: spread ${v.spread}, was ${held}`);
  }
  assert.deepEqual(worse, [], 'a ring joins unrelated words — tighten it rather than raise the baseline');
});

test('the grandfathered list only shrinks: a word that is no longer loose comes off it', () => {
  const fixed = Object.entries(baseline.grandfathered)
    .filter(([w, held]) => (m.spread.get(w)?.spread ?? 0) < held)
    .map(([w, held]) => `${w}: ${held} → ${m.spread.get(w)?.spread ?? 'gone'}`);
  assert.deepEqual(fixed, [], 'lower or remove these entries in test/ucs-synonym-coverage.baseline.json');
});

test('the measures: own vocabulary does not count, a ring joining strangers shows its spread', () => {
  const library = { subcategories: [
    ['VEHICLES', 'CAR', 'VEHCar', ['car']],
    ['VEHICLES', 'TRUCK', 'VEHTruck', ['truck']],
    ['ANIMALS', 'FISH', 'AMLFish', ['bass', 'perch']],
    ['MUSICAL', 'BASS', 'MUSBass', ['bass guitar']],
  ] };
  const tight = measure(library, { rings: [['car', 'sedan']] });
  assert.deepEqual([...tight.coverage.get('VEHICLES\u001fCAR')], ['sedan'], '"car" is the UCS\'s own word, only "sedan" counts');
  assert.equal(tight.spread.get('sedan').spread, 0);
  // "bass" (the fish, here) and "bass guitar" are strangers: the ring's words reach both.
  const loose = measure(library, { rings: [['perch', 'bass guitar', 'walleye']] });
  assert.equal(loose.spread.get('walleye').reach, 2);
  assert.equal(loose.spread.get('walleye').spread, 1);
});
