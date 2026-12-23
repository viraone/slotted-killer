const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const context = {};
vm.createContext(context);

const sliceFunction = (name) => {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} exists in app.js`);
  const end = source.indexOf('\nfunction ', start + 1);
  return source.slice(start, end === -1 ? undefined : end);
};

vm.runInContext(sliceFunction('openMicListHasPrerender'), context);

const openMicListHasPrerender = context.openMicListHasPrerender;

// openMicListHasPrerender
assert.equal(openMicListHasPrerender(null), false);
assert.equal(openMicListHasPrerender({ querySelector: () => null }), false);
assert.equal(openMicListHasPrerender({ querySelector: () => ({}) }), true);

console.log('test_seo_prerender_swap.js passed');
