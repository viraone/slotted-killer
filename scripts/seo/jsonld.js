'use strict';

const { pacificOffset, addDays } = require('./app-bridge');

const SITE = 'https://stagetimepnw.com';
const SCHEMA_CONTEXT = 'https://schema.org';

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function websiteJsonLd() {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    name: 'StageTime PNW',
    url: `${SITE}/`
  };
}

function organizationJsonLd() {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Organization',
    name: 'StageTime PNW',
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`
  };
}

function breadcrumbJsonLd(items) {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: (Array.isArray(items) ? items : []).map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

function itemListJsonLd(name, items) {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'ItemList',
    name,
    itemListElement: (Array.isArray(items) ? items : []).map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: item.url,
      name: item.name
    }))
  };
}

function eventName(facts) {
  const name = text(facts.name);
  if (!name) return '';
  return /open mic/i.test(name) ? name : `${name} Open Mic`;
}

function formatIsoTime(minutes) {
  const normalized = ((Math.floor(Number(minutes)) % 1440) + 1440) % 1440;
  const hour = String(Math.floor(normalized / 60)).padStart(2, '0');
  const minute = String(normalized % 60).padStart(2, '0');
  return `${hour}:${minute}:00`;
}

function isoTimestamp(dateKey, minutes) {
  return `${dateKey}T${formatIsoTime(minutes)}${pacificOffset(dateKey)}`;
}

function buildDescription(facts) {
  const price = facts.price && typeof facts.price === 'object' ? facts.price : {};
  const parts = [
    facts.recurrenceText,
    facts.signupLabel ? `Sign-up ${text(facts.signupLabel)}` : '',
    facts.startLabel ? `Starts ${text(facts.startLabel)}` : '',
    facts.type,
    price.label,
    facts.age,
    facts.notes
  ]
    .map((part) => text(part))
    .filter(Boolean)
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`));
  return parts.join(' ');
}

function buildAddress(facts) {
  const address = { '@type': 'PostalAddress' };
  const street = text(facts.street);
  const city = text(facts.city);
  const region = text(facts.region);
  const postalCode = text(facts.postalCode);
  if (street) address.streetAddress = street;
  if (city) address.addressLocality = city;
  if (region) address.addressRegion = region;
  if (postalCode) address.postalCode = postalCode;
  address.addressCountry = 'US';
  return address;
}

function buildLocation(facts) {
  const location = { '@type': 'Place' };
  const venue = text(facts.venue);
  if (venue) location.name = venue;
  location.address = buildAddress(facts);
  if (isFiniteNumber(facts.latitude) && isFiniteNumber(facts.longitude)) {
    location.geo = {
      '@type': 'GeoCoordinates',
      latitude: facts.latitude,
      longitude: facts.longitude
    };
  }
  return location;
}

function buildOffer(price, pageUrl) {
  const offer = {
    '@type': 'Offer',
    price: String(price.amount),
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock'
  };
  const url = text(pageUrl);
  if (url) offer.url = url;
  return offer;
}

function eventJsonLd(facts, pageUrl) {
  if (!facts || typeof facts !== 'object' || !text(facts.nextDate)) return null;
  const nextDate = text(facts.nextDate);
  const hasStart = isFiniteNumber(facts.startMinutes);
  const hasEnd = isFiniteNumber(facts.endMinutes);
  const event = {
    '@context': SCHEMA_CONTEXT,
    '@type': facts.category === 'comedy' ? 'ComedyEvent' : 'Event'
  };

  const name = eventName(facts);
  if (name) event.name = name;
  event.startDate = hasStart ? isoTimestamp(nextDate, facts.startMinutes) : nextDate;
  if (hasEnd) {
    const endDateKey = hasStart && facts.endMinutes <= facts.startMinutes
      ? addDays(nextDate, 1)
      : nextDate;
    event.endDate = isoTimestamp(endDateKey, facts.endMinutes);
  }
  event.eventStatus = 'https://schema.org/EventScheduled';
  event.eventAttendanceMode = 'https://schema.org/OfflineEventAttendanceMode';
  event.location = buildLocation(facts);

  const description = buildDescription(facts);
  if (description) event.description = description;

  const host = text(facts.host);
  if (host) event.organizer = { '@type': 'Person', name: host };

  const price = facts.price && typeof facts.price === 'object'
    ? facts.price
    : { label: '', isFree: false, amount: null };
  if (price.isFree) {
    event.isAccessibleForFree = true;
    event.offers = buildOffer({ amount: 0 }, pageUrl);
  } else if (isFiniteNumber(price.amount) && price.amount > 0) {
    event.offers = buildOffer(price, pageUrl);
  }

  event.image = `${SITE}/og-image.png`;
  const url = text(pageUrl);
  if (url) event.url = url;
  return event;
}

module.exports = {
  SITE,
  websiteJsonLd,
  organizationJsonLd,
  breadcrumbJsonLd,
  itemListJsonLd,
  eventJsonLd
};
