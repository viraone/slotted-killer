const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8');

function extractFunction(name) {
  const marker = `function ${name}(`;
  const start = source.indexOf(marker);
  if (start === -1) throw new Error(`Could not find function ${name}`);
  let depth = 0;
  let i = source.indexOf('{', start);
  const braceStart = i;
  for (; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  return source.slice(start, i + 1);
}

const showCoffeeLinkSrc = extractFunction('showCoffeeLink');
const setActiveOpenMicSrc = extractFunction('setActiveOpenMic');

// Minimal fake DOM
class FakeElement {
  constructor(tag, id, className) {
    this.tagName = tag;
    this.id = id || '';
    this.className = className || '';
    this.children = [];
    this.parentNode = null;
    this._classList = new Set(this.className ? this.className.split(/\s+/).filter(Boolean) : []);
  }

  get classList() {
    const self = this;
    return {
      add(...names) { names.forEach((n) => self._classList.add(n)); },
      remove(...names) { names.forEach((n) => self._classList.delete(n)); },
      toggle(name, force) {
        if (force === undefined) {
          if (self._classList.has(name)) self._classList.delete(name);
          else self._classList.add(name);
        } else if (force) {
          self._classList.add(name);
        } else {
          self._classList.delete(name);
        }
      },
      contains(name) { return self._classList.has(name); }
    };
  }

  append(...nodes) {
    nodes.forEach((node) => {
      if (node instanceof FakeDocumentFragment) {
        node.children.forEach((child) => {
          child.parentNode = this;
          this.children.push(child);
        });
      } else if (node && node.parentNode !== undefined) {
        node.parentNode = this;
        this.children.push(node);
      }
    });
  }

  remove() {
    if (this.parentNode) {
      const idx = this.parentNode.children.indexOf(this);
      if (idx !== -1) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    }
  }

  querySelector(selector) {
    const results = this.querySelectorAll(selector);
    return results.length > 0 ? results[0] : null;
  }

  querySelectorAll(selector) {
    const results = [];
    const matchesSelector = (el, sel) => {
      if (sel.startsWith('.')) {
        const cls = sel.slice(1);
        return el._classList.has(cls);
      }
      if (sel.startsWith('#')) {
        return el.id === sel.slice(1);
      }
      return el.tagName === sel;
    };
    const walk = (el) => {
      el.children.forEach((child) => {
        if (matchesSelector(child, selector)) results.push(child);
        walk(child);
      });
    };
    walk(this);
    return results;
  }
}

class FakeDocumentFragment {
  constructor() {
    this.children = [];
  }
  cloneNode() {
    const clone = new FakeDocumentFragment();
    clone.children = this.children.map((c) => {
      const el = new FakeElement(c.tagName, c.id, c.className);
      return el;
    });
    return clone;
  }
}

class FakeTemplate {
  constructor() {
    this.content = new FakeDocumentFragment();
  }
}

function buildFakeDocument() {
  const body = new FakeElement('body');
  const template = new FakeTemplate();
  // Put a placeholder element inside the template content so cloneNode produces something
  const placeholder = new FakeElement('span', '', 'open-mic-coffee');
  template.content.children.push(placeholder);

  const elements = new Map();
  elements.set('openMicCoffeeTemplate', template);

  const doc = {
    getElementById(id) {
      return elements.get(id) || null;
    },
    querySelectorAll(selector) {
      return body.querySelectorAll(selector);
    },
    createElement(tag) {
      return new FakeElement(tag);
    },
    body
  };

  return { doc, body, elements, template };
}

function runTest(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

runTest('setActiveOpenMic adds exactly one .open-mic-coffee element inside card a', () => {
  const { doc, body, elements } = buildFakeDocument();
  const cardA = new FakeElement('article', 'open-mic-card-a');
  cardA._classList.add('open-mic-card');
  body.append(cardA);
  elements.set('open-mic-card-a', cardA);

  const context = {
    document: doc,
    activeOpenMicId: null,
    refreshOpenMicActiveHighlight: () => {},
    showCoffeeLink: null,
    setActiveOpenMic: null
  };

  vm.createContext(context);
  vm.runInContext(showCoffeeLinkSrc, context);
  vm.runInContext(setActiveOpenMicSrc, context);

  context.setActiveOpenMic('a');

  const coffeeElements = cardA.querySelectorAll('.open-mic-coffee');
  assert.equal(coffeeElements.length, 1, 'Expected exactly one .open-mic-coffee in card a');
});

runTest('calling setActiveOpenMic again for a keeps the very same element object', () => {
  const { doc, body, elements } = buildFakeDocument();
  const cardA = new FakeElement('article', 'open-mic-card-a');
  cardA._classList.add('open-mic-card');
  body.append(cardA);
  elements.set('open-mic-card-a', cardA);

  const context = {
    document: doc,
    activeOpenMicId: null,
    refreshOpenMicActiveHighlight: () => {},
    showCoffeeLink: null,
    setActiveOpenMic: null
  };

  vm.createContext(context);
  vm.runInContext(showCoffeeLinkSrc, context);
  vm.runInContext(setActiveOpenMicSrc, context);

  context.setActiveOpenMic('a');
  const first = cardA.querySelectorAll('.open-mic-coffee')[0];
  assert.ok(first, 'First call should produce an element');

  context.setActiveOpenMic('a');
  const second = cardA.querySelectorAll('.open-mic-coffee')[0];
  assert.equal(first, second, 'Second call should keep the same element object');
});

runTest('setActiveOpenMic(b) moves it: card b has one, card a has none', () => {
  const { doc, body, elements } = buildFakeDocument();
  const cardA = new FakeElement('article', 'open-mic-card-a');
  cardA._classList.add('open-mic-card');
  body.append(cardA);
  elements.set('open-mic-card-a', cardA);

  const cardB = new FakeElement('article', 'open-mic-card-b');
  cardB._classList.add('open-mic-card');
  body.append(cardB);
  elements.set('open-mic-card-b', cardB);

  const context = {
    document: doc,
    activeOpenMicId: null,
    refreshOpenMicActiveHighlight: () => {},
    showCoffeeLink: null,
    setActiveOpenMic: null
  };

  vm.createContext(context);
  vm.runInContext(showCoffeeLinkSrc, context);
  vm.runInContext(setActiveOpenMicSrc, context);

  context.setActiveOpenMic('a');
  assert.equal(cardA.querySelectorAll('.open-mic-coffee').length, 1);
  assert.equal(cardB.querySelectorAll('.open-mic-coffee').length, 0);

  context.setActiveOpenMic('b');
  assert.equal(cardB.querySelectorAll('.open-mic-coffee').length, 1, 'Card b should have one coffee element');
  assert.equal(cardA.querySelectorAll('.open-mic-coffee').length, 0, 'Card a should have no coffee element');
});

runTest('no #openMicCoffeeTemplate -> no throw, nothing added', () => {
  const { doc, body, elements } = buildFakeDocument();
  // Remove the template
  elements.delete('openMicCoffeeTemplate');

  const cardA = new FakeElement('article', 'open-mic-card-a');
  cardA._classList.add('open-mic-card');
  body.append(cardA);
  elements.set('open-mic-card-a', cardA);

  const context = {
    document: doc,
    activeOpenMicId: null,
    refreshOpenMicActiveHighlight: () => {},
    showCoffeeLink: null,
    setActiveOpenMic: null
  };

  vm.createContext(context);
  vm.runInContext(showCoffeeLinkSrc, context);
  vm.runInContext(setActiveOpenMicSrc, context);

  // Should not throw
  context.setActiveOpenMic('a');
  assert.equal(cardA.querySelectorAll('.open-mic-coffee').length, 0, 'No coffee element should be added without template');
});

runTest('unknown id -> no throw, nothing added', () => {
  const { doc, body, elements } = buildFakeDocument();

  const context = {
    document: doc,
    activeOpenMicId: null,
    refreshOpenMicActiveHighlight: () => {},
    showCoffeeLink: null,
    setActiveOpenMic: null
  };

  vm.createContext(context);
  vm.runInContext(showCoffeeLinkSrc, context);
  vm.runInContext(setActiveOpenMicSrc, context);

  // Should not throw for unknown id
  context.setActiveOpenMic('nonexistent');
  // Nothing to assert beyond no throw
});

runTest('app.js contains exactly two occurrences of "showCoffeeLink("', () => {
  const occurrences = (source.match(/showCoffeeLink\(/g) || []).length;
  assert.equal(occurrences, 2, `Expected exactly 2 occurrences of "showCoffeeLink(", found ${occurrences}`);
});

console.log('test_coffee_link: all assertions passed');
