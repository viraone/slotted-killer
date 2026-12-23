'use strict';

const { escapeHtml } = require('./mic-facts');
const {
  SITE,
  websiteJsonLd,
  organizationJsonLd,
  breadcrumbJsonLd,
  itemListJsonLd
} = require('./jsonld');

const CSS_VERSION = '20261222a';
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function str(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function joinNonEmpty(parts, separator) {
  return parts.map(str).filter(Boolean).join(separator);
}

function parseDateParts(dateKey) {
  const text = str(dateKey);
  const match = DATE_KEY_PATTERN.exec(text);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, date };
}

function formatLongDate(dateKey) {
  const parsed = parseDateParts(dateKey);
  if (!parsed) return '';
  return `${WEEKDAY_NAMES[parsed.date.getUTCDay()]}, ${MONTH_NAMES[parsed.month - 1]} ${parsed.day}`;
}

function micPath(facts) {
  return `/mics/${facts.slug}/`;
}

function cityPath(citySlug) {
  return `/open-mics/${citySlug}/`;
}

function dayPath(day) {
  return `/open-mics/${str(day).toLowerCase()}/`;
}

function cityDayPath(citySlug, day) {
  return `/open-mics/${citySlug}/${str(day).toLowerCase()}/`;
}

function micDisplayName(facts) {
  const name = str(facts && facts.name);
  if (!name) return '';
  return /open mic/i.test(name) ? name : `${name} Open Mic`;
}

function compareText(a, b) {
  const left = str(a);
  const right = str(b);
  const primary = left.localeCompare(right, 'en', { sensitivity: 'base' });
  if (primary !== 0) return primary;
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareByStartThenName(a, b) {
  const aStart = typeof a.startMinutes === 'number' ? a.startMinutes : null;
  const bStart = typeof b.startMinutes === 'number' ? b.startMinutes : null;
  if (aStart === null && bStart !== null) return 1;
  if (aStart !== null && bStart === null) return -1;
  if (aStart !== null && bStart !== null && aStart !== bStart) return aStart - bStart;
  return compareText(a.name, b.name);
}

function compareByName(a, b) {
  return compareText(a.name, b.name);
}

function priceLabel(facts) {
  return facts && facts.price && typeof facts.price === 'object' ? str(facts.price.label) : '';
}

function micCardHtml(facts, options) {
  const opts = options && typeof options === 'object' ? options : {};
  const level = opts.headingLevel === 2 ? 2 : 3;
  const showSchedule = opts.showSchedule === undefined ? true : Boolean(opts.showSchedule);
  const displayName = micDisplayName(facts);
  const where = joinNonEmpty([facts.city, facts.street], ' · ');

  const whenParts = [];
  if (showSchedule) {
    if (str(facts.recurrenceText)) whenParts.push(str(facts.recurrenceText));
    const next = formatLongDate(facts.nextDate);
    if (next) whenParts.push(`Next: ${next}`);
  }
  if (str(facts.signupLabel)) whenParts.push(`Sign-up ${str(facts.signupLabel)}`);
  if (str(facts.startLabel)) whenParts.push(`Starts ${str(facts.startLabel)}`);
  if (str(facts.endLabel)) whenParts.push(`Ends ${str(facts.endLabel)}`);

  const tags = [str(facts.type), priceLabel(facts), str(facts.age)].filter(Boolean);
  const host = str(facts.host);
  const signupUrl = str(facts.signupUrl);

  const lines = ['<article class="seo-card">'];
  lines.push(`<h${level} class="seo-card__name"><a href="${escapeHtml(micPath(facts))}">${escapeHtml(displayName)}</a></h${level}>`);
  if (where) lines.push(`<p class="seo-card__where">${escapeHtml(where)}</p>`);
  if (whenParts.length) lines.push(`<p class="seo-card__when">${escapeHtml(whenParts.join(' · '))}</p>`);
  if (tags.length) {
    lines.push('<ul class="seo-card__tags">');
    tags.forEach((tag) => lines.push(`<li>${escapeHtml(tag)}</li>`));
    lines.push('</ul>');
  }
  if (host) lines.push(`<p class="seo-card__host">Host: ${escapeHtml(host)}</p>`);
  if (signupUrl) {
    lines.push(`<p class="seo-card__links"><a href="${escapeHtml(signupUrl)}" rel="noopener">Sign-up link</a></p>`);
  }
  lines.push('</article>');
  return lines.join('\n');
}

function jsonLdScript(object) {
  const json = JSON.stringify(object).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function crumbNavHtml(crumbs) {
  const items = Array.isArray(crumbs) ? crumbs : [];
  return items.map((crumb, index) => {
    const name = escapeHtml(str(crumb && crumb.name));
    if (index === items.length - 1) return name;
    return `<a href="${escapeHtml(str(crumb && crumb.path))}">${name}</a>`;
  }).join(' › ');
}

function pageShell(page) {
  const title = str(page.title);
  const description = str(page.description);
  const path = str(page.path);
  const h1 = str(page.h1);
  const introHtml = page.introHtml ? String(page.introHtml) : '';
  const bodyHtml = page.bodyHtml ? String(page.bodyHtml) : '';
  const browseHtmlValue = page.browseHtml ? String(page.browseHtml) : '';
  const jsonLd = Array.isArray(page.jsonLd) ? page.jsonLd.filter(Boolean) : (page.jsonLd ? [page.jsonLd] : []);
  const image = `${SITE}/og-image.png`;
  const lines = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<meta name="theme-color" content="#09090b">',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${SITE}${escapeHtml(path)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="StageTime PNW">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${SITE}${escapeHtml(path)}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${image}">`,
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" href="/icon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    `<link rel="stylesheet" href="/pages.css?v=${CSS_VERSION}">`
  ];
  jsonLd.forEach((item) => lines.push(jsonLdScript(item)));
  lines.push('<script src="/analytics.js" defer></script>');
  lines.push('</head>');
  lines.push('<body class="seo-page">');
  lines.push('<header class="seo-top"><a class="seo-brand" href="/">StageTime PNW</a><nav class="seo-nav" aria-label="Site"><a href="/">Today\'s open mics</a><a href="/open-mics/">All open mics</a><a href="/submit-open-mic/">Submit a mic</a></nav></header>');
  lines.push('<main class="seo-main">');
  lines.push(`<nav class="seo-crumbs" aria-label="Breadcrumb">${crumbNavHtml(page.crumbs)}</nav>`);
  lines.push(`<h1 class="seo-h1">${escapeHtml(h1)}</h1>`);
  if (introHtml) lines.push(introHtml);
  if (bodyHtml) lines.push(bodyHtml);
  lines.push('</main>');
  lines.push('<footer class="seo-foot">');
  if (browseHtmlValue) lines.push(browseHtmlValue);
  lines.push('<p><a href="/submit-open-mic/">Submit an open mic</a> · <a href="/report-a-change/">Report a change</a></p>');
  lines.push('</footer>');
  lines.push('</body>');
  lines.push('</html>');
  return lines.join('\n');
}

function browseHtml(days, cities) {
  const dayItems = (Array.isArray(days) ? days : []).filter((item) => item && str(item.day));
  const cityItems = (Array.isArray(cities) ? cities : []).filter((item) => item && str(item.city));
  const dayLinks = dayItems
    .map((item) => `<a href="${escapeHtml(dayPath(item.day))}">${escapeHtml(str(item.day))}</a>`)
    .join(' · ');
  const cityLinks = cityItems
    .map((item) => `<a href="${escapeHtml(cityPath(item.citySlug))}">${escapeHtml(`${item.city} (${item.count})`)}</a>`)
    .join(' · ');
  return [
    '<nav class="seo-browse" aria-label="Browse open mics">',
    '<p class="seo-browse__title">Browse open mics</p>',
    `<p class="seo-browse__row">By day: ${dayLinks}</p>`,
    `<p class="seo-browse__row">By city: ${cityLinks}</p>`,
    '</nav>'
  ].join('\n');
}

function breadcrumbLd(crumbs) {
  return breadcrumbJsonLd((Array.isArray(crumbs) ? crumbs : []).map((crumb) => ({
    name: crumb.name,
    url: `${SITE}${crumb.path}`
  })));
}

function itemListLd(name, mics) {
  return itemListJsonLd(name, (Array.isArray(mics) ? mics : []).map((facts) => ({
    name: micDisplayName(facts),
    url: `${SITE}${micPath(facts)}`
  })));
}

function todayMicsOf(model) {
  const source = model && Array.isArray(model.todayMics)
    ? model.todayMics
    : ((model && model.mics) || []).filter((facts) => facts.nextDate === model.todayKey);
  return source.slice().sort(compareByStartThenName);
}

function homeListHtml(model) {
  const mics = todayMicsOf(model);
  if (mics.length === 0) {
    return '<p class="seo-intro">No open mics are listed for today. <a href="/open-mics/">See every day</a>.</p>';
  }
  const cards = mics.map((facts) => micCardHtml(facts, { headingLevel: 2, showSchedule: false })).join('\n');
  return ['<div class="seo-list">', cards, '</div>'].join('\n');
}

function homeJsonLdHtml(model) {
  const mics = todayMicsOf(model);
  const items = mics.map((facts) => ({
    name: micDisplayName(facts),
    url: `${SITE}${micPath(facts)}`
  }));
  return [
    jsonLdScript(websiteJsonLd()),
    jsonLdScript(organizationJsonLd()),
    jsonLdScript(itemListJsonLd('Open mics today', items))
  ].join('\n');
}

function sitemapXml(paths) {
  const seen = new Set();
  const ordered = ['/'];
  seen.add('/');
  (Array.isArray(paths) ? paths : []).forEach((item) => {
    const value = str(item);
    if (!value || seen.has(value)) return;
    seen.add(value);
    ordered.push(value);
  });
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  ordered.forEach((item) => {
    lines.push(`<url><loc>${escapeHtml(SITE + item)}</loc></url>`);
  });
  lines.push('</urlset>');
  return lines.join('\n');
}

module.exports = {
  SITE,
  CSS_VERSION,
  DAY_NAMES,
  str,
  formatLongDate,
  micPath,
  cityPath,
  dayPath,
  cityDayPath,
  micDisplayName,
  compareText,
  compareByStartThenName,
  compareByName,
  priceLabel,
  micCardHtml,
  jsonLdScript,
  pageShell,
  browseHtml,
  breadcrumbLd,
  itemListLd,
  homeListHtml,
  homeJsonLdHtml,
  sitemapXml
};

Object.assign(module.exports, require('./render-pages.js'));
