'use strict';

const vm = require('node:vm');
const { createFakeDocument } = require('./fake-dom');
const {
  APP_PATH,
  readAppSource,
  sliceAppFunction,
  sliceAppConst
} = require('./app-bridge');

const CARD_CONSTANTS = [
  'OPEN_MIC_DAY_NAMES',
  'OPEN_MIC_COORDINATE_OVERRIDES',
  'MIC_ACTION_BUTTON_CLASS',
  'MIC_ACTION_MARK_MODAL',
  'MIC_ACTION_MARK_EXTERNAL',
  'MIC_ACTION_MARK_PHONE'
];

const CARD_FUNCTIONS = [
  'isOpenMicDayActive',
  'parseTimeStringToMinutes',
  'parseSignupStartTimes',
  'normalizeOpenMicContact',
  'normalizeSkipDates',
  'normalizeDateKey',
  'normalizeHostSchedule',
  'normalizeOpenMicRecord',
  'getWeekdayOccurrenceInMonth',
  'openMicOccursOnSeattleDate',
  'getSeattleNow',
  'formatSeattleIsoDate',
  'getOpenMicHoliday',
  'buildOpenMicHolidayBanner',
  'getOpenMicHolidayStatus',
  'openMicNeedsDateBadge',
  'getOpenMicHost',
  'getOpenMicFeature',
  'getOpenMicCity',
  'hasSeenDistancePinHint',
  'getOpenMicTravelEstimate',
  'getOpenMicStreet',
  'formatMinutesToClock',
  'formatOpenMicCountdown',
  'buildOpenMicTimeLabel',
  'buildOpenMicListButtonLabel',
  'setMicActionContent',
  'createOpenMicCityLine',
  'formatUpcomingOpenMicDate',
  'formatOpenMicShortDate',
  'getNextOpenMicOccurrenceDate',
  'buildNextOpenMicNote',
  'formatCheckedAtDate',
  'renderOpenMicCard'
];

const SCRIPT_FUNCTIONS = [
  'getSeattleNow',
  'groupOpenMicsByClock',
  'appendOpenMicClockSections',
  'formatOpenMicCountdown'
];

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateKey(dateKey) {
  const match = DATE_KEY_PATTERN.exec(String(dateKey || ''));
  if (!match) throw new Error(`Invalid date key: ${dateKey}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
  return { year, month, day };
}

function fixedDateMs(dateKey) {
  const { year, month, day } = parseDateKey(dateKey);
  return Date.UTC(year, month - 1, day, 20);
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function createFixedDateClass(ms) {
  return class FixedDate extends Date {
    constructor(...args) {
      if (args.length === 0) super(ms);
      else super(...args);
    }

    static now() {
      return ms;
    }
  };
}

function startOfMic(mic) {
  return mic.startMinutes ?? mic.signupMinutes ?? 9999;
}

function compareTodayMics(a, b) {
  const timeDiff = startOfMic(a) - startOfMic(b);
  if (timeDiff !== 0) return timeDiff;
  return String(a.name).localeCompare(String(b.name));
}

function createCardContext(dateKey) {
  const ms = fixedDateMs(dateKey);
  const FixedDate = createFixedDateClass(ms);
  const document = createFakeDocument();
  const context = {
    console,
    document,
    Date: FixedDate,
    userOpenMicLocation: null,
    openMicReachabilityRequests: new Set()
  };
  vm.createContext(context);
  context.console = console;
  context.document = document;
  context.Date = FixedDate;
  context.userOpenMicLocation = null;
  context.openMicReachabilityRequests = new Set();
  const source = readAppSource();
  const snippets = [];
  CARD_CONSTANTS.forEach((name) => snippets.push(sliceAppConst(source, name)));
  CARD_FUNCTIONS.forEach((name) => snippets.push(sliceAppFunction(source, name)));
  vm.runInContext(snippets.join('\n\n'), context, { filename: APP_PATH });
  return { context, document, ms };
}

function todayMicsForContext(context, ms, records) {
  const normalized = [];
  (Array.isArray(records) ? records : []).forEach((record) => {
    const mic = context.normalizeOpenMicRecord(record);
    if (mic) normalized.push(mic);
  });
  const seattleNow = context.getSeattleNow(new context.Date(ms));
  return normalized
    .filter((mic) => context.openMicOccursOnSeattleDate(mic, seattleNow))
    .sort(compareTodayMics);
}

function renderCardHtml(context, mic, variant, selectedDateObj, buildMinutes) {
  const isNext = variant === 'next';
  const card = context.renderOpenMicCard(
    mic,
    isNext,
    true,
    buildMinutes,
    null,
    selectedDateObj,
    false,
    false
  );
  return card.outerHTML;
}

const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

function escapeInlineScript(text) {
  return String(text)
    .replace(/<\/script/gi, '<\\/script')
    .replace(new RegExp(LINE_SEPARATOR, 'g'), '\\u2028')
    .replace(new RegExp(PARAGRAPH_SEPARATOR, 'g'), '\\u2029');
}

function safeJson(value) {
  return escapeInlineScript(JSON.stringify(value)).replace(/</g, '\\u003c');
}

function renderInlineScript(todayKey, mics) {
  const source = readAppSource();
  const functionSource = SCRIPT_FUNCTIONS
    .map((name) => sliceAppFunction(source, name))
    .join('\n\n');
  const data = (Array.isArray(mics) ? mics : []).map((mic) => ({
    id: mic.id,
    name: mic.name,
    startMinutes: mic.startMinutes,
    signupMinutes: mic.signupMinutes
  }));
  const builtDate = safeJson(todayKey);
  const micsJson = safeJson(data);
  const indentedFunctions = escapeInlineScript(functionSource)
    .split('\n')
    .map((line) => (line ? `    ${line}` : ''))
    .join('\n');
  const lines = [
    '<script>',
    '(function () {',
    '  try {',
    indentedFunctions,
    `    var OPEN_MIC_BUILT_DATE = ${builtDate};`,
    `    var OPEN_MIC_TODAY = ${micsJson};`,
    '    var openMicEarlierOpen = false;',
    '    var seattle = getSeattleNow(new Date());',
    '    var dateKey = seattle.year + "-" + String(seattle.month).padStart(2, "0") + "-" + String(seattle.dayOfMonth).padStart(2, "0");',
    '    if (dateKey !== OPEN_MIC_BUILT_DATE) return;',
    '    var mics = OPEN_MIC_TODAY.slice().sort(function (a, b) {',
    '      var timeA = a.startMinutes ?? a.signupMinutes ?? 9999;',
    '      var timeB = b.startMinutes ?? b.signupMinutes ?? 9999;',
    '      if (timeA !== timeB) return timeA - timeB;',
    '      return a.name.localeCompare(b.name);',
    '    });',
    '    var clock = groupOpenMicsByClock(mics, seattle.minutesSinceMidnight);',
    '    if (!clock.nextUp.length && !clock.justStarted.length && !clock.later.length) return;',
    '    var firstMic = null;',
    '    var captured = [];',
    '    appendOpenMicClockSections({',
    '      append: function (node) { if (captured.length < 2) captured.push(node); }',
    '    }, clock, function (mic) {',
    '      if (!firstMic) firstMic = mic;',
    '      return document.createTextNode("");',
    '    });',
    '    if (!firstMic) return;',
    '    var nextMic = clock.nextUp[0] || clock.justStarted[0] || clock.later[0] || null;',
    '    var variant = nextMic && firstMic.id === nextMic.id ? "next" : "section";',
    '    var heading = captured[0] && captured[0].nodeType === 1 ? captured[0] : null;',
    '    var list = document.getElementById("openMicMapList");',
    '    if (!list) return;',
    '    var templates = document.querySelectorAll("template[data-open-mic-template]");',
    '    var picked = null;',
    '    for (var i = 0; i < templates.length; i += 1) {',
    '      var template = templates[i];',
    '      if (template.getAttribute("data-open-mic-template") === firstMic.id && template.getAttribute("data-open-mic-variant") === variant) {',
    '        picked = template;',
    '        break;',
    '      }',
    '    }',
    '    if (!picked || !picked.content) return;',
    '    var fragment = picked.content.cloneNode(true);',
    '    var card = fragment.querySelector ? (fragment.querySelector(".open-mic-card") || fragment.firstElementChild) : fragment.firstElementChild;',
    '    if (card) {',
    '      var countdown = card.querySelector(".open-mic-countdown");',
    '      if (countdown) {',
    '        var start = Number(countdown.dataset.start);',
    '        countdown.dataset.day = seattle.dayName;',
    '        countdown.textContent = formatOpenMicCountdown(start, seattle.minutesSinceMidnight);',
    '        countdown.classList.toggle("open-mic-countdown--started", start < seattle.minutesSinceMidnight);',
    '      }',
    '    }',
    '    var batch = document.createDocumentFragment();',
    '    var holidayTemplate = document.querySelector("template[data-open-mic-holiday]");',
    '    if (holidayTemplate && holidayTemplate.content) {',
    '      batch.appendChild(holidayTemplate.content.cloneNode(true));',
    '    }',
    '    if (heading) batch.appendChild(heading);',
    '    batch.appendChild(fragment);',
    '    list.insertBefore(batch, list.firstChild);',
    '  } catch (error) {}',
    '})();',
    '</script>'
  ];
  return lines.join('\n');
}

function buildHomeCardBlock(records, todayKey) {
  const { context, ms } = createCardContext(todayKey);
  const selectedDateObj = new context.Date(ms);
  const todayMics = todayMicsForContext(context, ms, records);
  const buildMinutes = 0;
  const cards = [];
  todayMics.forEach((mic) => {
    ['next', 'section'].forEach((variant) => {
      cards.push({
        id: mic.id,
        variant,
        html: renderCardHtml(context, mic, variant, selectedDateObj, buildMinutes)
      });
    });
  });
  const holiday = context.getOpenMicHoliday(selectedDateObj);
  let holidayTemplateHtml = '';
  if (holiday && todayMics.length) {
    const banner = context.buildOpenMicHolidayBanner(holiday, selectedDateObj, selectedDateObj);
    if (banner) {
      holidayTemplateHtml = `<template data-open-mic-holiday>${banner.outerHTML}</template>\n`;
    }
  }
  const templatesHtml = holidayTemplateHtml + cards
    .map((card) => (
      `<template data-open-mic-template="${escapeAttr(card.id)}" data-open-mic-variant="${escapeAttr(card.variant)}">${card.html}</template>`
    ))
    .join('\n');
  if (!todayMics.length) {
    return {
      templatesHtml: '',
      scriptHtml: '',
      html: '',
      mics: todayMics,
      cards
    };
  }
  const scriptHtml = renderInlineScript(todayKey, todayMics);
  return {
    templatesHtml,
    scriptHtml,
    html: [templatesHtml, scriptHtml].join('\n'),
    mics: todayMics,
    cards
  };
}

module.exports = {
  CARD_CONSTANTS,
  CARD_FUNCTIONS,
  SCRIPT_FUNCTIONS,
  buildHomeCardBlock,
  renderInlineScript
};
