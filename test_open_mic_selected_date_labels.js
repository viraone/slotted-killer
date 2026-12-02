const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const context = {};
vm.createContext(context);

for (const name of [
  'getSeattleNow',
  'formatOpenMicShortDate',
  'buildOpenMicEyebrowText',
  'openMicNeedsDateBadge'
]) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} exists in app.js`);
  const end = source.indexOf('\nfunction ', start + 1);
  vm.runInContext(source.slice(start, end === -1 ? undefined : end), context);
}

// formatOpenMicShortDate reads the Seattle calendar date, so a UTC evening
// stays on the same weekday the comic sees in Seattle.
assert.equal(context.formatOpenMicShortDate(new Date('2026-12-08T20:00:00Z')), 'Tuesday, Dec 8',
  'a December evening reads as its Seattle weekday and month/day');
assert.equal(context.formatOpenMicShortDate(new Date('2026-12-03T06:30:00Z')), 'Wednesday, Dec 2',
  'a UTC morning that is still Wednesday night in Seattle reads as Wednesday');
assert.equal(context.formatOpenMicShortDate(new Date('2026-09-15T20:00:00Z')), 'Tuesday, Sept 15',
  'September is abbreviated Sept, matching formatUpcomingOpenMicDate');
assert.equal(context.formatOpenMicShortDate(new Date('2027-01-05T20:00:00Z')), 'Tuesday, Jan 5',
  'a January date names its weekday and month/day');

// The eyebrow above the day list.
assert.equal(context.buildOpenMicEyebrowText(true, new Date('2026-12-08T20:00:00Z')), 'Open Mics Today',
  'the selected day being today reads as Open Mics Today');
assert.equal(
  context.buildOpenMicEyebrowText(false, new Date('2026-12-02T20:00:00Z')),
  'Upcoming Open Mics · Today is Wednesday, Dec 2',
  'a non-today selection names what today really is'
);

// Venue-calendar mics are typed 'weekly' but only run on posted dates, so they
// earn the exact-date badge; a plain weekly mic does not.
assert.equal(context.openMicNeedsDateBadge({ recurrence: null }), false,
  'a mic with no recurrence gets no date badge');
assert.equal(context.openMicNeedsDateBadge({ recurrence: { type: 'weekly' } }), false,
  'a plain weekly mic is genuinely every week and gets no date badge');
assert.equal(
  context.openMicNeedsDateBadge({ recurrence: { type: 'weekly', skipDates: ['2026-11-24'] } }),
  false,
  'a weekly mic that only skips a date is still every week and gets no date badge'
);
assert.equal(
  context.openMicNeedsDateBadge({ recurrence: { type: 'weekly', checkedAt: '2026-11-01' } }),
  true,
  'a weekly mic checked against the venue calendar is not really every week'
);
assert.equal(
  context.openMicNeedsDateBadge({ recurrence: { type: 'weekly', confirmedThrough: '2026-12-31' } }),
  true,
  'a weekly mic posted through a confirmed date is not really every week'
);
assert.equal(
  context.openMicNeedsDateBadge({ recurrence: { type: 'monthly-nth-weekday' } }),
  true,
  'a monthly-nth-weekday mic gets the exact-date badge'
);

// The old "Happening this <day>" / "Not happening this <day>" copy is gone.
assert.ok(!source.includes('Happening this '), 'the source no longer says "Happening this "');
assert.ok(!source.includes('Not happening this '), 'the source no longer says "Not happening this "');

console.log('PASS: selected-date labels name the Seattle weekday, Sept is abbreviated, and the eyebrow states today');
