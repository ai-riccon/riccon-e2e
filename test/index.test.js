'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { greet, add, slugify } = require('../src/index.js');

test('add returns the sum for finite numbers', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(-1.5, 0.5), -1);
});

test('add rejects non-finite input with TypeError', () => {
  assert.throws(() => add('2', 3), TypeError);
  assert.throws(() => add(2, NaN), TypeError);
});

test('greet uses the provided name', () => {
  assert.equal(greet('riccon'), 'Hello, riccon!');
});

test('greet falls back to world for blank names', () => {
  assert.equal(greet(''), 'Hello, world!');
  assert.equal(greet('   '), 'Hello, world!');
  assert.equal(greet(), 'Hello, world!');
});

test('slugify normalizes case and folds punctuation', () => {
  assert.equal(slugify('Hello, World!'), 'hello-world');
  assert.equal(slugify('ABC 123'), 'abc-123');
});

test('slugify trims surrounding whitespace and folds symbol runs', () => {
  assert.equal(slugify('  Foo---Bar__baz  '), 'foo-bar-baz');
});

test('slugify collapses consecutive symbols and trims edge symbols', () => {
  assert.equal(slugify('a--b'), 'a-b');
  assert.equal(slugify('a___b'), 'a-b');
  assert.equal(slugify('--abc--'), 'abc');
});

test('slugify returns empty string for symbol-only, blank, and non-ASCII input', () => {
  assert.equal(slugify('---'), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('a😀b'), 'a-b');
  assert.equal(slugify('Héllo 世界'), 'h-llo');
  assert.equal(slugify('中文'), '');
});

test('slugify returns empty string for null, undefined, and empty string', () => {
  assert.equal(slugify(null), '');
  assert.equal(slugify(undefined), '');
  assert.equal(slugify(''), '');
});

test('slugify rejects non-string input with the fixed TypeError', () => {
  const expected = { name: 'TypeError', message: 'slugify() expects a string' };
  for (const bad of [123, true, {}, [], Symbol('x'), 10n, () => {}]) {
    assert.throws(() => slugify(bad), expected);
  }
  assert.throws(() => slugify(123), TypeError);
});

test('module exports exactly add, greet, and slugify', () => {
  assert.deepEqual(Object.keys(require('../src/index.js')).sort(), ['add', 'greet', 'slugify']);
});

test('greet and add keep their existing behavior', () => {
  assert.equal(greet('riccon'), 'Hello, riccon!');
  assert.equal(greet('   '), 'Hello, world!');
  assert.equal(add(2, 3), 5);
  assert.throws(() => add('2', 3), TypeError);
  assert.throws(() => add(2, NaN), TypeError);
});

test('slugify is idempotent on its own output', () => {
  assert.equal(slugify(slugify('Hello, World!')), 'hello-world');
  assert.equal(slugify('already-a-slug'), 'already-a-slug');
});
