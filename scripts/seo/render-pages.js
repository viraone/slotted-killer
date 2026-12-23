'use strict';

const { escapeHtml } = require('./mic-facts');
const { eventJsonLd } = require('./jsonld');
const core = require('./render.js');

const MAP_BASE = 'https://www.google.com/maps/search/?api=1&query=';
const SUBMIT_HERO = "Host, book, or run a mic anywhere in the Pacific Northwest? Tell us about it below and we'll add it to the StageTime PNW list. Every submission is reviewed by a human before it goes live.";
const REPORT_HERO = "Tell us what's different and we'll check it. A human reads every report before the listing changes.";

function micsOnDay(mics, day) {
  return (Array.isArray(mics) ? mics : []).filter(
    (facts) => Array.isArray(facts.days) && facts.days.includes(day)
  );
}

function micsInCity(mics, citySlug) {
  return (Array.isArray(mics) ? mics : []).filter((facts) => facts.citySlug === citySlug);
}

function cityDayExists(model, citySlug, day) {
  const city = (model.cities || []).find((item) => item.citySlug === citySlug);
  if (!city || city.count < 5) return false;
  return micsOnDay(micsInCity(model.mics, citySlug), day).length > 0;
}

function topCityNames(mics) {
  const counts = new Map();
  mics.forEach((facts) => {
    const key = facts.citySlug || facts.city;
    const entry = counts.get(key);
    if (entry) entry.count += 1;
    else counts.set(key, { name: facts.city, count: 1 });
  });
  const names = Array.from(counts.values())
    .sort((a, b) => b.count - a.count || core.compareText(a.name, b.name))
    .slice(0, 3)
    .map((entry) => entry.name);
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function groupByCity(mics) {
  const groups = new Map();
  mics.forEach((facts) => {
    const key = facts.citySlug || facts.city;
    let group = groups.get(key);
    if (!group) {
      group = { city: facts.city, citySlug: facts.citySlug, mics: [] };
      groups.set(key, group);
    }
    group.mics.push(facts);
  });
  return Array.from(groups.values()).sort(
    (a, b) => b.mics.length - a.mics.length || core.compareText(a.city, b.city)
  );
}

function cardsHtml(mics, options) {
  return mics.map((facts) => core.micCardHtml(facts, options)).join('\n');
}

function hubPage(model) {
  const path = '/open-mics/';
  const mics = model.mics.slice().sort(core.compareByName);
  const dayLinks = model.days
    .map((item) => `<a href="${escapeHtml(core.dayPath(item.day))}">${escapeHtml(item.day)}</a>`)
    .join(' · ');
  const cityLinks = model.cities
    .map((item) => `<a href="${escapeHtml(core.cityPath(item.citySlug))}">${escapeHtml(`${item.city} (${item.count})`)}</a>`)
    .join(' · ');
  const bodyHtml = [
    '<h2 class="seo-h2">By day</h2>',
    `<p class="seo-browse__row">${dayLinks}</p>`,
    '<h2 class="seo-h2">By city</h2>',
    `<p class="seo-browse__row">${cityLinks}</p>`,
    '<h2 class="seo-h2">All open mics</h2>',
    '<div class="seo-list">',
    cardsHtml(mics, { headingLevel: 3, showSchedule: true }),
    '</div>'
  ].join('\n');
  const h1 = 'Open mics in Seattle and the Pacific Northwest';
  const description = `Every open mic on StageTime PNW: ${mics.length} comedy, music and variety nights across ${model.cities.length} cities, listed by day and by city with start times and sign-up details.`;
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path }
  ];
  return {
    path,
    html: core.pageShell({
      title: 'Open Mics in Seattle & the Pacific Northwest, by City and Day | StageTime PNW',
      description,
      path,
      h1,
      introHtml: '',
      bodyHtml,
      crumbs,
      jsonLd: [core.breadcrumbLd(crumbs), core.itemListLd(h1, mics)],
      browseHtml: core.browseHtml(model.days, model.cities)
    })
  };
}

function dayPage(model, day) {
  const path = core.dayPath(day);
  const mics = micsOnDay(model.mics, day);
  const topCities = topCityNames(mics);
  const sections = groupByCity(mics).map((group) => {
    const target = cityDayExists(model, group.citySlug, day)
      ? core.cityDayPath(group.citySlug, day)
      : core.cityPath(group.citySlug);
    const ordered = group.mics.slice().sort(core.compareByStartThenName);
    return [
      `<h2 class="seo-h2"><a href="${escapeHtml(target)}">${escapeHtml(group.city)}</a></h2>`,
      '<div class="seo-list">',
      cardsHtml(ordered, { headingLevel: 3, showSchedule: true }),
      '</div>'
    ].join('\n');
  }).join('\n');
  const place = topCities ? `${topCities} and the Pacific Northwest` : 'the Pacific Northwest';
  const description = `${day} open mics in ${place}: ${mics.length} mics with start times, sign-up details and addresses.`;
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path: '/open-mics/' },
    { name: day, path }
  ];
  return {
    path,
    html: core.pageShell({
      title: `${day} Open Mics in Seattle & the PNW | StageTime PNW`,
      description,
      path,
      h1: `${day} open mics in Seattle and the Pacific Northwest`,
      introHtml: '',
      bodyHtml: sections,
      crumbs,
      jsonLd: [core.breadcrumbLd(crumbs), core.itemListLd(`${day} open mics`, mics)],
      browseHtml: core.browseHtml(model.days, model.cities)
    })
  };
}

function cityPage(model, citySlug) {
  const city = (model.cities || []).find((item) => item.citySlug === citySlug);
  if (!city) throw new Error(`Unknown city slug: ${citySlug}`);
  const path = core.cityPath(citySlug);
  const cityMics = micsInCity(model.mics, citySlug);
  const sections = core.DAY_NAMES.map((day) => {
    const dayMics = micsOnDay(cityMics, day);
    if (dayMics.length === 0) return '';
    const target = cityDayExists(model, citySlug, day)
      ? core.cityDayPath(citySlug, day)
      : core.dayPath(day);
    const ordered = dayMics.slice().sort(core.compareByStartThenName);
    return [
      `<h2 class="seo-h2"><a href="${escapeHtml(target)}">${escapeHtml(day)}</a></h2>`,
      '<div class="seo-list">',
      cardsHtml(ordered, { headingLevel: 3, showSchedule: true }),
      '</div>'
    ].join('\n');
  }).filter(Boolean).join('\n');
  const place = city.region ? `${city.city}, ${city.region}` : city.city;
  const nights = cityMics.length === 1 ? 'night' : 'nights';
  const description = `Open mics in ${place}: ${cityMics.length} comedy, music and variety ${nights} listed by day, with start times, sign-up details and addresses.`;
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path: '/open-mics/' },
    { name: city.city, path }
  ];
  return {
    path,
    html: core.pageShell({
      title: `Open Mics in ${city.city}: Comedy & Music, by Day | StageTime PNW`,
      description,
      path,
      h1: `Open mics in ${place}`,
      introHtml: '',
      bodyHtml: sections,
      crumbs,
      jsonLd: [core.breadcrumbLd(crumbs), core.itemListLd(`Open mics in ${city.city}`, cityMics)],
      browseHtml: core.browseHtml(model.days, model.cities)
    })
  };
}

function cityDayPage(model, citySlug, day) {
  const city = (model.cities || []).find((item) => item.citySlug === citySlug);
  if (!city) throw new Error(`Unknown city slug: ${citySlug}`);
  if (city.count < 5) throw new Error(`City "${city.city}" needs at least 5 mics for a city-day page`);
  const dayMics = micsOnDay(micsInCity(model.mics, citySlug), day);
  if (dayMics.length === 0) throw new Error(`No mics in "${city.city}" on ${day}`);
  const path = core.cityDayPath(citySlug, day);
  const ordered = dayMics.slice().sort(core.compareByStartThenName);
  const bodyHtml = [
    '<div class="seo-list">',
    cardsHtml(ordered, { headingLevel: 2, showSchedule: true }),
    '</div>',
    `<p class="seo-intro"><a href="${escapeHtml(core.cityPath(citySlug))}">More open mics in ${escapeHtml(city.city)}</a> · <a href="${escapeHtml(core.dayPath(day))}">All ${escapeHtml(day)} open mics</a></p>`
  ].join('\n');
  const place = city.region ? `${city.city}, ${city.region}` : city.city;
  const noun = ordered.length === 1 ? 'mic' : 'mics';
  const description = `${day} open mics in ${place}: ${ordered.length} ${noun} with start times, sign-up details and addresses.`;
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path: '/open-mics/' },
    { name: city.city, path: core.cityPath(citySlug) },
    { name: day, path }
  ];
  return {
    path,
    html: core.pageShell({
      title: `${day} Open Mics in ${city.city} | StageTime PNW`,
      description,
      path,
      h1: `${day} open mics in ${city.city}`,
      introHtml: '',
      bodyHtml,
      crumbs,
      jsonLd: [core.breadcrumbLd(crumbs), core.itemListLd(`${day} open mics in ${city.city}`, ordered)],
      browseHtml: core.browseHtml(model.days, model.cities)
    })
  };
}

function withPeriod(text) {
  const value = core.str(text);
  if (!value) return '';
  return /[.!?]$/.test(value) ? value : `${value}.`;
}

function buildMicDescription(facts) {
  const display = core.micDisplayName(facts);
  const street = core.str(facts.street);
  const city = core.str(facts.city);
  const sentences = [];
  if (display) {
    let place = '';
    if (street && city) place = `at ${street}, ${city}`;
    else if (street) place = `at ${street}`;
    else if (city) place = `in ${city}`;
    sentences.push(place ? `${display} ${place}.` : `${display}.`);
  }
  const recurrence = core.str(facts.recurrenceText).replace(/[.,\s]+$/, '');
  const start = core.str(facts.startLabel);
  if (recurrence && start) sentences.push(`${recurrence}, starts ${start}.`);
  else if (recurrence) sentences.push(`${recurrence}.`);
  else if (start) sentences.push(`Starts ${start}.`);
  const type = withPeriod(facts.type);
  if (type) sentences.push(type);
  const price = withPeriod(core.priceLabel(facts));
  if (price) sentences.push(price);
  const age = withPeriod(facts.age);
  if (age) sentences.push(age);
  return sentences.join(' ');
}

function micFactsHtml(facts) {
  const rows = [];
  const add = (label, valueHtml) => {
    if (!valueHtml) return;
    rows.push(`<dt>${escapeHtml(label)}</dt><dd>${valueHtml}</dd>`);
  };
  add('When', escapeHtml(facts.recurrenceText));
  add('Next date', escapeHtml(core.formatLongDate(facts.nextDate)));
  add('Sign-up', escapeHtml(facts.signupLabel));
  add('Starts', escapeHtml(facts.startLabel));
  add('Ends', escapeHtml(facts.endLabel));

  const venue = core.str(facts.venue);
  const whereParts = [];
  if (venue && venue !== core.str(facts.name)) whereParts.push(venue);
  const addressParts = [];
  [facts.street, facts.city, facts.region, facts.postalCode].forEach((part) => {
    if (core.str(part)) {
      whereParts.push(core.str(part));
      addressParts.push(core.str(part));
    }
  });
  if (whereParts.length) {
    const mapQuery = (addressParts.length ? addressParts : whereParts).join(', ');
    const mapUrl = escapeHtml(MAP_BASE + encodeURIComponent(mapQuery));
    add('Where', `${escapeHtml(whereParts.join(', '))} · <a href="${mapUrl}" rel="noopener">Map</a>`);
  }

  add('Type', escapeHtml(facts.type));
  add('Price', escapeHtml(core.priceLabel(facts)));
  add('Age', escapeHtml(facts.age));
  add('Host', escapeHtml(facts.host));
  add('How to sign up', escapeHtml(facts.signupDetails));
  add('Details', escapeHtml(facts.notes));
  add('Phone', escapeHtml(facts.phone));
  const checkedLong = core.formatLongDate(facts.checkedAt);
  if (checkedLong) add('Listing last checked', escapeHtml(`${checkedLong}, ${core.str(facts.checkedAt).slice(0, 4)}`));

  if (!rows.length) return '';
  return `<dl class="seo-facts">${rows.join('')}</dl>`;
}

function micPage(model, facts) {
  const path = core.micPath(facts);
  const display = core.micDisplayName(facts);
  const city = core.str(facts.city);
  const days = Array.isArray(facts.days) ? facts.days.filter(Boolean) : [];

  let title = display;
  if (city) title += `, ${city}`;
  if (days.length) title += `: ${days.join(' & ')}`;
  if (core.str(facts.startLabel)) title += ` ${core.str(facts.startLabel)}`;
  title += ' | StageTime PNW';
  const h1 = city ? `${display} in ${city}` : display;

  const links = [];
  if (core.str(facts.signupUrl)) {
    links.push(`<a href="${escapeHtml(facts.signupUrl)}" rel="noopener">Sign-up link</a>`);
  }
  if (core.str(facts.contactUrl)) {
    links.push(`<a href="${escapeHtml(facts.contactUrl)}" rel="noopener">Contact</a>`);
  }
  if (core.str(facts.websiteUrl)) {
    links.push(`<a href="${escapeHtml(facts.websiteUrl)}" rel="noopener">Website</a>`);
  }
  const linksHtml = links.length ? `<p class="seo-card__links">${links.join(' · ')}</p>` : '';

  const moreLinks = [];
  if (city) {
    moreLinks.push(`<p class="seo-intro"><a href="${escapeHtml(core.cityPath(facts.citySlug))}">More open mics in ${escapeHtml(city)}</a></p>`);
  }
  if (days.length) {
    const dayLinks = days
      .map((day) => `<a href="${escapeHtml(core.dayPath(day))}">${escapeHtml(day)} open mics</a>`)
      .join(' · ');
    moreLinks.push(`<p class="seo-intro">${dayLinks}</p>`);
  }

  const bodyHtml = [micFactsHtml(facts), linksHtml, ...moreLinks].filter(Boolean).join('\n');
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Open mics', path: '/open-mics/' }
  ];
  if (city) crumbs.push({ name: city, path: core.cityPath(facts.citySlug) });
  crumbs.push({ name: display, path });
  const jsonLd = [core.breadcrumbLd(crumbs), eventJsonLd(facts, core.SITE + path)].filter(Boolean);

  return {
    path,
    html: core.pageShell({
      title,
      description: buildMicDescription(facts),
      path,
      h1,
      introHtml: '',
      bodyHtml,
      crumbs,
      jsonLd,
      browseHtml: core.browseHtml(model.days, model.cities)
    })
  };
}

function clipToWord(text, maxLength) {
  const value = core.str(text);
  if (value.length <= maxLength) return value;
  const slice = value.slice(0, maxLength);
  const space = slice.lastIndexOf(' ');
  const clipped = space > 0 ? slice.slice(0, space) : slice;
  return clipped.replace(/[\s,;:.-]+$/, '');
}

function formPage(config) {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: config.crumbName, path: config.path }
  ];
  const introHtml = `<p class="seo-intro">${escapeHtml(config.hero)}</p>`;
  const bodyHtml = `<p><a class="seo-button" href="${config.buttonHref}">${escapeHtml(config.buttonText)}</a></p>`;
  return {
    path: config.path,
    html: core.pageShell({
      title: config.title,
      description: clipToWord(config.hero, 155),
      path: config.path,
      h1: config.h1,
      introHtml,
      bodyHtml,
      crumbs,
      jsonLd: [core.breadcrumbLd(crumbs)],
      browseHtml: ''
    })
  };
}

function submitPage() {
  return formPage({
    path: '/submit-open-mic/',
    title: 'Submit Your Open Mic | StageTime PNW',
    h1: 'Put your open mic on the map.',
    hero: SUBMIT_HERO,
    buttonHref: '/?addmic=1',
    buttonText: 'Open the form',
    crumbName: 'Submit an open mic'
  });
}

function reportPage() {
  return formPage({
    path: '/report-a-change/',
    title: 'Report a Change to an Open Mic | StageTime PNW',
    h1: 'Something changed at an open mic?',
    hero: REPORT_HERO,
    buttonHref: '/?report=1',
    buttonText: 'Open the form',
    crumbName: 'Report a change'
  });
}

module.exports = {
  hubPage,
  dayPage,
  cityPage,
  cityDayPage,
  micPage,
  submitPage,
  reportPage
};

Object.assign(core, module.exports);
