/**
 * @import {AstSelector} from 'css-selector-parser'
 */

import {createParser} from 'css-selector-parser'

const cssSelectorParse = createParser({
  syntax: {baseSyntax: 'selectors-4', namespace: false}
})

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
