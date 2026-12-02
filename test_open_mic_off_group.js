const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const context = {};
vm.createContext(context);

for (const name of [
  'getSeattleNow',
  'formatOpenMicShortDate',
  'formatOpenMicSeattleMonthDay',
  'buildOpenMicOffGroupLabel',
  'buildOpenMicOffStatusText'
]) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} exists in app.js`);
  const end = source.indexOf('\nfunction ', start + 1);
  vm.runInContext(source.slice(start, end === -1 ? undefined : end), context);
}

// app.js checks `upcomingDate instanceof Date`, and a Date made in the test's
// realm is not an instance of the VM's Date, so create dates inside the VM.
function seattleDate(iso) {
  return vm.runInContext(`new Date(${JSON.stringify(iso)})`, context);
}

// The collapsed off-group label. Today says "tonight" and names the Seattle
// weekday; other days spell the date out. A single unconfirmed entry widens
// the wording to "off or unconfirmed".
const wednesdayEvening = seattleDate('2026-12-02T20:00:00Z');
assert.equal(context.buildOpenMicOffGroupLabel(1, 0, true, wednesdayEvening),
  '1 Wednesday mic is off tonight',
  'one mic off today reads in the singular with the Seattle weekday');
assert.equal(context.buildOpenMicOffGroupLabel(2, 0, true, wednesdayEvening),
  '2 Wednesday mics are off tonight',
  'two mics off today reads in the plural');
assert.equal(context.buildOpenMicOffGroupLabel(2, 1, true, wednesdayEvening),
  '2 Wednesday mics are off or unconfirmed tonight',
  'one unconfirmed entry widens the label to off or unconfirmed');

const tuesdayEvening = seattleDate('2026-12-08T20:00:00Z');
assert.equal(context.buildOpenMicOffGroupLabel(1, 0, false, tuesdayEvening),
  '1 mic is off Tuesday, Dec 8',
  'one mic off on another day spells out the date');
assert.equal(context.buildOpenMicOffGroupLabel(3, 1, false, tuesdayEvening),
  '3 mics are off or unconfirmed Tuesday, Dec 8',
  'several mics, one unconfirmed, is plural and says off or unconfirmed');

// The amber status pill on each collapsed row: a holiday name wins, then the
// unconfirmed note, then the next date, then a fallback.
assert.equal(
  context.buildOpenMicOffStatusText({
    upcomingDate: seattleDate('2026-12-03T20:00:00Z'),
    isUnconfirmed: false,
    holidayName: 'Thanksgiving'
  }),
  'Off for Thanksgiving · Next Dec 3',
  'a holiday off with a next date names both'
);
assert.equal(
  context.buildOpenMicOffStatusText({ upcomingDate: null, isUnconfirmed: false, holidayName: 'Thanksgiving' }),
  'Off for Thanksgiving',
  'a holiday off with no next date names only the holiday'
);
assert.equal(
  context.buildOpenMicOffStatusText({ upcomingDate: null, isUnconfirmed: true, holidayName: null }),
  'Schedule not posted yet',
  'an unconfirmed mic with no next date says the schedule is not posted'
);
assert.equal(
  context.buildOpenMicOffStatusText({
    upcomingDate: seattleDate('2026-12-23T20:00:00Z'),
    isUnconfirmed: false,
    holidayName: null
  }),
  'Next Dec 23',
  'a known next date reads as Next with the Seattle month/day'
);
assert.equal(
  context.buildOpenMicOffStatusText({ upcomingDate: null, isUnconfirmed: false, holidayName: null }),
  'Next date not posted',
  'no holiday, no unconfirmed note and no next date falls back to date not posted'
);

// The day list must actually render the off group it builds.
const mapViewStart = source.indexOf('async function renderOpenMicMapView(');
assert.ok(mapViewStart >= 0, 'renderOpenMicMapView exists in app.js');
const mapViewEnd = source.indexOf('\nfunction ', mapViewStart + 1);
const mapViewSource = source.slice(mapViewStart, mapViewEnd === -1 ? undefined : mapViewEnd);
assert.ok(mapViewSource.includes('renderOpenMicOffGroup('),
  'renderOpenMicMapView calls renderOpenMicOffGroup');

console.log('PASS: off-group labels and status pills read naturally, and the map view renders the group');
