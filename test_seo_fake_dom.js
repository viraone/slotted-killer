'use strict';

const assert = require('node:assert/strict');
const { createFakeDocument } = require('./scripts/seo/fake-dom.js');

const doc = createFakeDocument();

// createElement tag case
{
  const el = doc.createElement('DIV');
  assert.equal(el.outerHTML, '<div></div>');
}

// append with strings and nodes
{
  const el = doc.createElement('div');
  el.append('hello', doc.createElement('span'));
  assert.equal(el.childNodes.length, 2);
  assert.equal(el.childNodes[0].nodeType, 3);
  assert.equal(el.childNodes[0].data, 'hello');
  assert.equal(el.childNodes[1].nodeType, 1);
}

// append null/undefined ignored
{
  const el = doc.createElement('div');
  el.append(null, undefined, 'x');
  assert.equal(el.childNodes.length, 1);
  assert.equal(el.textContent, 'x');
}

// appendChild returns node
{
  const el = doc.createElement('div');
  const child = doc.createElement('span');
  const ret = el.appendChild(child);
  assert.equal(ret, child);
  assert.equal(el.childNodes.length, 1);
}

// prepend
{
  const el = doc.createElement('div');
  el.append('b');
  el.prepend('a');
  assert.equal(el.textContent, 'ab');
}

// replaceChildren
{
  const el = doc.createElement('div');
  el.append('old');
  el.replaceChildren('new');
  assert.equal(el.childNodes.length, 1);
  assert.equal(el.textContent, 'new');
}

// fragment append moves children
{
  const el = doc.createElement('div');
  const frag = doc.createDocumentFragment();
  frag.append('a', 'b');
  el.append(frag);
  assert.equal(el.childNodes.length, 2);
  assert.equal(el.textContent, 'ab');
  assert.equal(frag.childNodes.length, 0);
}

// children vs childNodes
{
  const el = doc.createElement('div');
  el.append('text', doc.createElement('span'));
  assert.equal(el.childNodes.length, 2);
  assert.equal(el.children.length, 1);
  assert.equal(el.childElementCount, 1);
}

// firstChild / lastChild
{
  const el = doc.createElement('div');
  assert.equal(el.firstChild, null);
  assert.equal(el.lastChild, null);
  el.append('a', 'b');
  assert.equal(el.firstChild.data, 'a');
  assert.equal(el.lastChild.data, 'b');
}

// className get/set
{
  const el = doc.createElement('div');
  el.className = 'a b';
  assert.equal(el.className, 'a b');
  assert.equal(el.classList.contains('a'), true);
  assert.equal(el.classList.contains('b'), true);
  assert.equal(el.classList.contains('c'), false);
}

// classList add/remove/toggle
{
  const el = doc.createElement('div');
  el.classList.add('x', 'y');
  assert.equal(el.className, 'x y');
  el.classList.remove('x');
  assert.equal(el.className, 'y');
  assert.equal(el.classList.toggle('y'), false);
  assert.equal(el.className, '');
  assert.equal(el.classList.toggle('y'), true);
  assert.equal(el.className, 'y');
  assert.equal(el.classList.toggle('z', true), true);
  assert.equal(el.classList.contains('z'), true);
  assert.equal(el.classList.toggle('z', false), false);
  assert.equal(el.classList.contains('z'), false);
}

// setAttribute / getAttribute / removeAttribute / hasAttribute / toggleAttribute
{
  const el = doc.createElement('div');
  el.setAttribute('data-x', '1');
  assert.equal(el.getAttribute('data-x'), '1');
  assert.equal(el.hasAttribute('data-x'), true);
  assert.equal(el.getAttribute('missing'), null);
  el.removeAttribute('data-x');
  assert.equal(el.hasAttribute('data-x'), false);
  assert.equal(el.toggleAttribute('foo'), true);
  assert.equal(el.hasAttribute('foo'), true);
  assert.equal(el.toggleAttribute('foo'), false);
  assert.equal(el.hasAttribute('foo'), false);
}

// reflected properties
{
  const el = doc.createElement('a');
  el.id = 'main';
  el.href = '/x';
  el.title = 'T';
  el.target = '_blank';
  el.rel = 'noopener';
  el.ariaLabel = 'label';
  el.tabIndex = 3;
  el.htmlFor = 'input1';
  assert.equal(el.getAttribute('id'), 'main');
  assert.equal(el.getAttribute('href'), '/x');
  assert.equal(el.getAttribute('title'), 'T');
  assert.equal(el.getAttribute('target'), '_blank');
  assert.equal(el.getAttribute('rel'), 'noopener');
  assert.equal(el.getAttribute('aria-label'), 'label');
  assert.equal(el.getAttribute('tabindex'), '3');
  assert.equal(el.getAttribute('for'), 'input1');
}

// boolean properties
{
  const el = doc.createElement('div');
  el.hidden = true;
  assert.equal(el.hasAttribute('hidden'), true);
  assert.equal(el.outerHTML, '<div hidden></div>');
  el.hidden = false;
  assert.equal(el.hasAttribute('hidden'), false);
  el.open = true;
  assert.equal(el.hasAttribute('open'), true);
  el.disabled = true;
  assert.equal(el.hasAttribute('disabled'), true);
}

// dataset
{
  const el = doc.createElement('div');
  el.dataset.micId = 'a';
  assert.equal(el.getAttribute('data-mic-id'), 'a');
  assert.equal(el.dataset.micId, 'a');
}

// style
{
  const el = doc.createElement('div');
  el.style.color = 'red';
  el.style.animationDelay = '1s';
  el.style.setProperty('--x', '1');
  assert.equal(el.outerHTML, '<div style="color: red; animation-delay: 1s; --x: 1"></div>');
}

// textContent get/set
{
  const el = doc.createElement('div');
  el.append('a', doc.createElement('span'), 'b');
  assert.equal(el.textContent, 'ab');
  el.textContent = 'new';
  assert.equal(el.childNodes.length, 1);
  assert.equal(el.textContent, 'new');
  el.textContent = null;
  assert.equal(el.childNodes.length, 0);
  assert.equal(el.textContent, '');
}

// innerHTML set/get and append after
{
  const el = doc.createElement('div');
  el.innerHTML = '<b>hi</b>';
  assert.equal(el.innerHTML, '<b>hi</b>');
  el.append('after');
  assert.equal(el.innerHTML, '<b>hi</b>after');
}

// outerHTML serialization with escaping
{
  const el = doc.createElement('div');
  el.setAttribute('title', 'a"b<c>d&e');
  el.append('<script>');
  assert.equal(el.outerHTML, '<div title="a&quot;b&lt;c&gt;d&amp;e">&lt;script&gt;</div>');
}

// void elements
{
  const img = doc.createElement('img');
  img.src = 'x.png';
  assert.equal(img.outerHTML, '<img src="x.png">');
  const br = doc.createElement('br');
  assert.equal(br.outerHTML, '<br>');
}

// createElementNS
{
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1 1');
  assert.equal(svg.outerHTML, '<svg viewBox="0 0 1 1"></svg>');
}

// addEventListener / removeEventListener do nothing
{
  const el = doc.createElement('div');
  el.addEventListener('click', () => {});
  el.removeEventListener('click', () => {});
}

// querySelector / querySelectorAll
{
  const el = doc.createElement('div');
  assert.equal(el.querySelector('span'), null);
  assert.deepEqual(el.querySelectorAll('span'), []);
}

console.log('test_seo_fake_dom: all assertions passed');
