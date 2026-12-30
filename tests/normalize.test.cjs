const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(script, 'index.html should contain the application script');

const module = { exports: {} };
vm.runInNewContext(script[1], { module, exports: module.exports });
const { normalize } = module.exports;

test('normalizes Unicode hyphen and dash variants to ASCII hyphens', () => {
  for (const dash of ['‐', '‑', '‒', '–', '—', '−', '﹣', '－']) {
    assert.equal(normalize(\`6205\${dash}2RS\`), '6205-2RS', \`dash U+\${dash.codePointAt(0).toString(16).toUpperCase()} should normalize\`);
  }
});

test('normalizes surrounding and repeated whitespace around separators', () => {
  assert.equal(normalize('  6205   –   2rs  '), '6205-2RS');
});

test('preserves meaningful part-code suffixes', () => {
  assert.notEqual(normalize('6205-2RS'), normalize('6205-ZZ'));
});
