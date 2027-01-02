const test = require('node:test');
const assert = require('node:assert/strict');
const { lookup, normalize } = require('../index.html');

test('normalizes whitespace and Unicode dash variants without changing the suffix', () => {
  assert.equal(normalize(' 6205 – 2RS '), '6205-2RS');
  assert.equal(normalize('6205-ZZ'), '6205-ZZ');
});

test('returns only fresh exact matches and ranks by estimated pickup time', () => {
  const result = lookup('6205-2RS', 'Hingna', 2);

  assert.deepEqual(result.found.map(item => item.id), ['H-12', 'B-04']);
  assert.equal(result.stale, 1);
  assert.equal(result.low, 1);
  assert.ok(result.found[0].eta <= result.found[1].eta);
});

test('excludes listings that cannot satisfy the requested quantity', () => {
  const result = lookup('6205-2RS', 'Hingna', 5);

  assert.deepEqual(result.found.map(item => item.id), ['B-04']);
  assert.equal(result.low, 2);
});

test('does not treat a different bearing suffix as an exact match', () => {
  const result = lookup('6205-ZZ', 'Hingna', 2);

  assert.deepEqual(result.found.map(item => item.id), ['H-15']);
  assert.equal(result.code, '6205-ZZ');
});

test('returns no substitute for an unknown part code', () => {
  const result = lookup('UNKNOWN-X', 'Hingna', 1);

  assert.deepEqual(result.found, []);
  assert.equal(result.stale, 0);
  assert.equal(result.low, 0);
});

test('rejects invalid pickup origins and quantities', () => {
  assert.throws(() => lookup('6205-2RS', 'Unknown', 2), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 0), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 1.5), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 10001), /Check origin and quantity/);
});
