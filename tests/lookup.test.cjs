// Run with Node.js 18+: node --test tests/lookup.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(script, 'Prototype must contain its lookup script');
const sandbox = { module: { exports: {} } };
vm.runInNewContext(script[1], sandbox);
const { lookup, normalize } = sandbox.module.exports;
const ids = result => Array.from(result.found, item => item.id);

test('normalizes case, spacing and Unicode dashes', () => {
  assert.equal(normalize(' 6205 – 2rs '), '6205-2RS');
});
test('ranks fresh exact matches by pickup time', () => {
  const result = lookup('6205-2RS', 'Hingna', 2);
  assert.deepEqual(ids(result), ['H-12', 'B-04']);
  assert.equal(result.found[0].eta, 20);
  assert.equal(result.stale, 1);
  assert.equal(result.low, 1);
});
test('excludes insufficient stock and stale listings', () => {
  assert.deepEqual(ids(lookup('6205-2RS', 'Hingna', 5)), ['B-04']);
  assert.deepEqual(ids(lookup('6205-2RS', 'Hingna', 11)), []);
});
test('never substitutes a different suffix or unknown part', () => {
  assert.deepEqual(ids(lookup('6205-ZZ', 'Hingna', 2)), ['H-15']);
  assert.deepEqual(ids(lookup('UNKNOWN-X', 'Hingna', 2)), []);
});
test('rejects invalid origin and quantity', () => {
  assert.throws(() => lookup('6205-2RS', 'unknown', 2), /Check origin/);
  for (const qty of [0, -1, 1.5, 10001, NaN]) {
    assert.throws(() => lookup('6205-2RS', 'Hingna', qty), /Check origin/);
  }
});
