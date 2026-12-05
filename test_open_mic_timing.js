const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');
const context = {};
vm.createContext(context);

for (const name of [
  'groupOpenMicsByClock',
  'getOpenMicClockKey',
  'formatOpenMicCountdown',
  'getOpenMicStreet'
]) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} exists in app.js`);
  const end = source.indexOf('\nfunction ', start + 1);
  vm.runInContext(source.slice(start, end === -1 ? undefined : end), context);
}

const mics = [
  { id: 'a', startMinutes: 1080 },
  { id: 'b', startMinutes: 1140 },
  { id: 'c', startMinutes: 1200 },
  { id: 'd', startMinutes: 1260 },
  { id: 'e', startMinutes: 1290 },
  { id: 't', startMinutes: null, signupMinutes: null }
];

const ids = (list) => list.map((mic) => mic.id).join(',');

// At 1230: d is next up, c just started, e and the untimed mic are later,
// a and b are earlier.
let clock = context.groupOpenMicsByClock(mics, 1230);
assert.equal(ids(clock.nextUp), 'd', 'the soonest upcoming mic is next up');
assert.equal(ids(clock.justStarted), 'c', 'a mic that started within the hour is just started');
assert.equal(ids(clock.later), 'e,t', 'later mics keep input order and include the untimed mic');
assert.equal(ids(clock.earlier), 'a,b', 'mics started more than an hour ago are earlier');

// At exactly 1200 the same grouping holds: c counts as just started, not next up.
clock = context.groupOpenMicsByClock(mics, 1200);
assert.equal(ids(clock.nextUp), 'd', 'next up is unchanged at the start boundary');
assert.equal(ids(clock.justStarted), 'c', 'a mic starting now is just started');
assert.equal(ids(clock.later), 'e,t', 'later is unchanged at the start boundary');
assert.equal(ids(clock.earlier), 'a,b', 'earlier is unchanged at the start boundary');

// At 1400 every timed mic is more than an hour old, so only the untimed mic
// remains in the later bucket.
clock = context.groupOpenMicsByClock(mics, 1400);
assert.equal(ids(clock.nextUp), '', 'nothing is next up once every timed mic has started');
assert.equal(ids(clock.justStarted), '', 'nothing is just started once the hour has passed');
assert.equal(ids(clock.later), 't', 'the untimed mic stays in later');
assert.equal(ids(clock.earlier), 'a,b,c,d,e', 'every timed mic is earlier');

assert.equal(context.getOpenMicClockKey(mics, 1230), 'd|c|e,t|a,b',
  'the clock key joins the four buckets with pipes');

// Countdown wording.
assert.equal(context.formatOpenMicCountdown(1260, 1230), 'Starts in 30 min');
assert.equal(context.formatOpenMicCountdown(1290, 1230), 'Starts in 1 hr');
assert.equal(context.formatOpenMicCountdown(1320, 1230), 'Starts in 1 hr 30 min');
assert.equal(context.formatOpenMicCountdown(1200, 1230), 'Started 30 min ago');
assert.equal(context.formatOpenMicCountdown(1200, 1200), 'Starting now');
assert.equal(context.formatOpenMicCountdown(null, 1200), '', 'no start time prints nothing');

// Street line: the city is stripped from a full address, a city-only address
// prints nothing, and an unknown city keeps the whole string.
assert.equal(context.getOpenMicStreet('289 NW Chehalis Ave, Chehalis, WA 98532', 'Chehalis'),
  '289 NW Chehalis Ave');
assert.equal(context.getOpenMicStreet('Chehalis, WA 98532', 'Chehalis'), '');
assert.equal(context.getOpenMicStreet('Somewhere', ''), 'Somewhere');

console.log('PASS: open mic timing groups, countdowns and street lines');
