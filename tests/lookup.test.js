const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scriptStart = html.indexOf('<script>');
const scriptEnd = html.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'index.html must contain the application script');
const appModule = { exports: {} };
vm.runInNewContext(html.slice(scriptStart + '<script>'.length, scriptEnd), { module: appModule });
const { lookup, normalize } = appModule.exports;

test('normalizes whitespace and Unicode dash variants without changing the suffix', () => {
  assert.equal(normalize(' 6205 – 2RS '), '6205-2RS');
  assert.equal(normalize('6205-ZZ'), '6205-ZZ');
});

test('returns only fresh exact matches and ranks by estimated pickup time', () => {
  const result = lookup('6205-2RS', 'Hingna', 2);

  assert.deepEqual(Array.from(result.found, item => item.id), ['H-12', 'B-04']);
  assert.equal(result.stale, 1);
  assert.equal(result.low, 1);
  assert.ok(result.found[0].eta <= result.found[1].eta);
});

test('excludes listings that cannot satisfy the requested quantity', () => {
  const result = lookup('6205-2RS', 'Hingna', 5);

  assert.deepEqual(Array.from(result.found, item => item.id), ['B-04']);
  assert.equal(result.low, 2);
});

test('does not treat a different bearing suffix as an exact match', () => {
  const result = lookup('6205-ZZ', 'Hingna', 2);

  assert.deepEqual(Array.from(result.found, item => item.id), ['H-15']);
  assert.equal(result.code, '6205-ZZ');
});

test('returns no substitute for an unknown part code', () => {
  const result = lookup('UNKNOWN-X', 'Hingna', 1);

  assert.deepEqual(Array.from(result.found), []);
  assert.equal(result.stale, 0);
  assert.equal(result.low, 0);
});

test('rejects invalid pickup origins and quantities', () => {
  assert.throws(() => lookup('6205-2RS', 'Unknown', 2), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 0), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 1.5), /Check origin and quantity/);
  assert.throws(() => lookup('6205-2RS', 'Hingna', 10001), /Check origin and quantity/);
});
