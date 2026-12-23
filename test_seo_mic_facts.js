'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const micFacts = require('./scripts/seo/mic-facts.js');

assert.equal(micFacts.escapeHtml('&<>"\''), '&amp;&lt;&gt;&quot;&#39;');
assert.equal(
  micFacts.escapeHtml('<a href="x">Tom & Jerry\'s</a>'),
  '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;'
);
assert.equal(micFacts.escapeHtml(null), '');
assert.equal(micFacts.escapeHtml(undefined), '');
assert.equal(micFacts.escapeHtml(''), '');
assert.equal(micFacts.escapeHtml(0), '0');

assert.equal(micFacts.slugify('Mount Vernon'), 'mount-vernon');
assert.equal(micFacts.slugify('SeaTac'), 'seatac');
assert.equal(micFacts.slugify('  Hello,   World!  '), 'hello-world');
assert.equal(micFacts.slugify('A--B__C'), 'a-b-c');
assert.equal(micFacts.slugify(''), '');
assert.equal(micFacts.slugify(null), '');

assert.deepEqual(micFacts.parseLocation('210 Broadway E, Seattle, WA 98102'), {
  street: '210 Broadway E',
  city: 'Seattle',
  region: 'WA',
  postalCode: '98102'
});
assert.deepEqual(micFacts.parseLocation('3100 Airport Way S, Suite 2, Seattle, WA 98134'), {
  street: '3100 Airport Way S, Suite 2',
  city: 'Seattle',
  region: 'WA',
  postalCode: '98134'
});
assert.deepEqual(micFacts.parseLocation('123 Main St, Tacoma, WA'), {
  street: '123 Main St',
  city: 'Tacoma',
  region: 'WA',
  postalCode: ''
});
assert.deepEqual(micFacts.parseLocation('1 Main St, Seattle, WA 98101-1234'), {
  street: '1 Main St',
  city: 'Seattle',
  region: 'WA',
  postalCode: '98101-1234'
});
assert.deepEqual(micFacts.parseLocation('  Somewhere Else  '), {
  street: 'Somewhere Else',
  city: '',
  region: '',
  postalCode: ''
});
assert.deepEqual(micFacts.parseLocation('123 Main St, Seattle'), {
  street: '123 Main St, Seattle',
  city: '',
  region: '',
  postalCode: ''
});
assert.deepEqual(micFacts.parseLocation(''), {
  street: '',
  city: '',
  region: '',
  postalCode: ''
});
assert.deepEqual(micFacts.parseLocation(null), {
  street: '',
  city: '',
  region: '',
  postalCode: ''
});

assert.deepEqual(micFacts.priceInfo('Free'), { label: 'Free', isFree: true, amount: 0 });
assert.deepEqual(micFacts.priceInfo('  no cover  '), { label: 'no cover', isFree: true, amount: 0 });
assert.deepEqual(micFacts.priceInfo('FREE'), { label: 'FREE', isFree: true, amount: 0 });
assert.deepEqual(micFacts.priceInfo('$5'), { label: '$5', isFree: false, amount: 5 });
assert.deepEqual(micFacts.priceInfo('$5.50'), { label: '$5.50', isFree: false, amount: 5.5 });
assert.deepEqual(micFacts.priceInfo('Free; purchase required to perform'), {
  label: 'Free; purchase required to perform',
  isFree: false,
  amount: null
});
assert.deepEqual(micFacts.priceInfo('$10 suggested donation'), {
  label: '$10 suggested donation',
  isFree: false,
  amount: null
});
assert.deepEqual(micFacts.priceInfo('No cover charge'), {
  label: 'No cover charge',
  isFree: false,
  amount: null
});
assert.deepEqual(micFacts.priceInfo(''), { label: '', isFree: false, amount: null });
assert.deepEqual(micFacts.priceInfo(null), { label: '', isFree: false, amount: null });

assert.equal(micFacts.buildMicFacts(null, '2026-12-22'), null);
assert.equal(micFacts.buildMicFacts({}, '2026-12-22'), null);
assert.equal(micFacts.buildMicFacts({ id: 'x' }, '2026-12-22'), null);
assert.equal(micFacts.buildMicFacts({ name: 'X' }, '2026-12-22'), null);
assert.equal(micFacts.buildMicFacts({ id: '  ', name: 'X' }, '2026-12-22'), null);

const minimal = micFacts.buildMicFacts({ id: 'Test Mic', name: 'Test Mic' }, '2026-12-22');
assert.equal(minimal.id, 'Test Mic');
assert.equal(minimal.slug, 'test-mic');
assert.equal(minimal.name, 'Test Mic');
assert.equal(minimal.venue, 'Test Mic');
assert.equal(minimal.street, '');
assert.equal(minimal.city, '');
assert.equal(minimal.region, '');
assert.equal(minimal.postalCode, '');
assert.equal(minimal.citySlug, '');
assert.deepEqual(minimal.days, []);
assert.equal(minimal.recurrenceText, '');
assert.equal(minimal.nextDate, null);
assert.equal(minimal.signupLabel, '');
assert.equal(minimal.startLabel, '');
assert.equal(minimal.endLabel, '');
assert.equal(minimal.startMinutes, null);
assert.equal(minimal.endMinutes, null);
assert.equal(minimal.type, '');
assert.equal(minimal.category, null);
assert.deepEqual(minimal.price, { label: '', isFree: false, amount: null });
assert.equal(minimal.age, '');
assert.equal(minimal.host, '');
assert.equal(minimal.notes, '');
assert.equal(minimal.signupDetails, '');
assert.equal(minimal.signupUrl, '');
assert.equal(minimal.contactUrl, '');
assert.equal(minimal.phone, '');
assert.equal(minimal.websiteUrl, '');
assert.equal(minimal.latitude, null);
assert.equal(minimal.longitude, null);
assert.equal(minimal.checkedAt, '');
const stringKeys = [
  'id', 'slug', 'name', 'venue', 'street', 'city', 'region', 'postalCode', 'citySlug',
  'recurrenceText', 'signupLabel', 'startLabel', 'endLabel', 'type', 'age', 'host',
  'notes', 'signupDetails', 'signupUrl', 'contactUrl', 'phone', 'websiteUrl', 'checkedAt'
];
stringKeys.forEach((key) => {
  assert.equal(typeof minimal[key], 'string', `${key} should be a string`);
});
assert.ok(Object.values(minimal).every((value) => value !== undefined));

const rich = micFacts.buildMicFacts({
  id: 'The Rich Mic & Lounge',
  name: 'The Rich Mic',
  venue: ' Rich Lounge ',
  location: '3100 Airport Way S, Suite 2, Seattle, WA 98134',
  timeSignupStart: '6:30pm/7pm-9pm',
  monday: 'no',
  tuesday: 'Yes',
  wednesday: 'no',
  thursday: 'Yes',
  friday: 'no',
  saturday: 'no',
  sunday: 'no',
  priceForTime: 'Free',
  openMicType: 'Variety / Mix Mic',
  ageRequirement: 'all ages',
  requirementsInfo: ' Bring a friend. ',
  signupDetails: ' Sign up at the door. ',
  webSignup: ' https://example.com/signup ',
  contact: 'https://instagram.com/rich',
  phone: ' (206) 555-0100 ',
  website: 'http://example.com ',
  host: 'Fallback Host',
  hostSchedule: { '2026-12-22': 'Special Host' },
  recurrence: {
    type: 'weekly',
    weekday: 'Tuesday',
    skipDates: ['bad'],
    checkedAt: ' 2026-12-20 '
  },
  recurrenceText: ' Every Tuesday and Thursday ',
  latitude: 47.6,
  longitude: -122.3
}, '2026-12-22');
assert.equal(rich.slug, 'the-rich-mic-lounge');
assert.equal(rich.venue, 'Rich Lounge');
assert.equal(rich.street, '3100 Airport Way S, Suite 2');
assert.equal(rich.city, 'Seattle');
assert.equal(rich.region, 'WA');
assert.equal(rich.postalCode, '98134');
assert.equal(rich.citySlug, 'seattle');
assert.deepEqual(rich.days, ['Tuesday', 'Thursday']);
assert.equal(rich.recurrenceText, 'Every Tuesday and Thursday');
assert.equal(rich.nextDate, '2026-12-22');
assert.equal(rich.signupLabel, '6:30 PM');
assert.equal(rich.startLabel, '7:00 PM');
assert.equal(rich.endLabel, '9:00 PM');
assert.equal(rich.startMinutes, 1140);
assert.equal(rich.endMinutes, 1260);
assert.equal(rich.type, 'Variety / Mix Mic');
assert.equal(rich.category, 'variety');
assert.deepEqual(rich.price, { label: 'Free', isFree: true, amount: 0 });
assert.equal(rich.age, 'All ages');
assert.equal(rich.host, 'Special Host');
assert.equal(rich.notes, 'Bring a friend.');
assert.equal(rich.signupDetails, 'Sign up at the door.');
assert.equal(rich.signupUrl, 'https://example.com/signup');
assert.equal(rich.contactUrl, 'https://instagram.com/rich');
assert.equal(rich.phone, '(206) 555-0100');
assert.equal(rich.websiteUrl, 'http://example.com');
assert.equal(rich.latitude, 47.6);
assert.equal(rich.longitude, -122.3);
assert.equal(rich.checkedAt, '2026-12-20');

const weeklyFallback = micFacts.buildMicFacts({
  id: 'fallback-weekly',
  name: 'Fallback Weekly',
  tuesday: 'Yes',
  thursday: 'Yes',
  recurrence: { type: 'weekly', weekday: 'Tuesday' }
}, '2026-12-22');
assert.deepEqual(weeklyFallback.days, ['Tuesday', 'Thursday']);
assert.equal(weeklyFallback.recurrenceText, 'Every Tuesday and Thursday');

const fridayFallback = micFacts.buildMicFacts({
  id: 'fallback-friday',
  name: 'Fallback Friday',
  friday: 'Yes'
}, '2026-12-22');
assert.deepEqual(fridayFallback.days, ['Friday']);
assert.equal(fridayFallback.recurrenceText, 'Every Friday');
assert.equal(fridayFallback.nextDate, '2026-12-25');

const monthlyNoText = micFacts.buildMicFacts({
  id: 'monthly',
  name: 'Monthly',
  tuesday: 'Yes',
  recurrence: { type: 'monthly-nth-weekday', weekday: 'Tuesday', nth: 4 }
}, '2026-12-22');
assert.equal(monthlyNoText.recurrenceText, '');

const weekdayOnly = micFacts.buildMicFacts({
  id: 'weekday-only',
  name: 'Weekday Only',
  recurrence: { type: 'weekly', weekday: 'tuesday' }
}, '2026-12-22');
assert.deepEqual(weekdayOnly.days, ['Tuesday']);
assert.equal(weekdayOnly.recurrenceText, 'Every Tuesday');
assert.equal(weekdayOnly.nextDate, '2026-12-22');

const onlineSignup = micFacts.buildMicFacts({
  id: 'online',
  name: 'Online Mic',
  timeSignupStart: 'online/7:30pm',
  tuesday: 'Yes'
}, '2026-12-22');
assert.equal(onlineSignup.signupLabel, 'Online');
assert.equal(onlineSignup.startLabel, '7:30 PM');
assert.equal(onlineSignup.startMinutes, 1170);

const dmSignup = micFacts.buildMicFacts({
  id: 'dm',
  name: 'DM Mic',
  timeSignupStart: 'DM/8pm',
  tuesday: 'Yes'
}, '2026-12-22');
assert.equal(dmSignup.signupLabel, 'DM');
assert.equal(dmSignup.startLabel, '8:00 PM');

const noSignupWord = micFacts.buildMicFacts({
  id: 'no-signup-word',
  name: 'No Signup Word',
  timeSignupStart: '/8pm',
  tuesday: 'Yes'
}, '2026-12-22');
assert.equal(noSignupWord.signupLabel, '');
assert.equal(noSignupWord.startLabel, '8:00 PM');

const wordOnly = micFacts.buildMicFacts({
  id: 'word-only',
  name: 'Word Only',
  timeSignupStart: 'email/7pm',
  tuesday: 'Yes'
}, '2026-12-22');
assert.equal(wordOnly.signupLabel, 'Email');

const hostFallback = micFacts.buildMicFacts({
  id: 'host-fallback',
  name: 'Host Fallback',
  tuesday: 'Yes',
  host: 'Default Host',
  hostSchedule: { '2026-12-29': 'Other Host' },
  recurrence: { type: 'weekly', weekday: 'Tuesday' }
}, '2026-12-22');
assert.equal(hostFallback.nextDate, '2026-12-22');
assert.equal(hostFallback.host, 'Default Host');

const skippedHost = micFacts.buildMicFacts({
  id: 'skip-host',
  name: 'Skip Host',
  tuesday: 'Yes',
  host: 'Default Host',
  hostSchedule: {
    '2026-12-22': 'Skipped Host',
    '2026-12-29': 'Next Host'
  },
  recurrence: { type: 'weekly', weekday: 'Tuesday', skipDates: ['2026-12-22'] }
}, '2026-12-22');
assert.equal(skippedHost.nextDate, '2026-12-29');
assert.equal(skippedHost.host, 'Next Host');

const contactPhone = micFacts.buildMicFacts({
  id: 'contact-phone',
  name: 'Phone Mic',
  contact: '(360) 239-3881'
}, '2026-12-22');
assert.equal(contactPhone.contactUrl, '');
assert.equal(contactPhone.phone, '(360) 239-3881');

const badContact = micFacts.buildMicFacts({
  id: 'bad-contact',
  name: 'Bad Phone Mic',
  contact: '360-239-388'
}, '2026-12-22');
assert.equal(badContact.phone, '');

const linkContact = micFacts.buildMicFacts({
  id: 'link-contact',
  name: 'Link Mic',
  contact: 'https://example.com/1234567890'
}, '2026-12-22');
assert.equal(linkContact.contactUrl, 'https://example.com/1234567890');
assert.equal(linkContact.phone, '');

const nonHttpValues = micFacts.buildMicFacts({
  id: 'non-http',
  name: 'Non HTTP',
  webSignup: 'N/A',
  website: 'www.example.com',
  ageRequirement: 'ALL AGES',
  recurrence: { type: 'weekly', weekday: 'Tuesday', checkedAt: '2026-2-1' }
}, '2026-12-22');
assert.equal(nonHttpValues.signupUrl, '');
assert.equal(nonHttpValues.websiteUrl, '');
assert.equal(nonHttpValues.age, 'All ages');
assert.equal(nonHttpValues.checkedAt, '');

// A pinned copy of a real listing (Emerald City Comedy Club as of 2026-12-22),
// so this test keeps passing when the live list changes.
const emeraldRecord = {
  "id": "emerald-city-comedy-club-210-broadway-e-seattle-wa-98102",
  "name": "Emerald City Comedy Club",
  "location": "210 Broadway E, Seattle, WA 98102",
  "timeSignupStart": "6pm/7pm",
  "monday": "no",
  "tuesday": "Yes",
  "wednesday": "no",
  "thursday": "no",
  "friday": "no",
  "saturday": "no",
  "sunday": "no",
  "priceForTime": "Free",
  "openMicType": "Comedy",
  "ageRequirement": "21+",
  "requirementsInfo": "Please confirm the event schedule on the venue’s website before attending. Doors open at 6:00 PM, and the show starts at 7:00 PM.",
  "webSignup": "https://www.emeraldcitycomedy.com/pages/open-mic-night",
  "recurrenceText": "Select Tuesdays, posted monthly",
  "recurrence": {
    "type": "weekly",
    "weekday": "Tuesday",
    "skipDates": [
      "2027-01-26",
      "2027-02-23",
      "2027-03-02",
      "2027-03-16"
    ],
    "additionalDates": [],
    "confirmedThrough": "2027-03-31",
    "checkedAt": "2026-12-22"
  },
  "latitude": 47.62026,
  "longitude": -122.320449,
  "showWhenInactive": true,
  "signupType": "both",
  "signupDetails": "Walk-in draw 6:00-6:45 PM for one of 15 3-minute spots, or submit your availability online (5-minute set) on the venue's open mic page. Online signups open on the 21st for the following month. Signing up doesn't guarantee a spot.",
  "hostSchedule": {
    "2026-12-15": "Lucy Tollefson",
    "2026-12-22": "Taylor Chew",
    "2026-12-29": "Rich Snyder"
  }
};
const emerald = micFacts.buildMicFacts(emeraldRecord, '2026-12-22');
assert.ok(emerald, 'buildMicFacts should return facts for the Emerald City record');
assert.equal(emerald.city, 'Seattle');
assert.equal(emerald.citySlug, 'seattle');
assert.deepEqual(emerald.days, ['Tuesday']);
assert.equal(emerald.nextDate, '2026-12-22');
assert.equal(emerald.host, 'Taylor Chew');
assert.equal(emerald.startLabel, '7:00 PM');
assert.equal(emerald.signupLabel, '6:00 PM');
assert.equal(emerald.price.isFree, true);
assert.equal(emerald.category, 'comedy');

console.log('test_seo_mic_facts.js passed');
