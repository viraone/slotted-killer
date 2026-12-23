'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { buildHomeCardBlock } = require('./scripts/seo/live-cards.js');
const { createFakeDocument } = require('./scripts/seo/fake-dom.js');

const TODAY = '2026-12-22';

function escapeText(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function makeRecord(id, time, overrides = {}) {
  return {
    id,
    name: `Mic ${id}`,
    location: '1 Main St, Seattle, WA 98101',
    timeSignupStart: time,
    tuesday: 'Yes',
    priceForTime: 'Free',
    openMicType: 'Comedy',
    ageRequirement: '21+',
    requirementsInfo: `Details for ${id}.`,
    recurrence: { type: 'weekly', weekday: 'Tuesday' },
    recurrenceText: 'Every Tuesday',
    ...overrides
  };
}

function docFromBlock(block) {
  const doc = createFakeDocument();
  const list = doc.createElement('div');
  list.id = 'openMicMapList';
  const seoList = doc.createElement('div');
  seoList.className = 'seo-list';
  const seoCard = doc.createElement('article');
  seoCard.className = 'seo-card';
  seoCard.textContent = 'Pre-written card';
  seoList.append(seoCard);
  list.append(seoList);
  block.cards.forEach((card) => {
    const template = doc.createElement('template');
    template.setAttribute('data-open-mic-template', card.id);
    template.setAttribute('data-open-mic-variant', card.variant);
    template.innerHTML = card.html;
    list.append(template);
  });
  doc.body.append(list);
  return { doc, list, seoList };
}

function runInlineScript(block, doc, instantIso) {
  const match = /<script>([\s\S]*?)<\/script>/.exec(block.scriptHtml);
  assert.ok(match, 'inline script exists');
  const ms = Date.parse(instantIso);
  class FixedDate extends Date {
    constructor(...args) {
      if (args.length === 0) super(ms);
      else super(...args);
    }

    static now() {
      return ms;
    }
  }
  const context = { document: doc, Date: FixedDate, Intl, console };
  vm.createContext(context);
  vm.runInContext(match[1], context, { filename: 'seo-inline-card.js' });
}

function directCards(list) {
  return list.children.filter((el) => el.classList.contains('open-mic-card'));
}

// Real data: a mic with Details & Rules must keep that text in its pre-written card.
{
  const records = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'open-mics.json'), 'utf8'));
  const block = buildHomeCardBlock(records, TODAY);
  assert.ok(block.mics.length > 0, 'there are mics today');
  const withNotes = block.mics.find((mic) => mic.notes);
  assert.ok(withNotes, 'at least one of today\'s mics has details text');
  const card = block.cards.find((entry) => entry.id === withNotes.id && entry.variant === 'next');
  assert.ok(card, 'details mic has a next-card template');
  assert.ok(card.html.includes('Details &amp; Rules'));
  assert.ok(card.html.includes(escapeText(withNotes.notes)));
  assert.ok(block.templatesHtml.includes(`data-open-mic-template="${withNotes.id}"`));
  assert.ok(block.templatesHtml.includes('data-open-mic-variant="next"'));
  assert.ok(block.templatesHtml.includes('data-open-mic-variant="section"'));
  assert.equal(block.cards.length, block.mics.length * 2);

  const second = buildHomeCardBlock(records, TODAY);
  assert.equal(block.html, second.html, 'template block is deterministic');

  const { build } = require('./scripts/build-pages.js');
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stagetime-live-cards-'));
  try {
    build({ rootDir: __dirname, outDir, todayKey: TODAY });
    const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
    const start = html.indexOf('<!-- seo:list:start -->');
    const end = html.indexOf('<!-- seo:list:end -->');
    assert.ok(start !== -1 && end > start, 'home list markers exist');
    const listHtml = html.slice(start, end);
    assert.ok(listHtml.includes('<div class="seo-list">'), 'pre-written list stays');
    assert.ok(listHtml.includes('data-open-mic-template='), 'home page gets card templates');
    assert.ok(listHtml.includes('function groupOpenMicsByClock(mics, minutesNow)'), 'inline script embeds app.js grouping');
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

// Synthetic mics + inline script scenarios.
{
  const records = [
    makeRecord('a', '7pm'),
    makeRecord('b', '8pm'),
    makeRecord('c', '9pm')
  ];
  const block = buildHomeCardBlock(records, TODAY);
  assert.equal(block.mics.length, 3);

  // Before the first mic: no heading, first card is the next mic.
  {
    const { doc, list } = docFromBlock(block);
    assert.equal(doc.getElementById('open-mic-card-a'), null, 'templates are inert before insertion');
    assert.equal(doc.querySelectorAll('.open-mic-card').length, 0, 'template cards are inert');
    runInlineScript(block, doc, '2026-12-23T02:00:00Z'); // Dec 22, 6:00 PM PST
    const card = list.children[0];
    assert.equal(card.tagName, 'ARTICLE');
    assert.equal(card.id, 'open-mic-card-a');
    assert.ok(card.classList.contains('open-mic-card--active'));
    assert.equal(list.children[1].className, 'seo-list');
    assert.equal(card.querySelector('.open-mic-countdown').textContent, 'Starts in 1 hr');
    assert.equal(card.querySelector('.open-mic-countdown').classList.contains('open-mic-countdown--started'), false);
  }

  // Between mics: the next upcoming mic comes first, still without a heading.
  {
    const { doc, list } = docFromBlock(block);
    runInlineScript(block, doc, '2026-12-23T03:30:00Z'); // Dec 22, 7:30 PM PST
    const card = list.children[0];
    assert.equal(card.tagName, 'ARTICLE');
    assert.equal(card.id, 'open-mic-card-b');
    assert.ok(card.classList.contains('open-mic-card--active'));
    assert.equal(list.children[1].className, 'seo-list');
    assert.equal(card.querySelector('.open-mic-countdown').textContent, 'Starts in 30 min');
  }

  // Just-started only: heading + highlighted card, countdown shows started ago.
  {
    const single = buildHomeCardBlock([makeRecord('a', '7pm')], TODAY);
    const { doc, list } = docFromBlock(single);
    runInlineScript(single, doc, '2026-12-23T03:30:00Z'); // Dec 22, 7:30 PM PST
    const heading = list.children[0];
    assert.equal(heading.tagName, 'P');
    assert.equal(heading.className, 'open-mic-clock-heading');
    assert.equal(heading.textContent, 'Just started');
    const card = list.children[1];
    assert.equal(card.tagName, 'ARTICLE');
    assert.equal(card.id, 'open-mic-card-a');
    assert.ok(card.classList.contains('open-mic-card--active'));
    const countdown = card.querySelector('.open-mic-countdown');
    assert.equal(countdown.textContent, 'Started 30 min ago');
    assert.ok(countdown.classList.contains('open-mic-countdown--started'));
  }

  // Earlier mics exist too: they stay folded, the upcoming card still comes first.
  {
    const withEarlier = buildHomeCardBlock([
      makeRecord('old', '5pm'),
      makeRecord('b', '8pm')
    ], TODAY);
    const { doc, list } = docFromBlock(withEarlier);
    runInlineScript(withEarlier, doc, '2026-12-23T03:30:00Z'); // Dec 22, 7:30 PM PST
    const card = list.children[0];
    assert.equal(card.tagName, 'ARTICLE');
    assert.equal(card.id, 'open-mic-card-b');
    assert.equal(list.children[1].className, 'seo-list');
  }

  // Later-today only (no start time): heading "Later today" + next card.
  {
    const untimed = buildHomeCardBlock([makeRecord('u', '')], TODAY);
    const { doc, list } = docFromBlock(untimed);
    runInlineScript(untimed, doc, '2026-12-23T02:00:00Z'); // Dec 22, 6:00 PM PST
    assert.equal(list.children[0].textContent, 'Later today');
    assert.equal(list.children[1].id, 'open-mic-card-u');
  }

  // All finished: nothing inserted, pre-written list stays first.
  {
    const { doc, list, seoList } = docFromBlock(block);
    runInlineScript(block, doc, '2026-12-23T06:00:00Z'); // Dec 22, 10:00 PM PST (each started 60+ min ago)
    assert.equal(list.children[0], seoList);
    assert.equal(directCards(list).length, 0);
    assert.equal(doc.getElementById('open-mic-card-a'), null);
  }

  // Wrong date: nothing inserted.
  {
    const { doc, list, seoList } = docFromBlock(block);
    runInlineScript(block, doc, '2026-12-24T02:00:00Z'); // Dec 23, 6:00 PM PST
    assert.equal(list.children[0], seoList);
    assert.equal(directCards(list).length, 0);
  }
}

// Holiday banner template tests.
{
  // Use a Tuesday record so that it is active on 2026-12-24 (which is a Thursday)
  // by making it occur on Thursdays, or just use a generic record that works for the date.
  // The makeRecord helper defaults to Tuesday. 2026-12-24 is a Thursday.
  // We need a record that occurs on Thursday.
  const records = [makeRecord('a', '7pm', { tuesday: 'No', thursday: 'Yes', recurrence: { type: 'weekly', weekday: 'Thursday' }, recurrenceText: 'Every Thursday' })];
  
  const blockXmas = buildHomeCardBlock(records, '2026-12-24');
  assert.ok(blockXmas.templatesHtml.includes('data-open-mic-holiday'), 'Christmas Eve has holiday template');
  assert.ok(blockXmas.templatesHtml.includes('Today is Christmas Eve'), 'holiday template contains holiday name');

  const blockNonXmas = buildHomeCardBlock(records, '2026-12-22');
  assert.ok(!blockNonXmas.templatesHtml.includes('data-open-mic-holiday'), 'non-holiday has no holiday template');

  // Determinism
  const blockXmas2 = buildHomeCardBlock(records, '2026-12-24');
  assert.equal(blockXmas.html, blockXmas2.html, 'holiday template block is deterministic');

  // Inline script inserts banner as first child
  {
    const { doc, list } = docFromBlock(blockXmas);
    // Need to add the holiday template to the doc for the script to find it
    const holidayTemplate = doc.createElement('template');
    holidayTemplate.setAttribute('data-open-mic-holiday', '');
    const banner = doc.createElement('section');
    banner.className = 'open-mic-holiday-banner';
    banner.setAttribute('role', 'status');
    banner.textContent = 'Today is Christmas Eve';
    holidayTemplate.content.appendChild(banner);
    doc.body.appendChild(holidayTemplate);

    runInlineScript(blockXmas, doc, '2026-12-25T02:00:00Z'); // Dec 24, 6:00 PM PST
    const firstChild = list.children[0];
    assert.equal(firstChild.tagName, 'SECTION');
    assert.ok(firstChild.classList.contains('open-mic-holiday-banner'));
    assert.equal(firstChild.textContent, 'Today is Christmas Eve');
    const secondChild = list.children[1];
    assert.equal(secondChild.tagName, 'ARTICLE');
    assert.equal(secondChild.id, 'open-mic-card-a');
  }
}

console.log('test_seo_live_cards.js passed');
