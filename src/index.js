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
 * 空值与类型契约（FR-004b）：`null`/`undefined`/空串返回 `''`；
 * 其余任何非字符串输入（number/boolean/object/array/symbol/bigint/function）
 * 一律抛出 `TypeError('slugify() expects a string')`，不做隐式 `String()` 强转。
 * 判定使用 `== null` 与 `typeof`，不使用真值判断，故 `0`/`false` 抛错而 `''` 合法。
 *
 * @param {string|null|undefined} text 待转换文本；省略等价于 `undefined`。
 * @returns {string} 仅含小写字母/数字与单连字符的 slug；无有效字符时为 `''`。
 * @throws {TypeError} 输入非空值且 `typeof text !== 'string'`，消息固定为
 *   `slugify() expects a string`。
 */
function slugify(text) {
  if (text == null) {
    return '';
  }
  if (typeof text !== 'string') {
    throw new TypeError('slugify() expects a string');
  }
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = { greet, add, slugify };
