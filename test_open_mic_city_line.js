const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, 'app.js'), 'utf8');

function extractFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`Could not find function ${name} in app.js`);
  let depth = 0;
  const bodyStart = source.indexOf(') {', start) + 2;
  let i = bodyStart;
  for (; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Unbalanced braces for function ${name}`);
}

function makeElement(tagName) {
  const attributes = new Map();
  const element = {
    tagName,
    className: '',
    innerHTML: '',
    textContent: '',
    type: '',
    children: [],
    handlers: {},
    append(...nodes) {
      nodes.forEach((node) => element.children.push(node));
    },
    setAttribute(key, value) {
      attributes.set(key, String(value));
    },
    getAttribute(key) {
      return attributes.has(key) ? attributes.get(key) : null;
    },
    addEventListener(type, fn) {
      element.handlers[type] = fn;
    },
    classList: {
      add(cls) {
        const parts = element.className ? element.className.split(' ') : [];
        if (!parts.includes(cls)) {
          parts.push(cls);
          element.className = parts.join(' ');
        }
      },
      contains(cls) {
        return element.className.split(' ').includes(cls);
      }
    }
  };
  return element;
}

function loadContext(extra) {
  const context = Object.assign({}, extra);
  context.document = {
    createElement: (tag) => makeElement(tag)
  };
  vm.createContext(context);
  vm.runInContext(extractFunction('createOpenMicCityLine'), context);
  return context;
}

// Case 1: no options
{
  const context = loadContext({
    userOpenMicLocation: null,
    hasSeenDistancePinHint: () => false,
    toggleOpenMicDistance: () => {}
  });
  const cityLine = context.createOpenMicCityLine('Seattle', 6.4);
  assert.equal(cityLine.className, 'open-mic-city');
  assert.ok(!cityLine.children.some((child) => child.className.includes('open-mic-city__pin')));
  assert.ok(cityLine.innerHTML.startsWith('<svg'));
}

// Case 2: pinAsButton true, userOpenMicLocation null, hint not seen
{
  let toggleCount = 0;
  const context = loadContext({
    userOpenMicLocation: null,
    hasSeenDistancePinHint: () => false,
    toggleOpenMicDistance: () => { toggleCount += 1; }
  });
  const cityLine = context.createOpenMicCityLine('Seattle', 6.4, 'p', { pinAsButton: true });
  assert.ok(cityLine.className.includes('open-mic-city--button'));
  const pin = cityLine.children[0];
  assert.ok(pin.className.includes('open-mic-city__pin'));
  assert.ok(pin.className.includes('open-mic-city__pin--pulse'));
  assert.equal(pin.getAttribute('aria-label'), 'Show distance');
  const hint = cityLine.children[cityLine.children.length - 1];
  assert.equal(hint.className, 'open-mic-city__hint');
  assert.equal(hint.textContent, 'Tap for distance');
  let stopped = false;
  pin.handlers.click({ stopPropagation() { stopped = true; } });
  assert.equal(stopped, true);
  assert.equal(toggleCount, 1);
}

// Case 3: pinAsButton true with userOpenMicLocation set
{
  const context = loadContext({
    userOpenMicLocation: { latitude: 47.6, longitude: -122.3 },
    hasSeenDistancePinHint: () => false,
    toggleOpenMicDistance: () => {}
  });
  const cityLine = context.createOpenMicCityLine('Seattle', 6.4, 'p', { pinAsButton: true });
  const pin = cityLine.children[0];
  assert.equal(pin.getAttribute('aria-label'), 'Hide distance');
  assert.ok(!pin.className.includes('open-mic-city__pin--pulse'));
  assert.ok(!cityLine.children.some((child) => child.className.includes('open-mic-city__hint')));
}

// Case 4: pinAsButton true, hint already seen, no location
{
  const context = loadContext({
    userOpenMicLocation: null,
    hasSeenDistancePinHint: () => true,
    toggleOpenMicDistance: () => {}
  });
  const cityLine = context.createOpenMicCityLine('Seattle', 6.4, 'p', { pinAsButton: true });
  const pin = cityLine.children[0];
  assert.ok(!pin.className.includes('open-mic-city__pin--pulse'));
  assert.ok(!cityLine.children.some((child) => child.className.includes('open-mic-city__hint')));
}

// Case 5: miles 6.4, no options
{
  const context = loadContext({
    userOpenMicLocation: null,
    hasSeenDistancePinHint: () => false,
    toggleOpenMicDistance: () => {}
  });
  const cityLine = context.createOpenMicCityLine('Seattle', 6.4);
  const milesLabel = cityLine.children.find((child) => child.className === 'open-mic-city__miles');
  assert.ok(milesLabel);
  assert.equal(milesLabel.textContent, '· 6 mi');
}

// Case 5b: miles null, no options
{
  const context = loadContext({
    userOpenMicLocation: null,
    hasSeenDistancePinHint: () => false,
    toggleOpenMicDistance: () => {}
  });
  const cityLine = context.createOpenMicCityLine('Seattle', null);
  assert.ok(!cityLine.children.some((child) => child.className === 'open-mic-city__miles'));
}

console.log('test_open_mic_city_line.js passed');
