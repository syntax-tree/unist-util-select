/**
 * @import {Node, Parent} from 'unist'
 */

import {unreachable} from 'devlop'

/**
 * TypeScript helper to check if something is indexable (any object is
 * indexable in JavaScript).
 *
 * @param {unknown} value
 *   Thing to check.
 * @returns {asserts value is Record<string, unknown>}
 *   Nothing.
 * @throws {Error}
 *   When `value` is not an object.
 */
export function indexable(value) {
  // Always called when something is an object, this is just for TS.
  /* c8 ignore next 3 */
  if (!value || typeof value !== 'object') {
    unreachable('Expected object')
  }
}

/**
 * Check whether a node is a parent.
 *
 * @param {Node} node
 *   Node.
 * @returns {node is Parent}
 *   Whether `node` is a parent.
 */
export function parent(node) {
  indexable(node)
  return Array.isArray(node.children)
}
