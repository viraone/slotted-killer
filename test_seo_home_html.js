'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');

function countMatches(text, needle) {
  let count = 0;
  let index = text.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(needle, index + needle.length);
  }
  return count;
}

function openingTagForId(text, id) {
  const marker = `id="${id}"`;
  const markerIndex = text.indexOf(marker);
  assert.notEqual(markerIndex, -1, `missing ${marker}`);
  const start = text.lastIndexOf('<', markerIndex);
  const end = text.indexOf('>', markerIndex);
  assert.ok(start !== -1 && end !== -1, `unterminated tag containing ${marker}`);
  return text.slice(start, end + 1);
}

function scriptTagForSrc(text, srcPart) {
  const pattern = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
  let match = pattern.exec(text);
  while (match) {
    if (match[1].includes(srcPart)) return match[0];
    match = pattern.exec(text);
  }
  assert.fail(`missing script tag with src containing ${srcPart}`);
}

function metaContent(text, attrName, attrValue) {
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attrName}="${attrValue}"[^>]*>`, 'i');
  const match = text.match(pattern);
  assert.ok(match, `missing meta ${attrName}=${attrValue}`);
  const contentMatch = match[0].match(/\bcontent="([^"]*)"/i);
  assert.ok(contentMatch, `missing content on meta ${attrName}=${attrValue}`);
  return contentMatch[1];
}

const TITLE = 'Seattle &amp; PNW Open Mic List and Map | StageTime PNW';

assert.equal(countMatches(html, '<h1'), 1, 'index.html has exactly one h1');
const h1Start = html.indexOf('<h1');
const h1OpenEnd = html.indexOf('>', h1Start);
assert.ok(h1Start !== -1 && h1OpenEnd !== -1, 'h1 opening tag exists');
assert.ok(html.slice(h1Start, h1OpenEnd + 1).includes('id="openmicmap-title"'), 'h1 is openmicmap-title');

const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
assert.ok(titleMatch, 'title tag exists');
assert.equal(titleMatch[1], TITLE);

const description = metaContent(html, 'name', 'description');
assert.ok(description.length > 0 && description.length <= 160, `description is ${description.length} chars`);

assert.equal(metaContent(html, 'property', 'og:title'), TITLE);
assert.equal(metaContent(html, 'name', 'twitter:title'), TITLE);
assert.equal(metaContent(html, 'name', 'twitter:card'), 'summary_large_image');

assert.ok(html.includes('<meta property="og:image" content="https://stagetimepnw.com/og-image.png">'));
assert.ok(html.includes('<meta property="og:image:width" content="1200">'));
assert.ok(html.includes('<meta property="og:image:height" content="630">'));
assert.ok(html.includes('<meta name="twitter:image" content="https://stagetimepnw.com/og-image.png">'));

assert.ok(html.includes('<link rel="icon" href="/favicon.ico" sizes="48x48">'));
assert.ok(html.includes('<link rel="icon" href="/icon.svg" type="image/svg+xml">'));
assert.ok(html.includes('<link rel="apple-touch-icon" href="/apple-touch-icon.png">'));

assert.ok(html.includes('<link rel="preconnect" href="https://cdn.tailwindcss.com">'));
assert.ok(html.includes('<link rel="preconnect" href="https://cdn.jsdelivr.net">'));
assert.ok(html.includes('<link rel="preconnect" href="https://ldodkbdzljfpbnzrpxpu.supabase.co" crossorigin>'));

const mapIndex = html.indexOf('id="openmicmap-section"');
const homeIndex = html.indexOf('id="home-section"');
assert.ok(mapIndex !== -1 && homeIndex !== -1, 'both sections exist');
assert.ok(mapIndex < homeIndex, 'openmicmap-section comes before home-section');

const mapSectionTag = openingTagForId(html, 'openmicmap-section');
assert.ok(!/\bhidden\b/.test(mapSectionTag), 'openmicmap-section is not hidden');
const homeSectionTag = openingTagForId(html, 'home-section');
assert.ok(/\bhidden\b/.test(homeSectionTag), 'home-section is hidden');

const bodyTag = html.match(/<body\b[^>]*>/i);
assert.ok(bodyTag, 'body tag exists');
const bodyClass = bodyTag[0].match(/\bclass="([^"]*)"/i);
assert.ok(bodyClass, 'body has a class attribute');
assert.ok(bodyClass[1].split(/\s+/).includes('openmicmap-mode'), 'body class includes openmicmap-mode');

assert.ok(/\bdefer\b/.test(scriptTagForSrc(html, 'supabase-js')), 'supabase-js script has defer');
assert.ok(/\bdefer\b/.test(scriptTagForSrc(html, '/analytics.js')), 'analytics.js script has defer');
assert.ok(/\bdefer\b/.test(scriptTagForSrc(html, 'app.js')), 'app.js script has defer');
assert.ok(!/\bdefer\b/.test(scriptTagForSrc(html, 'cdn.tailwindcss.com')), 'tailwind script has no defer');

['jsonld', 'list', 'browse'].forEach((name) => {
  assert.equal(countMatches(html, `<!-- seo:${name}:start -->`), 1, `seo:${name}:start appears once`);
  assert.equal(countMatches(html, `<!-- seo:${name}:end -->`), 1, `seo:${name}:end appears once`);
});

assert.ok(!css.includes('.lineup-poster h1'), 'style.css has no .lineup-poster h1 selector');

console.log('test_seo_home_html.js passed');
