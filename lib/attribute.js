/**
 * @import {AstAttribute} from 'css-selector-parser'
 * @import {Node} from 'unist'
 */

import {ok as assert} from 'devlop'
import * as spaces from 'space-separated-tokens'
import {indexable} from './util.js'

/**
 * Check whether a node matches an attribute selector.
 *
 * @param {AstAttribute} query
 *   Query.
 * @param {Node} node
 *   Node.
 * @returns {boolean}
 *   Whether `node` matches `query`.
 */
export function attribute(query, node) {
  indexable(node)
  const value = node[query.name]

  // Exists.
  if (!query.value) {
    return value !== null && value !== undefined
  }

  if (value === null || value === undefined) {
    return false
  }

  assert(query.value.type === 'String', 'expected plain string')
  const insensitive = query.caseSensitivityModifier === 'i'
  const key = insensitive ? query.value.value.toLowerCase() : query.value.value

  /**
   * Normalize a value for case-sensitivity.
   *
   * @param {string} value
   *   Value.
   * @returns {string}
   *   Normalized value.
   */
  function normalize(value) {
    return insensitive ? value.toLowerCase() : value
  }

  switch (query.operator) {
    // Exact.
    case '=': {
      return key === normalize(String(value))
    }

    // Ends.
    case '$=': {
      return (
        key !== '' &&
        typeof value === 'string' &&
        normalize(value).endsWith(key)
      )
    }

    // Contains.
    case '*=': {
      return (
        key !== '' &&
        typeof value === 'string' &&
        normalize(value).includes(key)
      )
    }

    // Begins.
    case '^=': {
      return (
        key !== '' &&
        typeof value === 'string' &&
        normalize(value).startsWith(key)
      )
    }

    // Exact or prefix.
    case '|=': {
      if (typeof value !== 'string') return false
      const normal = normalize(value)
      return normal === key || normal.startsWith(key + '-')
    }

    // Space-separated list.
    case '~=': {
      // An empty value or one with whitespace can never be an item.
      if (key === '' || /[\t\n\f\r ]/.test(key)) return false

      if (Array.isArray(value)) {
        /** @type {Array<unknown>} */
        const list = value

        for (const item of list) {
          if (typeof item === 'string' && normalize(item) === key) return true
        }

        return false
      }

      return spaces.parse(normalize(String(value))).includes(key)
    }

    // Other values are not yet supported by CSS,
    // and `css-selector-parser` only yields known operators.
    /* c8 ignore next 3 */
    default: {
      return false
    }
  }
}
