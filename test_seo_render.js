'use strict';

const assert = require('node:assert/strict');
const render = require('./scripts/seo/render.js');

const SITE = 'https://stagetimepnw.com';

function countMatches(text, needle) {
  let count = 0;
  let index = text.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(needle, index + needle.length);
  }
  return count;
}

function baseFacts(overrides = {}) {
  return {
    id: 'test-mic',
    slug: 'test-mic',
    name: 'Test Mic',
    venue: 'Test Mic',
    street: '123 Main St',
    city: 'Seattle',
    region: 'WA',
    postalCode: '98101',
    citySlug: 'seattle',
    days: ['Tuesday'],
    recurrenceText: 'Every Tuesday',
    nextDate: '2026-12-22',
    signupLabel: '6:00 PM',
    startLabel: '7:00 PM',
    endLabel: '9:00 PM',
    startMinutes: 1140,
    endMinutes: 1260,
    type: 'Comedy',
    category: 'comedy',
    price: { label: 'Free', isFree: true, amount: 0 },
    age: '21+',
    host: 'Host Person',
    notes: '',
    signupDetails: '',
    signupUrl: '',
    contactUrl: '',
    phone: '',
    websiteUrl: '',
    latitude: null,
    longitude: null,
    checkedAt: '',
    ...overrides
  };
}

assert.equal(render.formatLongDate('2026-12-29'), 'Tuesday, December 29');
assert.equal(render.formatLongDate('bad'), '');
assert.equal(render.micDisplayName(baseFacts()), 'Test Mic Open Mic');
assert.equal(render.micDisplayName(baseFacts({ name: 'Comedy Open Mic' })), 'Comedy Open Mic');
assert.equal(render.micPath({ slug: 'view' }), '/mics/view/');
assert.equal(render.cityPath('seattle'), '/open-mics/seattle/');
assert.equal(render.dayPath('Tuesday'), '/open-mics/tuesday/');
assert.equal(render.cityDayPath('seattle', 'Tuesday'), '/open-mics/seattle/tuesday/');

const escapedCard = render.micCardHtml(baseFacts({ name: "Tom & Jerry's <Mic>" }));
assert.ok(escapedCard.includes('Tom &amp; Jerry&#39;s &lt;Mic&gt; Open Mic'));
assert.ok(!escapedCard.includes('<Mic>'));

const noHostCard = render.micCardHtml(baseFacts({ host: '' }));
assert.ok(!noHostCard.includes('seo-card__host'));

const emptyTagsCard = render.micCardHtml(baseFacts({
  type: '',
  price: { label: '', isFree: false, amount: null },
  age: ''
}));
assert.ok(!emptyTagsCard.includes('<ul'));
assert.ok(!emptyTagsCard.includes('seo-card__tags'));

const scheduleHidden = render.micCardHtml(baseFacts(), { headingLevel: 2, showSchedule: false });
assert.ok(scheduleHidden.includes('<h2 class="seo-card__name">'));
assert.ok(!scheduleHidden.includes('Next: '));
assert.ok(!scheduleHidden.includes('<h3'));
assert.ok(scheduleHidden.includes('Sign-up 6:00 PM'));
assert.ok(scheduleHidden.includes('Starts 7:00 PM'));
assert.ok(scheduleHidden.includes('Ends 9:00 PM'));

const signupCard = render.micCardHtml(baseFacts({ signupUrl: 'https://example.com/s?a=1&b=2' }));
assert.ok(signupCard.includes('rel="noopener"'));
assert.ok(signupCard.includes('href="https://example.com/s?a=1&amp;b=2"'));
assert.ok(!render.micCardHtml(baseFacts({ signupUrl: '' })).includes('seo-card__links'));

const shell = render.pageShell({
  title: 'Test <Title> & More',
  description: 'A description',
  path: '/open-mics/',
  h1: 'Page heading',
  introHtml: '<p class="seo-intro">Intro</p>',
  bodyHtml: '<p>Body</p>',
  crumbs: [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path: '/open-mics/' }
  ],
  jsonLd: [{ '@type': 'Thing' }],
  browseHtml: render.browseHtml([{ day: 'Tuesday', count: 2 }], [{ city: 'Seattle', citySlug: 'seattle', count: 2 }])
});
assert.equal(countMatches(shell, '<h1'), 1);
assert.ok(shell.includes('<link rel="canonical" href="https://stagetimepnw.com/open-mics/">'));
assert.ok(shell.includes('<meta property="og:image" content="https://stagetimepnw.com/og-image.png">'));
assert.ok(shell.includes('<meta property="og:image:width" content="1200">'));
assert.ok(shell.includes('<meta property="og:image:height" content="630">'));
assert.ok(shell.includes('<link rel="stylesheet" href="/pages.css?v=20261222a">'));
assert.ok(shell.includes('<title>Test &lt;Title&gt; &amp; More</title>'));
assert.ok(shell.includes('<a href="/open-mics/">All open mics</a>'));
assert.ok(!shell.includes('<a href="/open-mics/">Open mics</a>'));
assert.ok(shell.includes('<a href="/">Home</a> › Open mics'));
assert.ok(shell.includes('Seattle (2)'));
assert.ok(shell.includes('<nav class="seo-browse" aria-label="Browse open mics">'));

const script = render.jsonLdScript({ name: 'x</script><script>alert(1)</script>' });
assert.equal(countMatches(script, '</script>'), 1);
assert.ok(!script.includes('x</script>'));
assert.ok(script.includes('\\u003c/script'));
const scriptBody = script.slice('<script type="application/ld+json">'.length, script.length - '</script>'.length);
assert.equal(JSON.parse(scriptBody).name, 'x</script><script>alert(1)</script>');

const sitemap = render.sitemapXml(['/open-mics/', '/mics/test-mic/']);
const firstLoc = sitemap.indexOf('<loc>');
assert.equal(sitemap.slice(firstLoc, sitemap.indexOf('</loc>', firstLoc) + 6), '<loc>https://stagetimepnw.com/</loc>');
assert.equal(countMatches(sitemap, '<loc>'), 3);
assert.ok(!sitemap.includes('lastmod'));

const xmlNoDup = render.sitemapXml(['/', '/open-mics/']);
assert.equal(countMatches(xmlNoDup, '<loc>'), 2);

const emptyList = render.homeListHtml({ todayKey: '2026-12-22', todayMics: [] });
assert.ok(emptyList.includes('No open mics are listed for today.'));
assert.ok(emptyList.includes('<a href="/open-mics/">See every day</a>'));

const submit = render.submitPage();
assert.equal(submit.path, '/submit-open-mic/');
assert.equal(countMatches(submit.html, '<h1'), 1);
assert.ok(submit.html.includes('<a class="seo-button" href="/?addmic=1">Open the form</a>'));
assert.ok(submit.html.includes('Put your open mic on the map.'));
assert.ok(submit.html.includes('we&#39;ll add it to the StageTime PNW list'));

const report = render.reportPage();
assert.equal(report.path, '/report-a-change/');
assert.equal(countMatches(report.html, '<h1'), 1);
assert.ok(report.html.includes('<a class="seo-button" href="/?report=1">Open the form</a>'));
assert.ok(report.html.includes('Something changed at an open mic?'));

const mic = render.micPage({}, baseFacts({ signupUrl: 'https://example.com/signup' }));
assert.equal(mic.path, '/mics/test-mic/');
assert.equal(countMatches(mic.html, '<h1'), 1);
assert.ok(mic.html.includes('<dl class="seo-facts">'));
assert.ok(mic.html.includes('<dt>Listing last checked</dt>') === false);
assert.ok(mic.html.includes('https://www.google.com/maps/search/?api=1&amp;query=123%20Main%20St%2C%20Seattle%2C%20WA%2C%2098101'));
assert.ok(mic.html.includes('>Map</a>'));
assert.ok(mic.html.includes('rel="noopener">Sign-up link</a>'));

console.log('test_seo_render.js passed');
