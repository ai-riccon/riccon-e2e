'use strict';

/**
 * AC-1 dogfood seed 的最小纯函数库（FR-001）。
 */

/**
 * 生成问候语。
 * @param {string} [name] 名称；空白时回退 world。
 * @returns {string}
 */
function greet(name) {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  return `Hello, ${trimmed || 'world'}!`;
}

/**
 * 两数求和。
 * @param {number} a
 * @param {number} b
 * @returns {number}
 * @throws {TypeError} 任一输入非有限数。
 */
function add(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError('add() expects finite numbers');
  }
  return a + b;
}

module.exports = { greet, add };
