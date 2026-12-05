/**
 * @import {AstRule} from 'css-selector-parser'
 * @import {Node, Parent} from 'unist'
 * @import {SelectState} from './types.js'
 */

import {attribute} from './attribute.js'
import {pseudo} from './pseudo.js'

/**
 * Check whether a node matches a rule.
 *
 * @param {AstRule} query
 *   Rule.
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
export function test(query, node, index, parent, state) {
  for (const item of query.items) {
    // eslint-disable-next-line unicorn/prefer-switch
    if (item.type === 'Attribute') {
      if (!attribute(item, node)) return false
    } else if (item.type === 'Id') {
      throw new Error('Invalid selector: id')
    } else if (item.type === 'ClassName') {
      throw new Error('Invalid selector: class')
    } else if (item.type === 'PseudoClass') {
      if (!pseudo(item, node, index, parent, state)) return false
    } else if (item.type === 'PseudoElement') {
      throw new Error('Invalid selector: `::' + item.name + '`')
    } else if (item.type === 'TagName') {
      if (item.name !== node.type) return false
    } else {
      // Otherwise `item.type` is `WildcardTag`, which matches.
    }
  }

  return true
}
