'use strict';
// Run with node test-locks.cjs. Uses only the bundled public counts.
const assert = require('node:assert/strict');
const {analyze, bounds} = require('./locks.js');
const sample = require('./sample/snapshot.json');
const docs = require('./evidence.json');
const run = data => analyze(data, docs);
const labels = round => round.members.map(m => m.label);
const measured = run(sample);

// Place each display name in every possible subset of the five response slots.
// This computes the attainable intersections without using the bounds formula.
function countBits(mask) {
  return mask.toString(2).split('1').length - 1;
}
function placements(n, frequency) {
  return Array.from({length: 2 ** n}, (_, i) => i).filter(i => countBits(i) === frequency);
}
const expected = [];
let assignments = 0;
for (const k of ['value', 'trust', 'family']) {
  const {n, counts} = sample.questions[k];
  assert.equal(n, 5);
  const names = Object.keys(counts).sort();
  for (const [i, a] of names.entries()) {
    for (const b of names.slice(i + 1)) {
      const possible = new Set();
      for (const x of placements(n, counts[a])) {
        for (const y of placements(n, counts[b])) {
          possible.add(countBits(x & y));
          assignments++;
        }
      }
      const lo = Math.min(...possible), hi = Math.max(...possible);
      assert.equal(possible.size, hi - lo + 1);
      assert.deepEqual(bounds(counts[a], counts[b], n), [lo, hi]);
      expected.push({a, b, lo, hi, k, n});
    }
  }
}
assert.equal(expected.length, 154);
assert.equal(assignments, 7500);
assert.deepEqual(measured.everything, expected);
assert.deepEqual(expected.filter(p => p.hi >= 4), [
  {k: 'value', a: 'Bitwarden', b: '프로톤 패스', lo: 4, hi: 4, n: 5}
]);
assert.deepEqual(expected.filter(p => p.a === 'Bitwarden' && p.b === '프로톤 패스')
  .map(p => [p.k, p.lo, p.hi]), [['value', 4, 4], ['trust', 1, 1], ['family', 0, 1]]);

function check(round, names, range, ties, answer) {
  assert.deepEqual(labels(round), names);
  assert.deepEqual([round.lo, round.hi], range);
  assert.equal(round.ties, ties);
  assert.equal(round.answer, answer);
  assert.ok(round.members.some(m => m.id === answer));
}
check(measured.rounds.value, ['Bitwarden', '프로톤 패스'], [4, 4], 1, 'proton');
check(measured.rounds.trust, ['Bitwarden', '1Password'], [3, 3], 2, 'bitwarden');
check(measured.rounds.family, ['1Password', 'Google 비밀번호 관리자'], [1, 3], 3, 'google');

// Reordering the same data must preserve the tie-breaks.
const reordered = structuredClone(sample);
for (const q of Object.values(reordered.questions)) {
  q.counts = Object.fromEntries(Object.entries(q.counts).reverse());
}
assert.deepEqual(run(reordered).rounds, measured.rounds);

// Synthetic changes to one question at a time must change the offered keys.
// A later question cannot retroactively change a previous round.
for (const [topic, counts, names, range, answer] of [
  ['value', {'Apple Passwords': 5, NordPass: 4, Bitwarden: 1, '프로톤 패스': 1},
    ['Apple Passwords', 'NordPass'], [4, 4], 'apple'],
  ['trust', {NordPass: 5, 'Google 비밀번호 관리자': 5},
    ['Google 비밀번호 관리자', 'NordPass'], [5, 5], 'google'],
  ['family', {'프로톤 패스': 5, '대시레인': 4},
    ['프로톤 패스', '대시레인'], [4, 4], 'proton']
]) {
  const changed = structuredClone(sample);
  changed.questions[topic].counts = counts;
  const {rounds} = run(changed);
  check(rounds[topic], names, range, 1, answer);
  assert.notDeepEqual(labels(rounds[topic]), labels(measured.rounds[topic]));
  for (const k of ['value', 'trust', 'family']) {
    if (k === topic) break;
    assert.deepEqual(rounds[k], measured.rounds[k]);
  }
}

// Keep exact spellings. A second label for the same product cannot win a second key.
const aliases = structuredClone(sample);
Object.assign(aliases.questions.value, {
  n: 6, counts: {Bitwarden: 5, 'Bitwarden Families': 4, NordPass: 2, Other: 6}
});
check(run(aliases).rounds.value, ['Bitwarden', 'NordPass'], [1, 2], 1, 'bitwarden');

const invalid = [
  {counts: {}}, {counts: []}, {counts: null}, {counts: {Bitwarden: 3}},
  {counts: {Bitwarden: 3, 'Bitwarden Families': 3}}, {counts: {Other: 5, Bitwarden: 1}},
  {n: 0}, {excluded: -1}, {slug: sample.questions.family.slug},
  {week: '2026-12-27'}, {week: '2026-12-21'}, {week: '2026-02-30'},
  ...[0, -1, 6, 1.5, '2'].map(v => ({counts: {Bitwarden: v, NordPass: 1}}))
];
for (const patch of invalid) {
  const bad = structuredClone(sample);
  Object.assign(bad.questions.value, patch);
  assert.throws(() => run(bad), Error, JSON.stringify(patch));
}
assert.throws(() => run(null));
assert.throws(() => run({...sample, api: 'unsupported'}));
assert.throws(() => run({...sample, questions: {value: sample.questions.value}}));
console.log('PASS', expected.length, 'pairs,', assignments, 'placements, 3 changed questions,',
  invalid.length + 3, 'rejected inputs, ties and exact labels');
