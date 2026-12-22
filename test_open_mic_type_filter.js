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

// countOpenMicsByCategory calls classifyOpenMicCategory, so both run in the
// same vm context.
vm.runInContext(sliceFunction('classifyOpenMicCategory'), context);
vm.runInContext(sliceFunction('getOpenMicTypeFilterLabel'), context);
vm.runInContext(sliceFunction('countOpenMicsByCategory'), context);
vm.runInContext(sliceFunction('formatOpenMicTypeCount'), context);

const getOpenMicTypeFilterLabel = context.getOpenMicTypeFilterLabel;
const countOpenMicsByCategory = context.countOpenMicsByCategory;
const formatOpenMicTypeCount = context.formatOpenMicTypeCount;

// getOpenMicTypeFilterLabel
assert.equal(getOpenMicTypeFilterLabel('comedy'), 'Comedy only');
assert.equal(getOpenMicTypeFilterLabel('variety'), 'Mix music');
assert.equal(getOpenMicTypeFilterLabel('all'), 'All mics');
assert.equal(getOpenMicTypeFilterLabel(''), 'All mics');
assert.equal(getOpenMicTypeFilterLabel(undefined), 'All mics');
assert.equal(getOpenMicTypeFilterLabel(null), 'All mics');
assert.equal(getOpenMicTypeFilterLabel('anything else'), 'All mics');

// countOpenMicsByCategory
const emptyCounts = countOpenMicsByCategory(null);
assert.equal(emptyCounts.all, 0);
assert.equal(emptyCounts.comedy, 0);
assert.equal(emptyCounts.variety, 0);

const notArrayCounts = countOpenMicsByCategory('nope');
assert.equal(notArrayCounts.all, 0);
assert.equal(notArrayCounts.comedy, 0);
assert.equal(notArrayCounts.variety, 0);

const mixedCounts = countOpenMicsByCategory([
  { micType: 'Comedy' },
  { micType: 'Only Comedy' },
  { micType: 'Mix Mic / Comedy allowed' },
  { micType: '' },
  {}
]);
assert.equal(mixedCounts.all, 5);
assert.equal(mixedCounts.comedy, 2);
assert.equal(mixedCounts.variety, 1);

const emptyArrayCounts = countOpenMicsByCategory([]);
assert.equal(emptyArrayCounts.all, 0);
assert.equal(emptyArrayCounts.comedy, 0);
assert.equal(emptyArrayCounts.variety, 0);

// formatOpenMicTypeCount
assert.equal(formatOpenMicTypeCount(12), '· 12 mics');
assert.equal(formatOpenMicTypeCount(1), '· 1 mic');
assert.equal(formatOpenMicTypeCount(0), '· 0 mics');
assert.equal(formatOpenMicTypeCount(null), '');
assert.equal(formatOpenMicTypeCount(undefined), '');
assert.equal(formatOpenMicTypeCount(NaN), '');
assert.equal(formatOpenMicTypeCount(-1), '');
assert.equal(formatOpenMicTypeCount('5'), '');
assert.equal(formatOpenMicTypeCount(Infinity), '');

console.log('test_open_mic_type_filter.js passed');
