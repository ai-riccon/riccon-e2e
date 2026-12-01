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

/**
 * 把文本转换为 URL/文件名友好的 slug（FR-004a）。
 *
 * 归一化严格按以下顺序执行，不可交换：
 * 1. `toLowerCase()`：转小写（`ABC` → `abc`）；
 * 2. `trim()`：去除首尾空白（空格/制表/换行，`String.prototype.trim` 语义）；
 * 3. 非 `[a-z0-9]` 字符的连续段折叠为单个 `-`；
 * 4. 去除结果首尾的 `-`。
 *
 * Unicode 口径（FR-004c）：不做 NFKD 归一、不去重音、不做拼音/音译；
 * 中文、`é`、emoji、全角字符等非 `[a-z0-9]` 字符一律视为分隔符。
 * 因此 `'Héllo 世界'` → `'h-llo'`、`'中文'` → `''`，这是预期行为而非缺陷。
 *
 * @param {string} text 待转换文本。
 * @returns {string} 仅含小写字母/数字与单连字符的 slug；无有效字符时为 `''`。
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = { greet, add, slugify };
