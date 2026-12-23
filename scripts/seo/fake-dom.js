'use strict';

const VOID_ELEMENTS = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);

const REFLECTED_PROPS = {
  id: 'id',
  href: 'href',
  type: 'type',
  title: 'title',
  src: 'src',
  alt: 'alt',
  target: 'target',
  rel: 'rel',
  name: 'name',
  value: 'value',
  ariaLabel: 'aria-label',
  tabIndex: 'tabindex',
  htmlFor: 'for'
};

const BOOLEAN_PROPS = ['hidden', 'open', 'disabled'];

function escapeText(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function camelToKebab(s) {
  return s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
}

function kebabToCamel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function serializeChildren(node) {
  let out = '';
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      out += escapeText(child.data);
    } else if (child.nodeType === 1) {
      out += child.outerHTML;
    } else if (child.nodeType === 11) {
      out += serializeChildren(child);
    } else if (child.nodeType === 4) {
      out += child.data;
    }
  }
  return out;
}

function serializeAttributes(el) {
  let out = '';
  for (const [name, value] of el._attrs) {
    if (value === true) {
      out += ' ' + name;
    } else {
      out += ' ' + name + '="' + escapeAttr(value) + '"';
    }
  }
  return out;
}

function decodeEntities(text) {
  return String(text).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
    const lower = entity.toLowerCase();
    if (lower === 'amp') return '&';
    if (lower === 'lt') return '<';
    if (lower === 'gt') return '>';
    if (lower === 'quot') return '"';
    if (lower === 'apos') return "'";
    if (lower === 'nbsp') return ' ';
    if (lower.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
    if (lower.startsWith('#')) return String.fromCodePoint(parseInt(entity.slice(1), 10));
    return match;
  });
}

function matchesSimpleSelector(el, selector) {
  if (!el || el.nodeType !== 1) return false;
  let rest = selector.trim();
  if (!rest) return false;
  const tagMatch = /^(?:[A-Za-z][A-Za-z0-9:_-]*|\*)/.exec(rest);
  if (tagMatch) {
    const tag = tagMatch[0];
    if (tag !== '*' && String(el.localName).toLowerCase() !== tag.toLowerCase()) return false;
    rest = rest.slice(tag.length);
  }
  while (rest.length) {
    if (rest[0] === '#') {
      const match = /^#([A-Za-z0-9:_-]+)/.exec(rest);
      if (!match) return false;
      if (el.getAttribute('id') !== match[1]) return false;
      rest = rest.slice(match[0].length);
    } else if (rest[0] === '.') {
      const match = /^\.([A-Za-z0-9:_-]+)/.exec(rest);
      if (!match) return false;
      if (!el.classList.contains(match[1])) return false;
      rest = rest.slice(match[0].length);
    } else if (rest[0] === '[') {
      const end = rest.indexOf(']');
      if (end === -1) return false;
      const inside = rest.slice(1, end).trim();
      const match = /^([^\s~|^$*!=]+)(?:\s*([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?$/.exec(inside);
      if (!match) return false;
      const attr = match[1];
      const op = match[2];
      const expected = match[3] !== undefined ? match[3] : match[4] !== undefined ? match[4] : match[5];
      if (!el.hasAttribute(attr)) return false;
      if (op === '=') {
        if (el.getAttribute(attr) !== expected) return false;
      } else if (op) {
        const actual = el.getAttribute(attr);
        if (op === '^=' && !actual.startsWith(expected)) return false;
        if (op === '$=' && !actual.endsWith(expected)) return false;
        if (op === '*=' && !actual.includes(expected)) return false;
        if (op === '~=' && !actual.split(/\s+/).includes(expected)) return false;
        if (op === '|=' && actual !== expected && !actual.startsWith(expected + '-')) return false;
      }
      rest = rest.slice(end + 1);
    } else {
      return false;
    }
  }
  return true;
}

function matchesSelector(el, selector) {
  return String(selector).split(',').some((group) => {
    const parts = group.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return false;
    if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
    let node = el.parentNode;
    for (let index = parts.length - 2; index >= 0; index -= 1) {
      while (node && !(node.nodeType === 1 && matchesSimpleSelector(node, parts[index]))) {
        node = node.parentNode;
      }
      if (!node) return false;
      node = node.parentNode;
    }
    return true;
  });
}

function collectMatches(root, selector, out) {
  for (const child of root.childNodes) {
    if (child.nodeType !== 1) continue;
    if (matchesSelector(child, selector)) out.push(child);
    collectMatches(child, selector, out);
  }
  return out;
}

function querySelectorAllIn(root, selector) {
  return collectMatches(root, selector, []);
}

function querySelectorIn(root, selector) {
  const matches = querySelectorAllIn(root, selector);
  return matches.length ? matches[0] : null;
}

function findById(root, id) {
  for (const child of root.childNodes) {
    if (child.nodeType !== 1) continue;
    if (child.getAttribute('id') === id) return child;
    const found = findById(child, id);
    if (found) return found;
  }
  return null;
}

function parseAttributes(text) {
  const attrs = [];
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match = pattern.exec(text);
  while (match) {
    const value = match[2] !== undefined
      ? match[2]
      : match[3] !== undefined
        ? match[3]
        : match[4] !== undefined
          ? match[4]
          : '';
    attrs.push([match[1], decodeEntities(value)]);
    match = pattern.exec(text);
  }
  return attrs;
}

function findTagEnd(html, start) {
  let quote = '';
  for (let index = start + 1; index < html.length; index += 1) {
    const ch = html[index];
    if (quote) {
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '>') return index;
  }
  return -1;
}

function parseHTMLInto(html, container) {
  const stack = [container];
  let index = 0;
  const appendToCurrent = (node) => {
    const parent = stack[stack.length - 1];
    if (parent.nodeType === 1 && parent._isTemplate) {
      parent._content.appendChild(node);
    } else {
      parent.appendChild(node);
    }
  };
  while (index < html.length) {
    const lt = html.indexOf('<', index);
    if (lt === -1) {
      if (index < html.length) appendToCurrent(new FakeTextNode(decodeEntities(html.slice(index))));
      break;
    }
    if (lt > index) appendToCurrent(new FakeTextNode(decodeEntities(html.slice(index, lt))));
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      index = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith('<!', lt) || html.startsWith('<?', lt)) {
      const end = html.indexOf('>', lt + 2);
      index = end === -1 ? html.length : end + 1;
      continue;
    }
    const end = findTagEnd(html, lt);
    if (end === -1) {
      appendToCurrent(new FakeTextNode(decodeEntities(html.slice(lt))));
      break;
    }
    const raw = html.slice(lt + 1, end);
    if (raw.startsWith('/')) {
      const closeName = raw.slice(1).trim().split(/\s+/)[0].toLowerCase();
      for (let stackIndex = stack.length - 1; stackIndex >= 1; stackIndex -= 1) {
        if (String(stack[stackIndex].localName).toLowerCase() === closeName) {
          stack.length = stackIndex;
          break;
        }
      }
      index = end + 1;
      continue;
    }
    const trimmed = raw.trimStart();
    const tagMatch = /^([A-Za-z][A-Za-z0-9:_-]*)/.exec(trimmed);
    if (!tagMatch) {
      appendToCurrent(new FakeTextNode('<'));
      index = lt + 1;
      continue;
    }
    const tagName = tagMatch[1];
    const selfClosing = /\/\s*$/.test(trimmed);
    const rest = trimmed.slice(tagName.length);
    const attrText = selfClosing ? rest.replace(/\/\s*$/, '') : rest;
    const el = new FakeElement(tagName, null);
    parseAttributes(attrText).forEach(([name, value]) => {
      const lower = name.toLowerCase();
      if (lower === 'class') {
        el.className = value;
      } else if (lower === 'style') {
        value.split(';').forEach((declaration) => {
          const colon = declaration.indexOf(':');
          if (colon > 0) el._setStyle(declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim());
        });
      } else {
        el.setAttribute(name, value);
      }
    });
    appendToCurrent(el);
    if (!selfClosing && !VOID_ELEMENTS.has(tagName.toLowerCase())) {
      stack.push(el);
    }
    index = end + 1;
  }
}

class FakeNode {
  constructor(nodeType) {
    this.nodeType = nodeType;
    this.childNodes = [];
    this.parentNode = null;
  }

  get firstChild() {
    return this.childNodes.length ? this.childNodes[0] : null;
  }

  get lastChild() {
    return this.childNodes.length ? this.childNodes[this.childNodes.length - 1] : null;
  }

  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }

  get childElementCount() {
    return this.children.length;
  }

  get firstElementChild() {
    return this.children.length ? this.children[0] : null;
  }

  get lastElementChild() {
    return this.children.length ? this.children[this.children.length - 1] : null;
  }

  get textContent() {
    let out = '';
    for (const child of this.childNodes) {
      if (child.nodeType === 3) {
        out += child.data;
      } else if (child.nodeType === 1 || child.nodeType === 11) {
        out += child.textContent;
      }
    }
    return out;
  }

  set textContent(value) {
    this.childNodes = [];
    if (value !== null && value !== undefined) {
      this.appendChild(new FakeTextNode(String(value)));
    }
  }

  appendChild(node) {
    if (node.nodeType === 11) {
      const kids = node.childNodes.slice();
      node.childNodes = [];
      for (const k of kids) {
        this.appendChild(k);
      }
      return node;
    }
    if (node.parentNode) {
      node.parentNode.removeChild(node);
    }
    node.parentNode = this;
    this.childNodes.push(node);
    return node;
  }

  insertBefore(node, referenceNode) {
    if (referenceNode === null || referenceNode === undefined) {
      return this.appendChild(node);
    }
    if (referenceNode.parentNode !== this) {
      throw new Error('insertBefore: reference node is not a child');
    }
    if (node.nodeType === 11) {
      const kids = node.childNodes.slice();
      node.childNodes = [];
      for (const kid of kids) {
        this.insertBefore(kid, referenceNode);
      }
      return node;
    }
    if (node.parentNode) node.parentNode.removeChild(node);
    const index = this.childNodes.indexOf(referenceNode);
    node.parentNode = this;
    this.childNodes.splice(index, 0, node);
    return node;
  }

  removeChild(node) {
    const idx = this.childNodes.indexOf(node);
    if (idx >= 0) {
      this.childNodes.splice(idx, 1);
      node.parentNode = null;
    }
    return node;
  }

  cloneNode(deep = false) {
    const clone = new FakeNode(this.nodeType);
    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }
    return clone;
  }

  append(...nodes) {
    for (const n of nodes) {
      if (n === null || n === undefined) {
        continue;
      }
      if (typeof n === 'string') {
        this.appendChild(new FakeTextNode(n));
      } else {
        this.appendChild(n);
      }
    }
  }

  prepend(...nodes) {
    const toAdd = [];
    for (const n of nodes) {
      if (n === null || n === undefined) {
        continue;
      }
      if (typeof n === 'string') {
        toAdd.push(new FakeTextNode(n));
      } else {
        toAdd.push(n);
      }
    }
    for (let i = toAdd.length - 1; i >= 0; i--) {
      const node = toAdd[i];
      if (node.nodeType === 11) {
        const kids = node.childNodes.slice();
        node.childNodes = [];
        for (let j = kids.length - 1; j >= 0; j--) {
          this.childNodes.unshift(kids[j]);
          kids[j].parentNode = this;
        }
      } else {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
        node.parentNode = this;
        this.childNodes.unshift(node);
      }
    }
  }

  replaceChildren(...nodes) {
    this.childNodes = [];
    this.append(...nodes);
  }

  addEventListener() {}

  removeEventListener() {}

  querySelector(selector) {
    return querySelectorIn(this, selector);
  }

  querySelectorAll(selector) {
    return querySelectorAllIn(this, selector);
  }
}

class FakeTextNode extends FakeNode {
  constructor(data) {
    super(3);
    this.data = data;
  }

  cloneNode() {
    return new FakeTextNode(this.data);
  }
}

class FakeRawHTML extends FakeNode {
  constructor(data) {
    super(4);
    this.data = data;
  }

  cloneNode() {
    return new FakeRawHTML(this.data);
  }
}

class FakeDocumentFragment extends FakeNode {
  constructor() {
    super(11);
  }

  cloneNode(deep = false) {
    const clone = new FakeDocumentFragment();
    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }
    return clone;
  }
}

class FakeElement extends FakeNode {
  constructor(tag, ns) {
    super(1);
    this.tagName = tag.toUpperCase();
    this.localName = tag;
    this.namespaceURI = ns || null;
    this._attrs = new Map();
    this._classList = new Set();
    this._style = {};
    this._styleOrder = [];
    this._rawHTML = null;
    this._isTemplate = String(tag).toLowerCase() === 'template';
    this._content = this._isTemplate ? new FakeDocumentFragment() : null;
  }

  get content() {
    return this._isTemplate ? this._content : undefined;
  }

  get className() {
    return Array.from(this._classList).join(' ');
  }

  set className(value) {
    this._classList = new Set(String(value).split(/\s+/).filter(Boolean));
  }

  get classList() {
    const self = this;
    return {
      add(...names) {
        for (const n of names) {
          self._classList.add(n);
        }
      },
      remove(...names) {
        for (const n of names) {
          self._classList.delete(n);
        }
      },
      toggle(name, force) {
        if (force === true) {
          self._classList.add(name);
          return true;
        }
        if (force === false) {
          self._classList.delete(name);
          return false;
        }
        if (self._classList.has(name)) {
          self._classList.delete(name);
          return false;
        }
        self._classList.add(name);
        return true;
      },
      contains(name) {
        return self._classList.has(name);
      }
    };
  }

  setAttribute(name, value) {
    this._attrs.set(name, String(value));
  }

  getAttribute(name) {
    if (this._attrs.has(name)) {
      const v = this._attrs.get(name);
      return v === true ? '' : v;
    }
    return null;
  }

  removeAttribute(name) {
    this._attrs.delete(name);
  }

  hasAttribute(name) {
    return this._attrs.has(name);
  }

  toggleAttribute(name, force) {
    if (force === true) {
      this._attrs.set(name, '');
      return true;
    }
    if (force === false) {
      this._attrs.delete(name);
      return false;
    }
    if (this._attrs.has(name)) {
      this._attrs.delete(name);
      return false;
    }
    this._attrs.set(name, '');
    return true;
  }

  get dataset() {
    const self = this;
    return new Proxy({}, {
      get(_, prop) {
        if (typeof prop !== 'string') {
          return undefined;
        }
        const attr = 'data-' + camelToKebab(prop);
        const v = self._attrs.get(attr);
        return v === undefined ? undefined : v;
      },
      set(_, prop, value) {
        if (typeof prop !== 'string') {
          return true;
        }
        const attr = 'data-' + camelToKebab(prop);
        self._attrs.set(attr, String(value));
        return true;
      },
      deleteProperty(_, prop) {
        if (typeof prop !== 'string') {
          return true;
        }
        const attr = 'data-' + camelToKebab(prop);
        self._attrs.delete(attr);
        return true;
      },
      has(_, prop) {
        if (typeof prop !== 'string') {
          return false;
        }
        const attr = 'data-' + camelToKebab(prop);
        return self._attrs.has(attr);
      }
    });
  }

  get style() {
    const self = this;
    return new Proxy({}, {
      get(_, prop) {
        if (prop === 'setProperty') {
          return (name, value) => {
            self._setStyle(name, value);
          };
        }
        if (prop === 'removeProperty') {
          return (name) => {
            self._removeStyle(name);
          };
        }
        if (typeof prop !== 'string') {
          return undefined;
        }
        const kebab = camelToKebab(prop);
        return self._style[kebab];
      },
      set(_, prop, value) {
        if (typeof prop !== 'string') {
          return true;
        }
        const kebab = camelToKebab(prop);
        self._setStyle(kebab, value);
        return true;
      }
    });
  }

  _setStyle(name, value) {
    if (value === '' || value === null || value === undefined) {
      this._removeStyle(name);
      return;
    }
    if (!(name in this._style)) {
      this._styleOrder.push(name);
    }
    this._style[name] = String(value);
  }

  _removeStyle(name) {
    if (name in this._style) {
      delete this._style[name];
      const idx = this._styleOrder.indexOf(name);
      if (idx >= 0) {
        this._styleOrder.splice(idx, 1);
      }
    }
  }

  _styleString() {
    const parts = [];
    for (const name of this._styleOrder) {
      parts.push(name + ': ' + this._style[name]);
    }
    return parts.join('; ');
  }

  get innerHTML() {
    if (this._isTemplate) return serializeChildren(this._content);
    return serializeChildren(this);
  }

  set innerHTML(value) {
    if (this._isTemplate) {
      this.childNodes = [];
      this._rawHTML = null;
      this._content = new FakeDocumentFragment();
      parseHTMLInto(String(value), this._content);
      return;
    }
    this.childNodes = [];
    this._rawHTML = String(value);
    this.appendChild(new FakeRawHTML(this._rawHTML));
  }

  cloneNode(deep = false) {
    const clone = new FakeElement(this.localName, this.namespaceURI);
    clone._attrs = new Map(this._attrs);
    clone._classList = new Set(this._classList);
    clone._style = { ...this._style };
    clone._styleOrder = this._styleOrder.slice();
    clone._rawHTML = this._rawHTML;
    if (this._isTemplate) {
      if (deep) {
        for (const child of this._content.childNodes) {
          clone._content.appendChild(child.cloneNode(true));
        }
      }
      return clone;
    }
    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }
    return clone;
  }

  get outerHTML() {
    const tag = this.namespaceURI ? this.localName : this.localName.toLowerCase();
    let attrs = serializeAttributes(this);
    const styleStr = this._styleString();
    if (styleStr) {
      attrs += ' style="' + escapeAttr(styleStr) + '"';
    }
    const cls = this.className;
    if (cls) {
      attrs += ' class="' + escapeAttr(cls) + '"';
    }
    const open = '<' + tag + attrs + '>';
    if (VOID_ELEMENTS.has(tag.toLowerCase())) {
      return open;
    }
    const inner = this._isTemplate ? serializeChildren(this._content) : serializeChildren(this);
    return open + inner + '</' + tag + '>';
  }
}

for (const [prop, attr] of Object.entries(REFLECTED_PROPS)) {
  Object.defineProperty(FakeElement.prototype, prop, {
    get() {
      const v = this._attrs.get(attr);
      return v === undefined ? '' : v;
    },
    set(value) {
      if (value === null || value === undefined) {
        this._attrs.delete(attr);
      } else {
        this._attrs.set(attr, String(value));
      }
    }
  });
}

for (const prop of BOOLEAN_PROPS) {
  Object.defineProperty(FakeElement.prototype, prop, {
    get() {
      return this._attrs.has(prop);
    },
    set(value) {
      if (value) {
        this._attrs.set(prop, true);
      } else {
        this._attrs.delete(prop);
      }
    }
  });
}

function createFakeDocument() {
  const documentElement = new FakeElement('html');
  const head = new FakeElement('head');
  const body = new FakeElement('body');
  documentElement.appendChild(head);
  documentElement.appendChild(body);
  return {
    documentElement,
    head,
    body,
    createElement(tag) {
      return new FakeElement(tag);
    },
    createElementNS(ns, tag) {
      return new FakeElement(tag, ns);
    },
    createTextNode(text) {
      return new FakeTextNode(String(text));
    },
    createDocumentFragment() {
      return new FakeDocumentFragment();
    },
    getElementById(id) {
      return findById(documentElement, String(id));
    },
    querySelector(selector) {
      const matches = querySelectorAllIn(documentElement, selector);
      return matches.length ? matches[0] : null;
    },
    querySelectorAll(selector) {
      return querySelectorAllIn(documentElement, selector);
    },
    getElementsByTagName(tag) {
      const selector = String(tag);
      return querySelectorAllIn(documentElement, selector);
    }
  };
}

module.exports = { createFakeDocument };
