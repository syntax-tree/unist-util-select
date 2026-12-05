/**
 * @import {AstPseudoClass} from 'css-selector-parser'
 * @import {Node, Parent} from 'unist'
 * @import {SelectState} from './types.js'
 */

import {ok as assert, unreachable} from 'devlop'
import fauxEsmNthCheck from 'nth-check'
import {zwitch} from 'zwitch'
import {parent} from './util.js'
import {walk} from './walk.js'

/** @type {import('nth-check').default} */
// @ts-expect-error: `nth-check` types are wrong.
const nthCheck = fauxEsmNthCheck.default || fauxEsmNthCheck

/** @type {(rule: AstPseudoClass, node: Node, index: number | undefined, parent: Parent | undefined, state: SelectState) => boolean} */
export const pseudo = zwitch('name', {
  // @ts-expect-error: always known.
  unknown: unknownPseudo,
  invalid: invalidPseudo,
  handlers: {
    is,
    blank: empty,
    empty,
    'first-child': firstChild,
    'first-of-type': firstOfType,
    has,
    'last-child': lastChild,
    'last-of-type': lastOfType,
    not,
    'nth-child': nthChild,
    'nth-last-child': nthLastChild,
    'nth-of-type': nthOfType,
    'nth-last-of-type': nthLastOfType,
    'only-child': onlyChild,
    'only-of-type': onlyOfType,
    root,
    scope
  }
})

/**
 * Check whether a node matches an `:empty` pseudo.
 *
 * @param {AstPseudoClass} _1
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function empty(_1, node) {
  return parent(node) ? node.children.length === 0 : !('value' in node)
}

/**
 * Check whether a node matches a `:first-child` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function firstChild(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return state.nodeIndex === 0 // Specifically `0`, not falsey.
}

/**
 * Check whether a node matches a `:first-of-type` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function firstOfType(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return state.typeIndex === 0
}

/**
 * Check whether a node `:has` further selectors.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @param {number | undefined} _1
 *   Index of node in parent.
 * @param {Parent | undefined} _2
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function has(query, node, _1, _2, state) {
  const {argument} = query

  /* c8 ignore next 3 -- never happens with our config */
  if (!argument || argument.type !== 'Selector') {
    unreachable('`:has` has selectors')
  }

  const fragment = {type: 'root', children: parent(node) ? node.children : []}
  /** @type {SelectState} */
  const childState = {
    ...state,
    // Not found yet.
    found: false,
    // Do walk deep.
    shallow: false,
    // One result is enough.
    one: true,
    scopeNodes: [node],
    results: [],
    rootQuery: argument
  }

  walk(childState, fragment)

  return childState.results.length > 0
}

/**
 * Check whether a node matches a `:last-child` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function lastChild(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return (
    typeof state.nodeCount === 'number' &&
    state.nodeIndex === state.nodeCount - 1
  )
}

/**
 * Check whether a node matches a `:last-of-type` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function lastOfType(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return (
    typeof state.typeCount === 'number' &&
    state.typeIndex === state.typeCount - 1
  )
}

/**
 * Check whether a node `:is` further selectors.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @param {number | undefined} _1
 *   Index of node in parent.
 * @param {Parent | undefined} _2
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function is(query, node, _1, _2, state) {
  const {argument} = query

  /* c8 ignore next 3 -- never happens with our config */
  if (!argument || argument.type !== 'Selector') {
    unreachable('`:is` has selectors')
  }

  /** @type {SelectState} */
  const childState = {
    ...state,
    // Not found yet.
    found: false,
    // Do walk deep.
    shallow: false,
    // One result is enough.
    one: true,
    scopeNodes: [node],
    results: [],
    rootQuery: argument
  }

  walk(childState, node)

  return childState.results[0] === node
}

/**
 * Check whether a node does `:not` match further selectors.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @param {number | undefined} index
 *   Index of node in parent.
 * @param {Parent | undefined} parent
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function not(query, node, index, parent, state) {
  return !is(query, node, index, parent, state)
}

/**
 * Check whether a node matches an `:nth-child` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function nthChild(query, _1, _2, _3, state) {
  const fn = getCachedNthCheck(query)
  assertDeep(state, query)
  return typeof state.nodeIndex === 'number' && fn(state.nodeIndex)
}

/**
 * Check whether a node matches an `:nth-last-child` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function nthLastChild(query, _1, _2, _3, state) {
  const fn = getCachedNthCheck(query)
  assertDeep(state, query)
  return (
    typeof state.nodeCount === 'number' &&
    typeof state.nodeIndex === 'number' &&
    fn(state.nodeCount - state.nodeIndex - 1)
  )
}

/**
 * Check whether a node matches a `:nth-last-of-type` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function nthLastOfType(query, _1, _2, _3, state) {
  const fn = getCachedNthCheck(query)
  assertDeep(state, query)
  return (
    typeof state.typeIndex === 'number' &&
    typeof state.typeCount === 'number' &&
    fn(state.typeCount - 1 - state.typeIndex)
  )
}

/**
 * Check whether a node matches an `:nth-of-type` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function nthOfType(query, _1, _2, _3, state) {
  const fn = getCachedNthCheck(query)
  assertDeep(state, query)
  return typeof state.typeIndex === 'number' && fn(state.typeIndex)
}

/**
 * Check whether a node matches an `:only-child` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function onlyChild(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return state.nodeCount === 1
}

/**
 * Check whether a node matches an `:only-of-type` pseudo.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @param {Node} _1
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function onlyOfType(query, _1, _2, _3, state) {
  assertDeep(state, query)
  return state.typeCount === 1
}

/**
 * Check whether a node matches a `:root` pseudo.
 *
 * @param {AstPseudoClass} _1
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} parent
 *   Parent of node.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function root(_1, node, _2, parent) {
  return node && !parent
}

/**
 * Check whether a node matches a `:scope` pseudo.
 *
 * @param {AstPseudoClass} _1
 *   Pseudo-class.
 * @param {Node} node
 *   Node.
 * @param {number | undefined} _2
 *   Index of node in parent.
 * @param {Parent | undefined} _3
 *   Parent of node.
 * @param {SelectState} state
 *   State.
 * @returns {boolean}
 *   Whether `node` matches.
 */
function scope(_1, node, _2, _3, state) {
  return node && state.scopeNodes.includes(node)
}

// Shouldn’t be called, parser gives correct data.
/* c8 ignore next 3 */
function invalidPseudo() {
  throw new Error('Invalid pseudo-selector')
}

/**
 * Throw for an unknown pseudo-class.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @returns {never}
 *   Never.
 */
function unknownPseudo(query) {
  throw new Error('Unknown pseudo-selector `' + query.name + '`')
}

/**
 * Throw if not walking deep.
 *
 * @param {SelectState} state
 *   State.
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @returns {undefined}
 *   Nothing.
 */
function assertDeep(state, query) {
  if (state.shallow) {
    throw new Error('Cannot use `:' + query.name + '` without parent')
  }
}

/**
 * Get an `nth` check, cached on `query`.
 *
 * @param {AstPseudoClass} query
 *   Pseudo-class.
 * @returns {(value: number) => boolean}
 *   Check.
 */
function getCachedNthCheck(query) {
  /** @type {(value: number) => boolean} */
  // @ts-expect-error: cache.
  let fn = query._cachedFn

  if (!fn) {
    const value = query.argument
    assert(value, 'expected `argument`')

    if (value.type !== 'Formula') {
      throw new Error(
        'Expected `nth` formula, such as `even` or `2n+1` (`of` is not yet supported)'
      )
    }

    fn = nthCheck(value.a + 'n+' + value.b)
    // @ts-expect-error: cache.
    query._cachedFn = fn
  }

  return fn
}
