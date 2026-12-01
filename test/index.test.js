'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { greet, add } = require('../src/index.js');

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
