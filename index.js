/**
 * @import {Node, Position} from 'unist'
 * @import {SelectState} from './lib/types.js'
 */

/**
 * @typedef {Record<string, unknown> & {type: string, position?: Position | undefined}} NodeLike
 *   Node-like value.
 *
 *   Any object with a `type` field,
 *   which is useful for nodes from syntax trees that are not registered with
 *   `@types/unist`.
 *
 *   To do: next major: do not expose this type.
 */

import {parse} from './lib/parse.js'
import {parent} from './lib/util.js'
import {walk} from './lib/walk.js'

/**
 * Check that the given `node` matches `selector`.
 *
 * This only checks the node itself,
 * not the surrounding tree.
 * Thus,
 * nesting in selectors is not supported
 * (`paragraph strong`, `paragraph > strong`),
 * neither are selectors like `:first-child`,
 * etc.
 *
 * @param {string} selector
 *   CSS selector (such as `heading` or `link, linkReference`).
 * @param {Node | NodeLike | null | undefined} [node]
 *   Node that might match `selector`.
 * @returns {boolean}
 *   Whether `node` matches `selector`.
 */
export function matches(selector, node) {
  const state = createState(selector, node)
  state.one = true
  state.shallow = true
  walk(state, node || undefined)
  return state.results.length > 0
}

/**
 * Select the first node that matches `selector` in the given `tree`.
 *
 * Searches the tree in *preorder*.
 *
 * @param {string} selector
 *   CSS selector (such as `heading` or `link, linkReference`).
 * @param {Node | NodeLike | null | undefined} [tree]
 *   Tree to search.
 * @returns {Node | undefined}
 *   First node in `tree` that matches `selector`.
 *
 *   This could be `tree` itself.
 *   `undefined` if nothing is found.
 */
export function select(selector, tree) {
  const state = createState(selector, tree)
  state.one = true
  walk(state, tree || undefined)
  return state.results[0]
}

/**
 * Select all nodes that match `selector` in the given `tree`.
 *
 * Searches the tree in *preorder*.
 *
 * @param {string} selector
 *   CSS selector (such as `heading` or `link, linkReference`).
 * @param {Node | NodeLike | null | undefined} [tree]
 *   Tree to search.
 * @returns {Array<Node>}
 *   Nodes in `tree` that match `selector`.
 *
 *   This could include `tree` itself.
 */
export function selectAll(selector, tree) {
  const state = createState(selector, tree)
  walk(state, tree || undefined)
  return state.results
}

/**
 * Create state.
 *
 * @param {string} selector
 *   Selector to parse.
 * @param {Node | null | undefined} tree
 *   Tree to search.
 * @returns {SelectState}
 *   State.
 */
function createState(selector, tree) {
  return {
    // State of the query.
    rootQuery: parse(selector),
    results: [],
    scopeNodes: tree
      ? parent(tree) &&
        // Root in nlcst.
        (tree.type === 'RootNode' || tree.type === 'root')
        ? tree.children
        : [tree]
      : [],
    one: false,
    shallow: false,
    found: false,
    // State in the tree.
    typeIndex: undefined,
    nodeIndex: undefined,
    typeCount: undefined,
    nodeCount: undefined
  }
}
