'use strict';

const {
  DAY_NAMES,
  toBridgeMic,
  nextOccurrence,
  parseTimes,
  formatClock,
  classify
} = require('./app-bridge');

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const HTTP_URL_PATTERN = /^https?:\/\//i;

function trimmed(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(text) {
  return trimmed(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseLocation(location) {
  const text = trimmed(location);
  if (!text) return { street: '', city: '', region: '', postalCode: '' };
  const match = /^(.*),\s*([^,]+),\s*([A-Za-z]{2})(?:\s+(\d{5}(?:-\d{4})?))?$/.exec(text);
  if (!match) return { street: text, city: '', region: '', postalCode: '' };
  const street = match[1].trim();
  const city = match[2].trim();
  const region = match[3].trim();
  const postalCode = match[4] ? match[4].trim() : '';
  if (!street || !city) return { street: text, city: '', region: '', postalCode: '' };
  return { street, city, region, postalCode };
}

function priceInfo(text) {
  const label = trimmed(text);
  if (/^(?:free|no cover)$/i.test(label)) {
    return { label, isFree: true, amount: 0 };
  }
  const match = /^\$(\d+(?:\.\d{1,2})?)$/.exec(label);
  if (match) {
    return { label, isFree: false, amount: Number(match[1]) };
  }
  return { label, isFree: false, amount: null };
}

function canonicalDayName(value) {
  const needle = trimmed(value).toLowerCase();
  if (!needle) return '';
  return DAY_NAMES.find((day) => day.toLowerCase() === needle) || '';
}

function resolveDays(record, bridgeMic) {
  const days = DAY_NAMES.filter((day) => bridgeMic.days[day]);
  if (days.length > 0) return days;
  const weekday = bridgeMic.recurrence
    ? canonicalDayName(bridgeMic.recurrence.weekday)
    : '';
  return weekday ? [weekday] : [];
}

function buildRecurrenceText(record, recurrence, days) {
  const explicit = trimmed(record.recurrenceText);
  if (explicit) return explicit;
  const recurrenceType = recurrence ? trimmed(recurrence.type).toLowerCase() : '';
  const canUseDays = !recurrence || recurrenceType === 'weekly';
  if (canUseDays && days.length > 0) return `Every ${days.join(' and ')}`;
  return '';
}

function buildSignupLabel(rawTime, signupMinutes) {
  if (signupMinutes !== null && signupMinutes !== undefined) {
    return formatClock(signupMinutes);
  }
  const raw = trimmed(rawTime);
  if (!raw) return '';
  const beforeSlash = raw.split('/')[0].trim();
  if (!/^[A-Za-z]+$/.test(beforeSlash)) return '';
  if (beforeSlash.toUpperCase() === 'DM') return 'DM';
  return beforeSlash.charAt(0).toUpperCase() + beforeSlash.slice(1).toLowerCase();
}

function hostForDate(record, nextDate) {
  if (
    nextDate
    && record.hostSchedule
    && typeof record.hostSchedule === 'object'
    && !Array.isArray(record.hostSchedule)
  ) {
    const scheduled = trimmed(record.hostSchedule[nextDate]);
    if (scheduled) return scheduled;
  }
  return trimmed(record.host);
}

function httpUrl(value) {
  const text = trimmed(value);
  return HTTP_URL_PATTERN.test(text) ? text : '';
}

function resolvePhone(record) {
  const direct = trimmed(record.phone);
  if (direct) return direct;
  const contact = trimmed(record.contact);
  if (!contact || HTTP_URL_PATTERN.test(contact)) return '';
  const digits = contact.replace(/\D/g, '');
  return digits.length === 10 ? contact : '';
}

function finiteNumberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function normalizeAge(value) {
  const age = trimmed(value);
  return age.toLowerCase() === 'all ages' ? 'All ages' : age;
}

function checkedAtOf(recurrence) {
  const value = recurrence ? trimmed(recurrence.checkedAt) : '';
  return DATE_KEY_PATTERN.test(value) ? value : '';
}

function buildMicFacts(record, todayKey) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
  const name = trimmed(record.name);
  const id = trimmed(record.id);
  if (!name || !id) return null;

  const bridgeMic = toBridgeMic(record);
  const recurrence = bridgeMic.recurrence;
  const location = parseLocation(record.location);
  const days = resolveDays(record, bridgeMic);
  const nextDate = nextOccurrence(record, todayKey);
  const times = parseTimes(record.timeSignupStart);
  const type = trimmed(record.openMicType);

  return {
    id,
    slug: slugify(id),
    name,
    venue: trimmed(record.venue) || name,
    street: location.street,
    city: location.city,
    region: location.region,
    postalCode: location.postalCode,
    citySlug: slugify(location.city),
    days,
    recurrenceText: buildRecurrenceText(record, recurrence, days),
    nextDate,
    signupLabel: buildSignupLabel(record.timeSignupStart, times.signupMinutes),
    startLabel: formatClock(times.startMinutes),
    endLabel: formatClock(times.endMinutes),
    startMinutes: times.startMinutes,
    endMinutes: times.endMinutes,
    type,
    category: classify(type),
    price: priceInfo(record.priceForTime),
    age: normalizeAge(record.ageRequirement),
    host: hostForDate(record, nextDate),
    notes: trimmed(record.requirementsInfo),
    signupDetails: trimmed(record.signupDetails),
    signupUrl: httpUrl(record.webSignup),
    contactUrl: httpUrl(record.contact),
    phone: resolvePhone(record),
    websiteUrl: httpUrl(record.website),
    latitude: finiteNumberOrNull(record.latitude),
    longitude: finiteNumberOrNull(record.longitude),
    checkedAt: checkedAtOf(recurrence)
  };
}

module.exports = {
  escapeHtml,
  slugify,
  parseLocation,
  priceInfo,
  buildMicFacts
};
