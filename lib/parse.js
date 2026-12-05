/**
 * @import {AstSelector} from 'css-selector-parser'
 */

import {createParser} from 'css-selector-parser'

const cssSelectorParse = createParser({syntax: 'selectors-4'})

/**
 * Parse a selector.
 *
 * @param {string} selector
 *   Selector.
 * @returns {AstSelector}
 *   Selector.
 */
export function parse(selector) {
  if (typeof selector !== 'string') {
    throw new TypeError('Expected `string` as selector, not `' + selector + '`')
  }

  return cssSelectorParse(selector)
}
