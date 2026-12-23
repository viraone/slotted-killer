'use strict';

const assert = require('node:assert/strict');
const bridge = require('./scripts/seo/app-bridge.js');

assert.deepEqual(
  bridge.DAY_NAMES,
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
);

const weeklyTuesday = {
  tuesday: 'Yes',
  monday: 'no',
  recurrence: { type: 'weekly', weekday: 'Tuesday' }
};
assert.equal(bridge.occursOn(weeklyTuesday, '2026-12-22'), true);
assert.equal(bridge.occursOn(weeklyTuesday, '2026-12-23'), false);
assert.equal(bridge.nextOccurrence(weeklyTuesday, '2026-12-23'), '2026-12-29');

const skippedMonthly = {
  tuesday: 'Yes',
  recurrence: {
    type: 'monthly-nth-weekday',
    weekday: 'Tuesday',
    nth: 4,
    skipDates: ['2026-12-22']
  }
};
assert.equal(bridge.occursOn(skippedMonthly, '2026-12-22'), false);
assert.equal(bridge.nextOccurrence(skippedMonthly, '2026-12-22'), '2027-01-26');

const fridayMic = { friday: 'Yes' };
assert.equal(bridge.nextOccurrence(fridayMic, '2026-12-22'), '2026-12-25');

const inactiveMic = {
  monday: 'no',
  tuesday: 'no',
  wednesday: 'no',
  thursday: 'no',
  friday: 'no',
  saturday: 'no',
  sunday: 'no'
};
assert.equal(bridge.nextOccurrence(inactiveMic, '2026-12-22'), null);

const oneTimeSunday = {
  sunday: 'Yes',
  recurrence: {
    type: 'one-time',
    weekday: 'Sunday',
    additionalDates: ['2026-12-20']
  }
};
assert.equal(bridge.occursOn(oneTimeSunday, '2026-12-20'), true);
assert.equal(bridge.nextOccurrence(oneTimeSunday, '2026-12-22'), null);

const dayFlagMic = {
  monday: 'REQ. ->',
  tuesday: 'no',
  wednesday: 'No',
  thursday: '',
  friday: 'Yes',
  saturday: 'y',
  sunday: 'YES',
  recurrence: { type: 'weekly', weekday: 'Friday' }
};
const bridgedDays = bridge.toBridgeMic(dayFlagMic);
assert.deepEqual(bridgedDays.days, {
  Monday: false,
  Tuesday: false,
  Wednesday: false,
  Thursday: false,
  Friday: true,
  Saturday: true,
  Sunday: true
});
assert.deepEqual(bridgedDays.recurrence, { type: 'weekly', weekday: 'Friday', skipDates: [] });

const bridgedRecurrence = bridge.toBridgeMic({
  tuesday: 'Yes',
  anchorDate: ' 2026-01-06 ',
  recurrence: {
    type: 'weekly',
    weekday: 'Tuesday',
    skipDates: ['2026-12-22', 'bad', ' 2026-12-29 ']
  }
});
assert.deepEqual(bridgedRecurrence.recurrence.skipDates, ['2026-12-22', '2026-12-29']);
assert.equal(bridgedRecurrence.anchorDate, '2026-01-06');
assert.equal(bridge.toBridgeMic({ recurrence: { anchorDate: '2026-02-01' } }).anchorDate, '2026-02-01');
assert.equal(bridge.toBridgeMic({ recurrence: { startDate: '2026-03-01' } }).anchorDate, '2026-03-01');
assert.equal(bridge.toBridgeMic({ recurrence: [] }).recurrence, null);

assert.deepEqual(bridge.parseTimes('6:30pm/7pm-9pm'), {
  signupMinutes: 1110,
  startMinutes: 1140,
  endMinutes: 1260
});
const onlineTimes = bridge.parseTimes('online/7:30pm');
assert.equal(onlineTimes.signupMinutes, null);
assert.equal(onlineTimes.startMinutes, 1170);
assert.equal(onlineTimes.endMinutes, null);
assert.deepEqual(bridge.parseTimes(''), {
  signupMinutes: null,
  startMinutes: null,
  endMinutes: null
});

assert.equal(bridge.formatClock(1140), '7:00 PM');
assert.equal(bridge.formatClock(null), '');
assert.equal(bridge.formatClock(undefined), '');
assert.equal(bridge.formatClock(0), '12:00 AM');

assert.equal(bridge.classify('Comedy'), 'comedy');
assert.equal(bridge.classify('Variety Open Mic'), 'variety');
assert.equal(bridge.classify(''), null);

assert.equal(bridge.dayNameOf('2026-12-22'), 'Tuesday');
assert.equal(bridge.addDays('2026-12-31', 1), '2027-01-01');
assert.equal(bridge.addDays('2026-03-01', -1), '2026-02-28');
assert.equal(bridge.pacificOffset('2026-12-22'), '-08:00');
assert.equal(bridge.pacificOffset('2026-07-01'), '-07:00');
assert.equal(bridge.seattleToday(new Date('2026-12-23T05:00:00Z')), '2026-12-22');
assert.equal(bridge.seattleToday(new Date('2026-07-01T06:59:00Z')), '2026-06-30');

console.log('test_seo_app_bridge.js passed');
