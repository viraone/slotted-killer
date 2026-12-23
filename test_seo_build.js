'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build, buildModel, injectBlock } = require('./scripts/build-pages.js');

const SITE = 'https://stagetimepnw.com';
const rootDir = __dirname;
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stagetime-pages-'));

function listFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  entries.forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full, base));
    else files.push(path.relative(base, full).split(path.sep).join('/'));
  });
  return files.sort();
}

function countMatches(text, needle) {
  let count = 0;
  let index = text.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(needle, index + needle.length);
  }
  return count;
}

assert.equal(
  injectBlock('<a><!-- seo:list:start -->old<!-- seo:list:end -->b', 'list', 'NEW'),
  '<a><!-- seo:list:start -->\nNEW\n<!-- seo:list:end -->b'
);
assert.throws(
  () => injectBlock('<p>no markers here</p>', 'list', 'x'),
  /marker/i
);
assert.throws(
  () => injectBlock('<!-- seo:list:start -->\n<!-- seo:list:end -->', 'browse', 'x'),
  /marker/i
);
assert.throws(
  () => injectBlock(
    '<!-- seo:list:start --><!-- seo:list:start --><!-- seo:list:end -->',
    'list',
    'x'
  ),
  /marker/i
);

assert.throws(
  () => buildModel([
    { id: 'Same Mic', name: 'Same Mic', location: '1 Main St, Seattle, WA 98101', tuesday: 'Yes' },
    { id: 'Same Mic', name: 'Same Mic Two', location: '2 Main St, Seattle, WA 98101', tuesday: 'Yes' }
  ], '2026-12-22'),
  /Duplicate mic slug/
);
assert.throws(
  () => buildModel([
    { id: 'mic-one', name: 'Mic One', location: '1 Main St, Seattle, WA 98101', tuesday: 'Yes' },
    { id: 'mic-two', name: 'Mic Two', location: '2 Main St, SEATTLE, WA 98101', tuesday: 'Yes' }
  ], '2026-12-22'),
  /Duplicate city slug/
);

try {
  const repoIndexPath = path.join(rootDir, 'index.html');
  const repoSitemapPath = path.join(rootDir, 'sitemap.xml');
  const rootIndexBefore = fs.readFileSync(repoIndexPath);
  const rootSitemapBefore = fs.readFileSync(repoSitemapPath);

  const result = build({ rootDir, outDir, todayKey: '2026-12-22' });
  assert.ok(Array.isArray(result.pages));
  assert.ok(result.pages.length > 0);
  assert.equal(result.sitemapCount, result.pages.length + 1);

  const homeHtml = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  const listStart = homeHtml.indexOf('<!-- seo:list:start -->');
  const listEnd = homeHtml.indexOf('<!-- seo:list:end -->');
  assert.ok(listStart !== -1 && listEnd > listStart, 'home list markers exist');
  const listBlock = homeHtml.slice(listStart, listEnd);
  const liveRecords = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'open-mics.json'), 'utf8'));
  const liveModel = buildModel(liveRecords, '2026-12-22');
  assert.ok(liveModel.mics.length > 0, 'the live list has mics with a next date');
  liveModel.todayMics.forEach((facts) => {
    assert.ok(listBlock.includes(`/mics/${facts.slug}/`), `home list links to ${facts.slug}`);
    assert.ok(listBlock.includes(facts.city), `home list names ${facts.city}`);
  });
  assert.ok(homeHtml.includes('<!-- seo:browse:start -->'));
  assert.ok(homeHtml.includes('<!-- seo:jsonld:start -->'));

  const bigCity = liveModel.cities.find((city) => city.count >= 5);
  assert.ok(bigCity, 'the live list has a city with five or more mics');
  const bigCityMic = liveModel.mics.find((facts) => facts.citySlug === bigCity.citySlug && facts.days.length > 0);
  const bigCityDay = bigCityMic.days[0].toLowerCase();
  const cityFile = path.join(outDir, 'open-mics', bigCity.citySlug, 'index.html');
  const dayFile = path.join(outDir, 'open-mics', bigCityDay, 'index.html');
  const cityDayFile = path.join(outDir, 'open-mics', bigCity.citySlug, bigCityDay, 'index.html');
  assert.ok(fs.existsSync(cityFile), 'city page exists');
  assert.ok(fs.existsSync(dayFile), 'day page exists');
  assert.ok(fs.existsSync(cityDayFile), 'city and day page exists');

  const timedMic = liveModel.mics.find((facts) => typeof facts.startMinutes === 'number');
  assert.ok(timedMic, 'the live list has a mic with a start time');
  const micHtml = fs.readFileSync(path.join(outDir, 'mics', timedMic.slug, 'index.html'), 'utf8');
  const jsonLdBlocks = [];
  const scriptPattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let match = scriptPattern.exec(micHtml);
  while (match) {
    jsonLdBlocks.push(JSON.parse(match[1]));
    match = scriptPattern.exec(micHtml);
  }
  const eventBlock = jsonLdBlocks.find((item) => /Event$/.test(item['@type']));
  assert.ok(eventBlock, 'mic page has an Event JSON-LD');
  assert.match(eventBlock.startDate, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00-0[78]:00$/);
  assert.ok(eventBlock.startDate.startsWith(timedMic.nextDate), 'the event starts on the mic\'s next date');

  const generatedHtmlFiles = listFiles(outDir).filter(
    (rel) => rel.endsWith('.html') && rel !== 'index.html'
  );
  assert.ok(generatedHtmlFiles.length > 0);
  generatedHtmlFiles.forEach((rel) => {
    const html = fs.readFileSync(path.join(outDir, rel), 'utf8');
    assert.equal(countMatches(html, '<h1'), 1, `${rel} has exactly one h1`);
    const dir = rel.slice(0, -'index.html'.length);
    const expectedCanonical = `${SITE}/${dir}`;
    assert.ok(
      html.includes(`<link rel="canonical" href="${expectedCanonical}">`),
      `${rel} canonical is ${expectedCanonical}`
    );
    const hrefs = Array.from(html.matchAll(/href="([^"]+)"/g)).map((m) => m[1]);
    hrefs
      .filter((href) => href.startsWith('/') && href.endsWith('/'))
      .forEach((href) => {
        const target = href === '/'
          ? path.join(outDir, 'index.html')
          : path.join(outDir, href.slice(1), 'index.html');
        assert.ok(fs.existsSync(target), `${rel} href ${href} points at an existing file`);
      });
  });

  const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8');
  const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  assert.equal(locs.length, result.pages.length + 1);
  assert.equal(locs[0], `${SITE}/`);
  assert.ok(!sitemap.includes('lastmod'));

  const beforeSecond = new Map();
  listFiles(outDir).forEach((rel) => {
    beforeSecond.set(rel, fs.readFileSync(path.join(outDir, rel)));
  });
  const second = build({ rootDir, outDir, todayKey: '2026-12-22' });
  assert.deepEqual(second.pages, result.pages);
  assert.deepEqual(listFiles(outDir), Array.from(beforeSecond.keys()).sort());
  beforeSecond.forEach((buffer, rel) => {
    const after = fs.readFileSync(path.join(outDir, rel));
    assert.ok(buffer.equals(after), `${rel} is byte-identical after a second build`);
  });

  assert.ok(rootIndexBefore.equals(fs.readFileSync(repoIndexPath)), 'repo index.html unchanged');
  assert.ok(rootSitemapBefore.equals(fs.readFileSync(repoSitemapPath)), 'repo sitemap.xml unchanged');
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}

console.log('test_seo_build.js passed');
