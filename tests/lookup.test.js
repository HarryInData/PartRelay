const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\\s\\S]*?)<\\/script>/i)?.[1];

assert.ok(script, 'index.html must contain the application script');

const sandbox = { module: { exports: {} } };
vm.runInNewContext(script, sandbox, { filename: 'index.html' });

const { lookup, normalize } = sandbox.module.exports;

test('normalize trims, uppercases, and standardizes dash variants', () => {
  assert.equal(normalize(' 6205 – 2rs '), '6205-2RS');
});

test('lookup returns only fresh exact matches with sufficient stock', () => {
  const result = lookup('6205-2RS', 'Hingna', 2);

  assert.deepEqual(Array.from(result.found, item => item.id), ['H-12', 'B-04']);
  assert.equal(result.stale, 1);
  assert.equal(result.low, 1);
  assert.equal(result.found[0].eta, 20);
});

test('lookup excludes listings that cannot fulfil the requested quantity', () => {
  const result = lookup('6205-2RS', 'Hingna', 5);

  assert.deepEqual(Array.from(result.found, item => item.id), ['B-04']);
  assert.equal(result.low, 2);
});

test('lookup treats a different part suffix as a different part', () => {
  const result = lookup('6205-ZZ', 'Hingna', 2);

  assert.deepEqual(Array.from(result.found, item => item.id), ['H-15']);
});

test('lookup rejects unknown origins and invalid quantities', () => {
  assert.throws(() => lookup('6205-2RS', 'Unknown', 2), /origin and quantity/i);
  for (const quantity of [0, -1, 1.5, 10001, NaN, Infinity]) {
    assert.throws(() => lookup('6205-2RS', 'Hingna', quantity), /origin and quantity/i);
  }
});
