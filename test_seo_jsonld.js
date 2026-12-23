'use strict';

const assert = require('node:assert/strict');
const jsonld = require('./scripts/seo/jsonld.js');
const micFacts = require('./scripts/seo/mic-facts.js');

const SITE = 'https://stagetimepnw.com';
const PAGE_URL = `${SITE}/mics/emerald-city-comedy-club/`;

function baseFacts(overrides = {}) {
  return {
    id: 'emerald-city-comedy-club',
    slug: 'emerald-city-comedy-club',
    name: 'Emerald City Comedy Club',
    venue: 'Emerald City Comedy Club',
    street: '210 Broadway E',
    city: 'Seattle',
    region: 'WA',
    postalCode: '98102',
    citySlug: 'seattle',
    days: ['Tuesday'],
    recurrenceText: 'Every Tuesday',
    nextDate: '2026-12-22',
    signupLabel: '6:00 PM',
    startLabel: '7:00 PM',
    endLabel: '',
    startMinutes: 1140,
    endMinutes: null,
    type: 'Comedy',
    category: 'comedy',
    price: { label: 'Free', isFree: true, amount: 0 },
    age: '21+',
    host: 'Taylor Chew',
    notes: 'Doors open at 6:00 PM.',
    signupDetails: 'Sign up online.',
    signupUrl: 'https://example.com/signup',
    contactUrl: '',
    phone: '',
    websiteUrl: 'https://example.com/',
    latitude: 47.62026,
    longitude: -122.320449,
    checkedAt: '2026-12-22',
    ...overrides
  };
}

function assertCleanJson(value, label) {
  const serialized = JSON.stringify(value);
  assert.equal(typeof serialized, 'string', `${label} should serialize`);
  assert.ok(!serialized.includes('""'), `${label} must not contain an empty string value`);
  assert.ok(!serialized.includes('null'), `${label} must not contain null`);
  assert.ok(!serialized.includes('undefined'), `${label} must not contain undefined`);
}

const website = jsonld.websiteJsonLd();
assert.deepEqual(website, {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'StageTime PNW',
  url: `${SITE}/`
});

const organization = jsonld.organizationJsonLd();
assert.deepEqual(organization, {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'StageTime PNW',
  url: `${SITE}/`,
  logo: `${SITE}/icon-512.png`
});

const breadcrumb = jsonld.breadcrumbJsonLd([
  { name: 'Home', url: `${SITE}/` },
  { name: 'Seattle', url: `${SITE}/cities/seattle/` },
  { name: 'Emerald City Comedy Club', url: PAGE_URL }
]);
assert.equal(breadcrumb['@context'], 'https://schema.org');
assert.equal(breadcrumb['@type'], 'BreadcrumbList');
assert.deepEqual(breadcrumb.itemListElement, [
  { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
  { '@type': 'ListItem', position: 2, name: 'Seattle', item: `${SITE}/cities/seattle/` },
  { '@type': 'ListItem', position: 3, name: 'Emerald City Comedy Club', item: PAGE_URL }
]);

const itemList = jsonld.itemListJsonLd('Comedy open mics in Seattle', [
  { name: 'Mic One', url: `${SITE}/mics/mic-one/` },
  { name: 'Mic Two', url: `${SITE}/mics/mic-two/` }
]);
assert.equal(itemList['@context'], 'https://schema.org');
assert.equal(itemList['@type'], 'ItemList');
assert.equal(itemList.name, 'Comedy open mics in Seattle');
assert.deepEqual(itemList.itemListElement, [
  { '@type': 'ListItem', position: 1, url: `${SITE}/mics/mic-one/`, name: 'Mic One' },
  { '@type': 'ListItem', position: 2, url: `${SITE}/mics/mic-two/`, name: 'Mic Two' }
]);

const freeEvent = jsonld.eventJsonLd(baseFacts(), PAGE_URL);
assert.ok(freeEvent);
assert.equal(freeEvent['@context'], 'https://schema.org');
assert.equal(freeEvent['@type'], 'ComedyEvent');
assert.equal(freeEvent.name, 'Emerald City Comedy Club Open Mic');
assert.equal(freeEvent.startDate, '2026-12-22T19:00:00-08:00');
assert.equal(freeEvent.endDate, undefined);
assert.equal(freeEvent.eventStatus, 'https://schema.org/EventScheduled');
assert.equal(freeEvent.eventAttendanceMode, 'https://schema.org/OfflineEventAttendanceMode');
assert.deepEqual(freeEvent.location, {
  '@type': 'Place',
  name: 'Emerald City Comedy Club',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '210 Broadway E',
    addressLocality: 'Seattle',
    addressRegion: 'WA',
    postalCode: '98102',
    addressCountry: 'US'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 47.62026,
    longitude: -122.320449
  }
});
assert.equal(
  freeEvent.description,
  'Every Tuesday. Sign-up 6:00 PM. Starts 7:00 PM. Comedy. Free. 21+. Doors open at 6:00 PM.'
);
assert.deepEqual(freeEvent.organizer, { '@type': 'Person', name: 'Taylor Chew' });
assert.equal(freeEvent.isAccessibleForFree, true);
assert.deepEqual(freeEvent.offers, {
  '@type': 'Offer',
  price: '0',
  priceCurrency: 'USD',
  availability: 'https://schema.org/InStock',
  url: PAGE_URL
});
assert.equal(freeEvent.image, `${SITE}/og-image.png`);
assert.equal(freeEvent.url, PAGE_URL);

const summerEvent = jsonld.eventJsonLd(baseFacts({ nextDate: '2026-07-01' }), PAGE_URL);
assert.equal(summerEvent.startDate, '2026-07-01T19:00:00-07:00');

const fiveEvent = jsonld.eventJsonLd(
  baseFacts({ price: micFacts.priceInfo('$5') }),
  PAGE_URL
);
assert.equal(fiveEvent.offers.price, '5');
assert.equal(fiveEvent.offers.priceCurrency, 'USD');
assert.equal(fiveEvent.offers.url, PAGE_URL);
assert.ok(!('isAccessibleForFree' in fiveEvent));

const donationEvent = jsonld.eventJsonLd(
  baseFacts({ price: micFacts.priceInfo('$10 suggested donation') }),
  PAGE_URL
);
assert.ok(!('offers' in donationEvent));
assert.ok(!('isAccessibleForFree' in donationEvent));

const zeroAmountEvent = jsonld.eventJsonLd(
  baseFacts({ price: { label: '$0', isFree: false, amount: 0 } }),
  PAGE_URL
);
assert.ok(!('offers' in zeroAmountEvent));
assert.ok(!('isAccessibleForFree' in zeroAmountEvent));

const untimedEvent = jsonld.eventJsonLd(
  baseFacts({ startMinutes: null, startLabel: '' }),
  PAGE_URL
);
assert.equal(untimedEvent.startDate, '2026-12-22');
assert.ok(!('endDate' in untimedEvent));

const noHostEvent = jsonld.eventJsonLd(baseFacts({ host: '' }), PAGE_URL);
assert.ok(!('organizer' in noHostEvent));

const normalEndEvent = jsonld.eventJsonLd(
  baseFacts({ endMinutes: 1260, endLabel: '9:00 PM' }),
  PAGE_URL
);
assert.equal(normalEndEvent.endDate, '2026-12-22T21:00:00-08:00');

const lateEndEvent = jsonld.eventJsonLd(
  baseFacts({
    startMinutes: 1380,
    startLabel: '11:00 PM',
    endMinutes: 60,
    endLabel: '1:00 AM'
  }),
  PAGE_URL
);
assert.equal(lateEndEvent.startDate, '2026-12-22T23:00:00-08:00');
assert.equal(lateEndEvent.endDate, '2026-12-23T01:00:00-08:00');

const varietyEvent = jsonld.eventJsonLd(
  baseFacts({ category: 'variety', type: 'Variety Open Mic' }),
  PAGE_URL
);
assert.equal(varietyEvent['@type'], 'Event');

const alreadyNamedEvent = jsonld.eventJsonLd(
  baseFacts({ name: 'Comedy OPEN MIC Night' }),
  PAGE_URL
);
assert.equal(alreadyNamedEvent.name, 'Comedy OPEN MIC Night');

const emptyPartsEvent = jsonld.eventJsonLd(
  baseFacts({
    recurrenceText: '',
    signupLabel: '',
    startLabel: '',
    startMinutes: null,
    type: '',
    category: null,
    age: '',
    notes: '',
    price: { label: '', isFree: false, amount: null }
  }),
  PAGE_URL
);
assert.ok(!('description' in emptyPartsEvent));

const sparseLocationEvent = jsonld.eventJsonLd(
  baseFacts({
    venue: '',
    street: '',
    city: '',
    region: '',
    postalCode: '',
    latitude: null,
    longitude: null
  }),
  PAGE_URL
);
assert.deepEqual(sparseLocationEvent.location, {
  '@type': 'Place',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'US'
  }
});

const oneCoordinateEvent = jsonld.eventJsonLd(
  baseFacts({ latitude: 47.62026, longitude: null }),
  PAGE_URL
);
assert.ok(!('geo' in oneCoordinateEvent.location));

assert.equal(jsonld.eventJsonLd(baseFacts({ nextDate: null }), PAGE_URL), null);
assert.equal(jsonld.eventJsonLd(baseFacts({ nextDate: '' }), PAGE_URL), null);
assert.equal(jsonld.eventJsonLd(null, PAGE_URL), null);

const minimalEvent = jsonld.eventJsonLd(
  baseFacts({
    name: 'Minimal Mic',
    venue: '',
    street: '',
    city: '',
    region: '',
    postalCode: '',
    recurrenceText: '',
    signupLabel: '',
    startLabel: '',
    startMinutes: null,
    type: '',
    category: null,
    price: { label: '', isFree: false, amount: null },
    age: '',
    host: '',
    notes: '',
    latitude: null,
    longitude: null
  }),
  ''
);
assert.ok(minimalEvent);
assert.ok(!('url' in minimalEvent));

const results = [
  ['websiteJsonLd', website],
  ['organizationJsonLd', organization],
  ['breadcrumbJsonLd', breadcrumb],
  ['itemListJsonLd', itemList],
  ['freeEvent', freeEvent],
  ['summerEvent', summerEvent],
  ['fiveEvent', fiveEvent],
  ['donationEvent', donationEvent],
  ['zeroAmountEvent', zeroAmountEvent],
  ['untimedEvent', untimedEvent],
  ['noHostEvent', noHostEvent],
  ['normalEndEvent', normalEndEvent],
  ['lateEndEvent', lateEndEvent],
  ['varietyEvent', varietyEvent],
  ['alreadyNamedEvent', alreadyNamedEvent],
  ['emptyPartsEvent', emptyPartsEvent],
  ['sparseLocationEvent', sparseLocationEvent],
  ['oneCoordinateEvent', oneCoordinateEvent],
  ['minimalEvent', minimalEvent]
];
results.forEach(([label, value]) => assertCleanJson(value, label));

console.log('test_seo_jsonld.js passed');
