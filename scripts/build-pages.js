'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { buildMicFacts } = require('./seo/mic-facts');
const { DAY_NAMES, seattleToday } = require('./seo/app-bridge');
const { buildHomeCardBlock } = require('./seo/live-cards');
const render = require('./seo/render');

const REPO_ROOT = path.join(__dirname, '..');
const GENERATED_DIRS = ['open-mics', 'mics', 'submit-open-mic', 'report-a-change'];
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function compareText(a, b) {
  const left = String(a);
  const right = String(b);
  const primary = left.localeCompare(right, 'en', { sensitivity: 'base' });
  if (primary !== 0) return primary;
  return left < right ? -1 : left > right ? 1 : 0;
}

function buildModel(records, todayKey) {
  const list = Array.isArray(records) ? records : [];
  const mics = [];
  const seenMicSlugs = new Map();
  const cityNamesBySlug = new Map();

  list.forEach((record) => {
    const facts = buildMicFacts(record, todayKey);
    if (!facts || !facts.nextDate || !facts.city) return;

    if (seenMicSlugs.has(facts.slug)) {
      const other = seenMicSlugs.get(facts.slug);
      throw new Error(`Duplicate mic slug "${facts.slug}" for "${other}" and "${facts.id}"`);
    }
    seenMicSlugs.set(facts.slug, facts.id);

    const existingCity = cityNamesBySlug.get(facts.citySlug);
    if (existingCity !== undefined && existingCity !== facts.city) {
      throw new Error(`Duplicate city slug "${facts.citySlug}" for "${existingCity}" and "${facts.city}"`);
    }
    cityNamesBySlug.set(facts.citySlug, facts.city);

    mics.push(facts);
  });

  const dayCounts = new Map();
  mics.forEach((facts) => {
    facts.days.forEach((day) => {
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    });
  });
  const days = DAY_NAMES
    .filter((day) => (dayCounts.get(day) || 0) > 0)
    .map((day) => ({ day, count: dayCounts.get(day) }));

  const cityMap = new Map();
  mics.forEach((facts) => {
    let entry = cityMap.get(facts.citySlug);
    if (!entry) {
      entry = { city: facts.city, citySlug: facts.citySlug, region: facts.region, count: 0 };
      cityMap.set(facts.citySlug, entry);
    }
    entry.count += 1;
    if (!entry.region && facts.region) entry.region = facts.region;
  });
  const cities = Array.from(cityMap.values()).sort(
    (a, b) => b.count - a.count || compareText(a.city, b.city)
  );

  const todayMics = mics.filter((facts) => facts.nextDate === todayKey);

  return { todayKey, mics, days, cities, todayMics };
}

function countOccurrences(text, needle) {
  let count = 0;
  let index = text.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(needle, index + needle.length);
  }
  return count;
}

function injectBlock(html, name, content) {
  if (typeof html !== 'string') {
    throw new Error('injectBlock: html must be a string');
  }
  const startMarker = `<!-- seo:${name}:start -->`;
  const endMarker = `<!-- seo:${name}:end -->`;
  const startCount = countOccurrences(html, startMarker);
  const endCount = countOccurrences(html, endMarker);
  if (startCount !== 1) {
    throw new Error(`injectBlock: expected exactly one "${startMarker}" marker, found ${startCount}`);
  }
  if (endCount !== 1) {
    throw new Error(`injectBlock: expected exactly one "${endMarker}" marker, found ${endCount}`);
  }
  const startIndex = html.indexOf(startMarker);
  const endIndex = html.indexOf(endMarker);
  if (endIndex < startIndex) {
    throw new Error(`injectBlock: "${endMarker}" appears before "${startMarker}"`);
  }
  const text = content === null || content === undefined ? '' : String(content);
  return html.slice(0, startIndex + startMarker.length) + '\n' + text + '\n' + html.slice(endIndex);
}

function ensureTrailingNewline(text) {
  return text.endsWith('\n') ? text : `${text}\n`;
}

function collectPages(model) {
  const pages = [];
  pages.push(render.hubPage(model));
  model.days.forEach((entry) => pages.push(render.dayPage(model, entry.day)));
  model.cities.forEach((city) => pages.push(render.cityPage(model, city.citySlug)));
  model.cities.filter((city) => city.count >= 5).forEach((city) => {
    DAY_NAMES.forEach((day) => {
      const hasMic = model.mics.some(
        (facts) => facts.citySlug === city.citySlug && facts.days.includes(day)
      );
      if (hasMic) pages.push(render.cityDayPage(model, city.citySlug, day));
    });
  });
  model.mics.forEach((facts) => pages.push(render.micPage(model, facts)));
  pages.push(render.submitPage());
  pages.push(render.reportPage());
  return pages;
}

function build(options) {
  const opts = options || {};
  const rootDir = opts.rootDir || REPO_ROOT;
  const outDir = opts.outDir || rootDir;
  const todayKey = opts.todayKey || seattleToday();

  const records = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'open-mics.json'), 'utf8'));
  const rootHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const model = buildModel(records, todayKey);

  fs.mkdirSync(outDir, { recursive: true });
  GENERATED_DIRS.forEach((dir) => {
    const target = path.join(outDir, dir);
    if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
  });

  const pages = collectPages(model);
  pages.forEach((page) => {
    const segments = page.path.split('/').filter(Boolean);
    const filePath = path.join(outDir, ...segments, 'index.html');
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, ensureTrailingNewline(page.html), 'utf8');
  });

  const sitemapPaths = ['/', ...pages.map((page) => page.path)];
  fs.writeFileSync(
    path.join(outDir, 'sitemap.xml'),
    ensureTrailingNewline(render.sitemapXml(sitemapPaths)),
    'utf8'
  );

  let homeList = render.homeListHtml(model);
  try {
    const liveCards = buildHomeCardBlock(records, todayKey);
    if (liveCards.html) homeList = [homeList, liveCards.html].join('\n');
  } catch (error) {
    console.warn(`Warning: live open mic cards were not pre-rendered: ${error && error.message ? error.message : String(error)}`);
  }
  let homeHtml = injectBlock(rootHtml, 'list', homeList);
  homeHtml = injectBlock(homeHtml, 'browse', render.browseHtml(model.days, model.cities));
  homeHtml = injectBlock(homeHtml, 'jsonld', render.homeJsonLdHtml(model));
  fs.writeFileSync(path.join(outDir, 'index.html'), ensureTrailingNewline(homeHtml), 'utf8');

  return { pages: pages.map((page) => page.path), sitemapCount: sitemapPaths.length };
}

function isValidDateKey(value) {
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function parseArgs(argv) {
  const args = {};
  let index = 0;
  while (index < argv.length) {
    const arg = argv[index];
    if (arg === '--date' || arg === '--out') {
      const value = argv[index + 1];
      if (!value) throw new Error(`Missing value for ${arg}`);
      args[arg.slice(2)] = value;
      index += 2;
    } else if (arg.startsWith('--date=')) {
      args.date = arg.slice('--date='.length);
      index += 1;
    } else if (arg.startsWith('--out=')) {
      args.out = arg.slice('--out='.length);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (args.date !== undefined && !isValidDateKey(args.date)) {
    throw new Error(`Invalid --date "${args.date}": expected a valid YYYY-MM-DD`);
  }
  return args;
}

if (require.main === module) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const todayKey = args.date || seattleToday();
    const outDir = args.out ? path.resolve(args.out) : REPO_ROOT;
    const result = build({ rootDir: REPO_ROOT, outDir, todayKey });
    console.log(`Built ${result.pages.length} pages for ${todayKey} (sitemap ${result.sitemapCount} URLs)`);
  } catch (error) {
    console.error(error && error.message ? error.message : String(error));
    process.exit(1);
  }
}

module.exports = { buildModel, injectBlock, build };
