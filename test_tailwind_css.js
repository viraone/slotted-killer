'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { cssVersion, stampCssVersion, build } = require('./scripts/build-css.js');

// cssVersion edge cases
assert.equal(cssVersion(''), 'e3b0c442');
assert.equal(cssVersion('body{color:red}'), cssVersion('body{color:red}'));
assert.notEqual(cssVersion('a'), cssVersion('b'));
assert.match(cssVersion('anything'), /^[0-9a-f]{8}$/);

// stampCssVersion edge cases
const linkHtml = '<link rel="stylesheet" href="/tailwind.css?v=00000000">';
const stamped = stampCssVersion(linkHtml, 'abcdef12');
assert.equal(stamped, '<link rel="stylesheet" href="/tailwind.css?v=abcdef12">');
assert.equal(stampCssVersion(stamped, 'abcdef12'), stamped);

assert.throws(
  () => stampCssVersion('<p>no link</p>', 'abcdef12'),
  /tailwind\.css link not found in index\.html/
);
assert.throws(
  () => stampCssVersion(linkHtml + linkHtml, 'abcdef12'),
  /more than one tailwind\.css link in index\.html/
);
assert.throws(
  () => stampCssVersion(linkHtml, 'XYZ'),
  /version must be 8 hex characters/
);
assert.throws(
  () => stampCssVersion(linkHtml, 'ABCDEF12'),
  /version must be 8 hex characters/
);

// build() with a temporary folder and a fake run
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tailwind-css-test-'));
try {
  const fakeHtml = '<html><head><link rel="stylesheet" href="/tailwind.css?v=00000000"></head><body></body></html>';
  fs.writeFileSync(path.join(tmpDir, 'index.html'), fakeHtml, 'utf8');

  const fakeCss = 'body{color:red}';
  const fakeRun = (root) => {
    fs.writeFileSync(path.join(root, 'tailwind.css'), fakeCss, 'utf8');
  };

  const result1 = build({ root: tmpDir, run: fakeRun });
  assert.equal(result1.htmlChanged, true);
  assert.equal(result1.version, cssVersion(fakeCss));
  assert.equal(result1.bytes, Buffer.byteLength(fakeCss));

  const htmlAfter = fs.readFileSync(path.join(tmpDir, 'index.html'), 'utf8');
  assert.ok(htmlAfter.includes(`v=${result1.version}`), 'index.html on disk holds the new version');

  const result2 = build({ root: tmpDir, run: fakeRun });
  assert.equal(result2.htmlChanged, false);
  assert.equal(result2.version, result1.version);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// Repository state checks (read-only)
const repoRoot = __dirname;
const repoCssPath = path.join(repoRoot, 'tailwind.css');
const repoHtmlPath = path.join(repoRoot, 'index.html');

assert.ok(fs.existsSync(repoCssPath), 'tailwind.css exists');
const repoCss = fs.readFileSync(repoCssPath, 'utf8');
assert.ok(repoCss.includes('.field'), 'tailwind.css includes .field');
assert.ok(repoCss.includes('.bg-zinc-950'), 'tailwind.css includes .bg-zinc-950');

const repoHtml = fs.readFileSync(repoHtmlPath, 'utf8');
const linkMatch = /<link rel="stylesheet" href="\/tailwind\.css\?v=([0-9a-f]{8})">/.exec(repoHtml);
assert.ok(linkMatch, 'index.html has a tailwind.css link with a version');
const htmlVersion = linkMatch[1];
const cssHash = cssVersion(repoCss);
assert.equal(
  htmlVersion,
  cssHash,
  'tailwind.css changed without restamping: run node scripts/build-css.js'
);

const inputCssPath = path.join(__dirname, 'tailwind.input.css');
const inputCss = fs.readFileSync(inputCssPath, 'utf8');
assert.match(inputCss, /#openMicListUpdateLine\[hidden\]\s*\{[^}]*visibility:\s*hidden;[^}]*\}/);
const ruleMatch = /#openMicListUpdateLine\[hidden\]\s*\{([^}]*)\}/.exec(inputCss);
assert.ok(ruleMatch, 'rule block found');
const ruleBody = ruleMatch[1];
assert.match(ruleBody, /display:\s*block;/);
assert.match(ruleBody, /min-height:\s*1rem;/);

const panelRuleMatch = /\.grid:has\(#openMicMapList > \.seo-list\) > #openMicTonightPanel\s*\{([^}]*)\}/.exec(inputCss);
assert.ok(panelRuleMatch, 'panel rule block found');
const panelRuleBody = panelRuleMatch[1];
assert.match(panelRuleBody, /visibility:\s*hidden;/);

console.log('test_tailwind_css: all assertions passed');
