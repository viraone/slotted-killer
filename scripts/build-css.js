'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const TAILWIND_VERSION = '3.4.17';

function cssVersion(cssText) {
  const hash = crypto.createHash('sha256').update(cssText, 'utf8').digest('hex');
  return hash.slice(0, 8).toLowerCase();
}

function stampCssVersion(html, version) {
  if (!/^[0-9a-f]{8}$/.test(version)) {
    throw new Error('version must be 8 hex characters');
  }
  const pattern = /(<link rel="stylesheet" href="\/tailwind\.css\?v=)[0-9a-f]{8}(">)/g;
  const matches = Array.from(html.matchAll(pattern));
  if (matches.length === 0) {
    throw new Error('tailwind.css link not found in index.html');
  }
  if (matches.length > 1) {
    throw new Error('more than one tailwind.css link in index.html');
  }
  return html.replace(pattern, `$1${version}$2`);
}

function resolveNpx() {
  const candidate = path.join(path.dirname(process.execPath), 'npx');
  if (fs.existsSync(candidate)) {
    return candidate;
  }
  return 'npx';
}

function runTailwind(root) {
  const npx = resolveNpx();
  execFileSync(
    npx,
    [
      '--yes',
      `tailwindcss@${TAILWIND_VERSION}`,
      '-c',
      'tailwind.config.js',
      '-i',
      'tailwind.input.css',
      '-o',
      'tailwind.css',
      '--minify'
    ],
    {
      cwd: root,
      stdio: ['ignore', 'inherit', 'inherit']
    }
  );
}

function build(options) {
  const opts = options || {};
  const root = opts.root || path.join(__dirname, '..');
  const run = opts.run || runTailwind;

  run(root);

  const css = fs.readFileSync(path.join(root, 'tailwind.css'), 'utf8');
  const version = cssVersion(css);

  const htmlPath = path.join(root, 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const stamped = stampCssVersion(html, version);

  const htmlChanged = stamped !== html;
  if (htmlChanged) {
    fs.writeFileSync(htmlPath, stamped, 'utf8');
  }

  return {
    version,
    bytes: Buffer.byteLength(css),
    htmlChanged
  };
}

if (require.main === module) {
  try {
    const result = build();
    console.log(`Built tailwind.css (${result.bytes} bytes), version ${result.version}`);
    if (result.htmlChanged) {
      console.log(`index.html now points to tailwind.css?v=${result.version}`);
    }
  } catch (error) {
    console.error(error && error.message ? error.message : String(error));
    process.exit(1);
  }
}

module.exports = {
  TAILWIND_VERSION,
  cssVersion,
  stampCssVersion,
  runTailwind,
  build
};
