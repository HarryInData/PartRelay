// Run with Node.js 18+: node --test test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const html = readFileSync(require('node:path').join(__dirname, 'index.html'), 'utf8');
const script = html.match(/<script>([\\s\\S]*?)<\\/script>/)[1];
const sandbox = { module: { exports: {} } };
runInNewContext(script, sandbox, { timeout: 1000 });
const { lookup, normalize, sanitizeDrafts } = sandbox.module.exports;

test('normalizes case, whitespace and typographic hyphens', () => {
  assert.equal(normalize(' 6205 – 2rs '), '6205-2RS');
});
test('ranks fresh exact matches by pickup time', () => {
  const result = lookup('6205-2RS', 'Hingna', 2);
  assert.equal(Array.from(result.found, x => x.id).join(','), 'H-12,B-04');
  assert.equal(result.found[0].eta, 20);
  assert.equal(result.stale, 1);
  assert.equal(result.low, 1);
});
test('quantity excludes insufficient and stale inventory', () => {
  assert.equal(Array.from(lookup('6205-2RS', 'Hingna', 5).found, x => x.id).join(','), 'B-04');
  assert.equal(lookup('6205-2RS', 'Hingna', 11).found.length, 0);
});
test('never substitutes a different suffix or unknown part', () => {
  assert.equal(lookup('6205-ZZ', 'Hingna', 2).found[0].id, 'H-15');
  assert.equal(lookup('UNKNOWN-X', 'Hingna', 2).found.length, 0);
});
test('rejects invalid origins and quantities', () => {
  for (const qty of [0, -1, 1.5, 10001, NaN]) {
    assert.throws(() => lookup('6205-2RS', 'Hingna', qty), /Check origin and quantity/);
  }
  assert.throws(() => lookup('6205-2RS', 'unknown', 2), /Check origin and quantity/);
});
test('sanitizes malformed, duplicate and oversized draft collections', () => {
  const records = [
    { id: 'H-12:2:Hingna', message: 'Valid draft' },
    { id: 'H-12:2:Hingna', message: 'Duplicate ID' },
    { id: 'bad id', message: 'Invalid ID' },
    { id: 'B-04:2:Hingna', message: 'x'.repeat(501) },
    null,
    { id: 'B-04:2:Hingna', message: 'Second valid draft' }
  ];
  assert.deepEqual(
    Array.from(sanitizeDrafts(records), item => item.message),
    ['Valid draft', 'Second valid draft']
  );
  assert.deepEqual(sanitizeDrafts({}), []);
});
test('caps accepted draft history at 50 records', () => {
  const records = Array.from({ length: 60 }, (_, i) => ({
    id: 'H-' + i + ':2:Hingna',
    message: 'Draft ' + i
  }));
  const result = sanitizeDrafts(records);
  assert.equal(result.length, 50);
  assert.equal(result[0].message, 'Draft 0');
  assert.equal(result[49].message, 'Draft 49');
});
