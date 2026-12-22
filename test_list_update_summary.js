const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const context = {};
vm.createContext(context);

const start = source.indexOf('function formatListUpdateSummary(');
assert.ok(start >= 0, 'formatListUpdateSummary exists in app.js');
const end = source.indexOf('\nfunction ', start + 1);
vm.runInContext(source.slice(start, end === -1 ? undefined : end), context);

const format = context.formatListUpdateSummary;
const now = Date.parse('2026-12-22T17:00:00Z');

assert.equal(
  format(['2026-12-22T15:00:00Z', '2026-12-21T20:00:00Z', '2026-12-16T18:00:00Z'], now),
  'Updated today \u00b7 3 updates this week'
);
assert.equal(
  format(['2026-12-21T20:00:00Z'], now),
  'Updated yesterday \u00b7 1 update this week'
);
assert.equal(
  format(['2026-12-19T20:00:00Z', '2026-12-18T20:00:00Z'], now),
  'Updated Dec 19 \u00b7 2 updates this week'
);
assert.equal(
  format(['2026-12-22T06:30:00Z'], now),
  'Updated yesterday \u00b7 1 update this week'
);
assert.equal(
  format(['2026-12-10T20:00:00Z'], now),
  ''
);
assert.equal(
  format([], now),
  ''
);
assert.equal(
  format(null, now),
  ''
);
assert.equal(
  format(['nope'], now),
  ''
);
assert.equal(
  format(['2026-12-22T15:00:00Z', '2026-12-10T20:00:00Z', 'nope'], now),
  'Updated today \u00b7 1 update this week'
);
assert.equal(
  format(['2026-12-23T15:00:00Z'], now),
  ''
);

console.log('PASS: list update summary wording, Pacific day, 7-day window and bad input');
