'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CALENDAR_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const APP_PATH = path.join(__dirname, '..', '..', 'app.js');
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function readAppSource() {
  return fs.readFileSync(APP_PATH, 'utf8');
}

function sliceAppFunction(source, name) {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`function ${name} not found in app.js`);
  const nextFunction = /\n(?:async\s+)?function\s+[A-Za-z_$]/.exec(source.slice(start + 1));
  const end = nextFunction ? start + 1 + nextFunction.index : -1;
  return source.slice(start, end === -1 ? undefined : end);
}

// Slice a top-level const/let/var statement (including multi-line string or
// object literals) out of app.js, so build-time helpers read the same values
// the live page uses instead of keeping a copy.
function sliceAppConst(source, name) {
  const pattern = new RegExp(`(?:^|\\n)((?:const|let|var)\\s+${name}\\s*=)`);
  const match = pattern.exec(source);
  if (!match) throw new Error(`constant ${name} not found in app.js`);
  const start = match.index + (match[0][0] === '\n' ? 1 : 0);
  let depth = 0;
  let quote = '';
  let lineComment = false;
  let blockComment = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    if (lineComment) {
      if (ch === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (ch === '*' && next === '/') {
        blockComment = false;
        i += 1;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '/' && next === '/') {
      lineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      blockComment = true;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      depth += 1;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth -= 1;
      continue;
    }
    if (ch === ';' && depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`constant ${name} is unterminated in app.js`);
}

function loadAppFunctions(names) {
  const source = fs.readFileSync(APP_PATH, 'utf8');
  const context = {};
  vm.createContext(context);
  names.forEach((name) => {
    vm.runInContext(sliceAppFunction(source, name), context, { filename: APP_PATH });
  });
  return context;
}

const app = loadAppFunctions([
  'isOpenMicDayActive',
  'parseTimeStringToMinutes',
  'parseSignupStartTimes',
  'getWeekdayOccurrenceInMonth',
  'openMicOccursOnSeattleDate',
  'classifyOpenMicCategory',
  'formatMinutesToClock'
]);

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function normalizeSkipDates(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((date) => typeof date === 'string' && DATE_KEY_PATTERN.test(date.trim()))
    .map((date) => date.trim());
}

function toBridgeMic(record) {
  const source = isPlainObject(record) ? record : {};
  const days = {};
  DAY_NAMES.forEach((day) => {
    days[day] = app.isOpenMicDayActive(source[day.toLowerCase()]);
  });
  const recurrence = isPlainObject(source.recurrence)
    ? { ...source.recurrence, skipDates: normalizeSkipDates(source.recurrence.skipDates) }
    : null;
  const anchorDate = String(source.anchorDate || recurrence?.anchorDate || recurrence?.startDate || '').trim();
  return { days, recurrence, anchorDate };
}

function parseDateKey(dateKey) {
  if (typeof dateKey !== 'string') return null;
  const text = dateKey.trim();
  if (!DATE_KEY_PATTERN.test(text)) return null;
  const [year, month, dayOfMonth] = text.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== dayOfMonth
  ) {
    return null;
  }
  return { year, month, dayOfMonth, date };
}

function formatDateKey(date) {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dayNameOf(dateKey) {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return '';
  return CALENDAR_DAY_NAMES[parsed.date.getUTCDay()];
}

function addDays(dateKey, n) {
  const parsed = parseDateKey(dateKey);
  const days = Number(n);
  if (!parsed || !Number.isFinite(days)) return '';
  const result = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.dayOfMonth + days));
  return formatDateKey(result);
}

function occursOn(record, dateKey) {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return false;
  return Boolean(app.openMicOccursOnSeattleDate(toBridgeMic(record), {
    year: parsed.year,
    month: parsed.month,
    dayOfMonth: parsed.dayOfMonth,
    dayName: CALENDAR_DAY_NAMES[parsed.date.getUTCDay()]
  }));
}

function nextOccurrence(record, fromDateKey, maxDays = 370) {
  if (!parseDateKey(fromDateKey)) return null;
  const requested = Number(maxDays);
  const limit = Number.isFinite(requested) ? Math.floor(requested) : 370;
  for (let offset = 0; offset <= limit; offset += 1) {
    const candidate = addDays(fromDateKey, offset);
    if (occursOn(record, candidate)) return candidate;
  }
  return null;
}

function parseTimes(rawTime) {
  const { signupMinutes, startMinutes, endMinutes } = app.parseSignupStartTimes(rawTime);
  return { signupMinutes, startMinutes, endMinutes };
}

function formatClock(minutes) {
  if (minutes === null || minutes === undefined) return '';
  const formatted = app.formatMinutesToClock(minutes);
  return formatted === null || formatted === undefined ? '' : String(formatted);
}

function classify(openMicType) {
  return app.classifyOpenMicCategory(openMicType);
}

function seattleToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);
  const values = {};
  parts.forEach(({ type, value }) => {
    if (type === 'year' || type === 'month' || type === 'day') values[type] = value;
  });
  return `${values.year.padStart(4, '0')}-${values.month.padStart(2, '0')}-${values.day.padStart(2, '0')}`;
}

function pacificOffset(dateKey) {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return '';
  const instant = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.dayOfMonth, 20));
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    timeZoneName: 'longOffset'
  }).formatToParts(instant);
  const offsetPart = parts.find((part) => part.type === 'timeZoneName');
  const offsetText = offsetPart ? offsetPart.value : '';
  const match = /^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(offsetText);
  if (!match) throw new Error(`Unexpected Pacific offset format: ${offsetText}`);
  return `${match[1]}${match[2].padStart(2, '0')}:${match[3] || '00'}`;
}

module.exports = {
  APP_PATH,
  DAY_NAMES,
  readAppSource,
  sliceAppFunction,
  sliceAppConst,
  toBridgeMic,
  occursOn,
  nextOccurrence,
  parseTimes,
  formatClock,
  classify,
  dayNameOf,
  addDays,
  seattleToday,
  pacificOffset
};
