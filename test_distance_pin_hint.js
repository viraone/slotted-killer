const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, 'app.js'), 'utf8');

function extractFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`Could not find function ${name} in app.js`);
  let depth = 0;
  let i = source.indexOf('{', start);
  for (; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Unbalanced braces for function ${name}`);
}

function loadContext(extra) {
  const context = Object.assign({}, extra);
  vm.createContext(context);
  ['hasSeenDistancePinHint', 'markDistancePinHintSeen'].forEach((name) => {
    vm.runInContext(extractFunction(name), context);
  });
  return context;
}

// fresh store -> hasSeenDistancePinHint() === false
{
  const store = new Map();
  const context = loadContext({
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => { store.set(key, String(value)); }
    }
  });
  assert.equal(context.hasSeenDistancePinHint(), false);
}

// after markDistancePinHintSeen() -> true
{
  const store = new Map();
  const context = loadContext({
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => { store.set(key, String(value)); }
    }
  });
  context.markDistancePinHintSeen();
  assert.equal(context.hasSeenDistancePinHint(), true);
}

// store whose getItem and setItem throw -> hasSeenDistancePinHint() === false
// and markDistancePinHintSeen() does not throw
{
  const context = loadContext({
    localStorage: {
      getItem: () => { throw new Error('boom'); },
      setItem: () => { throw new Error('boom'); }
    }
  });
  assert.equal(context.hasSeenDistancePinHint(), false);
  assert.doesNotThrow(() => context.markDistancePinHintSeen());
}

// no localStorage in context at all -> false, and mark does not throw
{
  const context = loadContext({});
  assert.equal(context.hasSeenDistancePinHint(), false);
  assert.doesNotThrow(() => context.markDistancePinHintSeen());
}

console.log('test_distance_pin_hint.js passed');
