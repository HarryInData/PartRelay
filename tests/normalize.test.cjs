const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\\s\\S]*?)<\\/script>/);
assert.ok(script, 'index.html should contain the application script');

const module = { exports: {} };
vm.runInNewContext(script[1], { module, exports: module.exports });
const { normalize, isValidListing } = module.exports;

test('normalizes Unicode hyphen and dash variants to ASCII hyphens', () => {
  for (const dash of ['‐', '‑', '‒', '–', '—', '−', '﹣', '－']) {
    assert.equal(normalize('6205' + dash + '2RS'), '6205-2RS', 'dash U+' + dash.codePointAt(0).toString(16).toUpperCase() + ' should normalize');
  }
});

test('normalizes surrounding and repeated whitespace around separators', () => {
  assert.equal(normalize('  6205   –   2rs  '), '6205-2RS');
});

test('preserves meaningful part-code suffixes', () => {
  assert.notEqual(normalize('6205-2RS'), normalize('6205-ZZ'));
});

test('rejects negative and non-finite stock ages', () => {
  assert.equal(isValidListing({ age: -1, stock: 2 }), false);
  assert.equal(isValidListing({ age: NaN, stock: 2 }), false);
  assert.equal(isValidListing({ age: Infinity, stock: 2 }), false);
});

test('rejects negative and fractional stock quantities', () => {
  assert.equal(isValidListing({ age: 10, stock: -1 }), false);
  assert.equal(isValidListing({ age: 10, stock: 1.5 }), false);
});

test('accepts non-negative finite age and integer stock metadata', () => {
  assert.equal(isValidListing({ age: 0, stock: 0 }), true);
  assert.equal(isValidListing({ age: 120, stock: 3 }), true);
});
