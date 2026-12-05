# unist-util-select

[![Build][badge-build-image]][badge-build-url]
[![Coverage][badge-coverage-image]][badge-coverage-url]
[![Downloads][badge-downloads-image]][badge-downloads-url]
[![Size][badge-size-image]][badge-size-url]

[unist][github-unist] utility with equivalents for `querySelector`,
`querySelectorAll`,
and `matches`.

## Contents

* [What is this?](#what-is-this)
* [When should I use this?](#when-should-i-use-this)
* [Install](#install)
* [Use](#use)
* [API](#api)
  * [`matches(selector[, node])`](#matchesselector-node)
  * [`select(selector[, tree])`](#selectselector-tree)
  * [`selectAll(selector[, tree])`](#selectallselector-tree)
* [Support](#support)
* [Unsupported](#unsupported)
* [Syntax tree](#syntax-tree)
* [Compatibility](#compatibility)
* [Related](#related)
* [Contribute](#contribute)
* [License](#license)

## What is this?

This package lets you find nodes in a tree,
similar to how `querySelector`,
`querySelectorAll`,
and `matches` work with the DOM.

One notable difference between DOM and unist is that DOM nodes have
references to their parents,
meaning that `document.body.matches(':last-child')` can be evaluated to check
whether the body is the last child of its parent.
This information is not stored in unist,
so selectors like that don’t work.

## When should I use this?

This utility works on any unist syntax tree and you can select all node types.
If you are working with [hast][github-hast] and only want to select elements,
use [`hast-util-select`][github-hast-util-select] instead.

This is a small utility that is quite useful,
but is rather slow if you use it a lot.
For each call,
it has to walk the entire tree.
In some cases,
walking the tree once with [`unist-util-visit`][github-unist-util-visit] is
smarter,
such as when you want to change certain nodes.
On the other hand,
this is quite powerful and fast enough for many other cases.

## Install

This package is [ESM only][github-gist-esm].
In Node.js (version 22+),
install with [npm][npmjs-install]:

```sh
npm install unist-util-select
```

In browsers with [`esm.sh`][esmsh]:

```html
<script type="module">
  import {matches, select, selectAll} from 'https://esm.sh/unist-util-select@6?bundle'
</script>
```

## Use

```js
import {u} from 'unist-builder'
import {matches, select, selectAll} from 'unist-util-select'

const tree = u('blockquote', [
  u('paragraph', [u('text', 'Alpha')]),
  u('paragraph', [u('text', 'Bravo')]),
  u('code', 'Charlie'),
  u('paragraph', [u('text', 'Delta')]),
  u('paragraph', [u('text', 'Echo')]),
  u('paragraph', [u('text', 'Foxtrot')]),
  u('paragraph', [u('text', 'Golf')])
])

console.log(matches('blockquote, list', tree)) // => true

console.log(select('code ~ :nth-child(even)', tree))
// The paragraph with `Delta`

console.log(selectAll('code ~ :nth-child(even)', tree))
// The paragraphs with `Delta` and `Foxtrot`
```

## API

This package exports the identifiers
[`matches`][api-matches],
[`select`][api-select],
and
[`selectAll`][api-select-all].
There is no default export.
It exports no additional [TypeScript][] types.

### `matches(selector[, node])`

Check that the given `node` matches `selector`.

This only checks the node itself,
not the surrounding tree.
Thus,
nesting in selectors is not supported
(`paragraph strong`, `paragraph > strong`),
neither are selectors like `:first-child`,
etc.

###### Parameters

* `selector` (`string`, required)
  — CSS selector (such as `heading` or `link, linkReference`)
* `node` ([`Node`][github-unist-node], optional)
  — node that might match `selector`

###### Returns

Whether `node` matches `selector` (`boolean`).

###### Example

```js
import {u} from 'unist-builder'
import {matches} from 'unist-util-select'

matches('strong, em', u('strong', [u('text', 'important')])) // => true
matches('[lang]', u('code', {lang: 'js'}, 'console.log(1)')) // => true
```

### `select(selector[, tree])`

Select the first node that matches `selector` in the given `tree`.

Searches the tree in *[preorder][github-unist-preorder]*.

###### Parameters

* `selector` (`string`, required)
  — CSS selector (such as `heading` or `link, linkReference`)
* `tree` ([`Node`][github-unist-node], optional)
  — tree to search

###### Returns

First node in `tree` that matches `selector`
([`Node`][github-unist-node] or `undefined`).

This could be `tree` itself.
`undefined` if nothing is found.

###### Example

```js
import {u} from 'unist-builder'
import {select} from 'unist-util-select'

console.log(
  select(
    'code ~ :nth-child(even)',
    u('blockquote', [
      u('paragraph', [u('text', 'Alpha')]),
      u('paragraph', [u('text', 'Bravo')]),
      u('code', 'Charlie'),
      u('paragraph', [u('text', 'Delta')]),
      u('paragraph', [u('text', 'Echo')])
    ])
  )
)
```

Yields:

```js
{type: 'paragraph', children: [{type: 'text', value: 'Delta'}]}
```

### `selectAll(selector[, tree])`

Select all nodes that match `selector` in the given `tree`.

Searches the tree in *[preorder][github-unist-preorder]*.

###### Parameters

* `selector` (`string`, required)
  — CSS selector (such as `heading` or `link, linkReference`)
* `tree` ([`Node`][github-unist-node], optional)
  — tree to search

###### Returns

Nodes in `tree` that match `selector`
([`Array<Node>`][github-unist-node]).

This could include `tree` itself.

###### Example

```js
import {u} from 'unist-builder'
import {selectAll} from 'unist-util-select'

console.log(
  selectAll(
    'code ~ :nth-child(even)',
    u('blockquote', [
      u('paragraph', [u('text', 'Alpha')]),
      u('paragraph', [u('text', 'Bravo')]),
      u('code', 'Charlie'),
      u('paragraph', [u('text', 'Delta')]),
      u('paragraph', [u('text', 'Echo')]),
      u('paragraph', [u('text', 'Foxtrot')]),
      u('paragraph', [u('text', 'Golf')])
    ])
  )
)
```

Yields:

```js
[
  {type: 'paragraph', children: [{type: 'text', value: 'Delta'}]},
  {type: 'paragraph', children: [{type: 'text', value: 'Foxtrot'}]}
]
```

## Support

* [x] `*` (universal selector)
* [x] `,` (multiple selector)
* [x] `paragraph` (type selector)
* [x] `blockquote paragraph` (combinator: descendant selector)
* [x] `blockquote > paragraph` (combinator: child selector)
* [x] `code + paragraph` (combinator: adjacent sibling selector)
* [x] `code ~ paragraph` (combinator: general sibling selector)
* [x] `[attr]`
  (attribute existence;
  checks that the value on the tree is not nullish)
* [x] `[attr=value]`
  (attribute equality;
  this stringifies values on the tree)
* [x] `[attr^=value]`
  (attribute begins with;
  only works on strings;
  never matches an empty `value`)
* [x] `[attr$=value]`
  (attribute ends with;
  only works on strings;
  never matches an empty `value`)
* [x] `[attr*=value]`
  (attribute contains;
  only works on strings;
  never matches an empty `value`)
* [x] `[attr|=value]`
  (attribute equality or prefix followed by `-`;
  only works on strings)
* [x] `[attr~=value]`
  (attribute contains in a list;
  checks if `value` is in the array if there’s an array on the tree,
  otherwise if `value` is in the stringified value split on whitespace;
  never matches an empty `value` or one with whitespace)
* [x] `[attr… i]` (attribute case-insensitive)
* [x] `[attr… s]` (attribute case-sensitive) (useless, default)
* [x] `:is()` (functional pseudo-class)
* [x] `:has()`
  (functional pseudo-class;
  also supports `a:has(> b)`)
* [x] `:not()` (functional pseudo-class)
* [x] `:blank`
  (pseudo-class;
  blank and empty are the same:
  a parent without children,
  or a node without value)
* [x] `:empty`
  (pseudo-class;
  blank and empty are the same:
  a parent without children,
  or a node without value)
* [x] `:root` (pseudo-class; matches the given node)
* [x] `:scope` (pseudo-class; matches the given node)
* [x] \* `:first-child` (pseudo-class)
* [x] \* `:first-of-type` (pseudo-class)
* [x] \* `:last-child` (pseudo-class)
* [x] \* `:last-of-type` (pseudo-class)
* [x] \* `:only-child` (pseudo-class)
* [x] \* `:only-of-type` (pseudo-class)
* [x] \* `:nth-child()` (functional pseudo-class)
* [x] \* `:nth-last-child()` (functional pseudo-class)
* [x] \* `:nth-last-of-type()` (functional pseudo-class)
* [x] \* `:nth-of-type()` (functional pseudo-class)

###### Notes

* \* — not supported in `matches`
* `:any()` and `:matches()` are renamed to `:is()` in CSS

## Unsupported

* [ ] ¶ `#id` (id selector)
* [ ] ¶ `.class` (class selector)
* [ ] † `||` (column combinator)
* [ ] † `ns|E` (namespace type selector)
* [ ] † `*|E` (any namespace type selector)
* [ ] † `|E` (no namespace type selector)
* [ ] † `[ns|attr]` (namespace attribute)
* [ ] † `[*|attr]` (any namespace attribute)
* [ ] † `[|attr]` (no namespace attribute)
* [ ] † `:active` (pseudo-class)
* [ ] ¶ `:any-link` (pseudo-class)
* [ ] † `:autofill` (pseudo-class)
* [ ] † `:buffering` (pseudo-class)
* [ ] ¶ `:checked` (pseudo-class)
* [ ] § `:closed` (pseudo-class)
* [ ] † `:current` (pseudo-class)
* [ ] † `:current()` (functional pseudo-class)
* [ ] † `:default` (pseudo-class)
* [ ] † `:defined` (pseudo-class)
* [ ] ¶ `:dir()` (functional pseudo-class)
* [ ] ¶ `:disabled` (pseudo-class)
* [ ] ¶ `:enabled` (pseudo-class)
* [ ] † `:focus` (pseudo-class)
* [ ] † `:focus-visible` (pseudo-class)
* [ ] † `:focus-within` (pseudo-class)
* [ ] † `:fullscreen` (pseudo-class)
* [ ] † `:future` (pseudo-class)
* [ ] § `:host()` (functional pseudo-class)
* [ ] § `:host-context()` (functional pseudo-class)
* [ ] † `:hover` (pseudo-class)
* [ ] ¶ `:in-range` (pseudo-class)
* [ ] † `:indeterminate` (pseudo-class)
* [ ] ¶ `:invalid` (pseudo-class)
* [ ] ¶ `:lang()` (functional pseudo-class)
* [ ] † `:link` (pseudo-class)
* [ ] † `:local-link` (pseudo-class)
* [ ] † `:modal` (pseudo-class)
* [ ] † `:muted` (pseudo-class)
* [ ] ‖ `:nth-child(n of S)` (functional pseudo-class;
  note: scoping to parents is not supported)
* [ ] † `:nth-col()` (functional pseudo-class)
* [ ] ‖ `:nth-last-child(n of S)` (functional pseudo-class;
  note: scoping to parents is not supported)
* [ ] † `:nth-last-col()` (functional pseudo-class)
* [ ] § `:open` (pseudo-class)
* [ ] ¶ `:optional` (pseudo-class)
* [ ] ¶ `:out-of-range` (pseudo-class)
* [ ] † `:past` (pseudo-class)
* [ ] † `:paused` (pseudo-class)
* [ ] † `:placeholder-shown` (pseudo-class)
* [ ] † `:playing` (pseudo-class)
* [ ] ¶ `:read-only` (pseudo-class)
* [ ] ¶ `:read-write` (pseudo-class)
* [ ] ¶ `:required` (pseudo-class)
* [ ] † `:seeking` (pseudo-class)
* [ ] † `:stalled` (pseudo-class)
* [ ] † `:target` (pseudo-class)
* [ ] † `:target-within` (pseudo-class)
* [ ] † `:user-invalid` (pseudo-class)
* [ ] ¶ `:valid` (pseudo-class)
* [ ] † `:visited` (pseudo-class)
* [ ] † `:volume-locked` (pseudo-class)
* [ ] § `:where()` (functional pseudo-class)
* [ ] † `::before` (pseudo-elements: none are supported)

###### Notes

* † — needs a user,
  browser,
  interactivity,
  scripting,
  or whole CSS to make sense
* § — too new,
  the spec is still changing
* ¶ — only makes sense for HTML;
  use [`hast-util-select`][github-hast-util-select]
* ‖ — pr wanted!

## Syntax tree

The syntax tree is [unist][github-unist].

## Compatibility

Projects maintained by the unified collective are compatible with maintained
versions of Node.js.

When we cut a new major release,
we drop support for unmaintained versions of Node.
This means we try to keep the current release line,
`unist-util-select@6`,
compatible with Node.js 22.

## Related

* [`unist-util-is`][github-unist-util-is]
  — check if a node passes a test
* [`unist-util-visit`][github-unist-util-visit]
  — recursively walk over nodes
* [`unist-util-visit-parents`][github-unist-util-visit-parents]
  — like `visit`,
  but with a stack of parents
* [`unist-builder`][github-unist-builder]
  — create unist trees

## Contribute

See
[`contributing.md`][health-contributing]
in
[`syntax-tree/.github`][health]
for ways to get started.
See [`support.md`][health-support] for ways to get help.

This project has a [code of conduct][health-coc].
By interacting with this repository,
organization,
or community you agree to abide by its terms.

## License

[MIT][file-license] © Eugene Sharygin

<!-- Definitions -->

[api-matches]: #matchesselector-node

[api-select]: #selectselector-tree

[api-select-all]: #selectallselector-tree

[badge-build-image]: https://github.com/syntax-tree/unist-util-select/workflows/main/badge.svg

[badge-build-url]: https://github.com/syntax-tree/unist-util-select/actions

[badge-coverage-image]: https://img.shields.io/codecov/c/github/syntax-tree/unist-util-select.svg

[badge-coverage-url]: https://codecov.io/github/syntax-tree/unist-util-select

[badge-downloads-image]: https://img.shields.io/npm/dm/unist-util-select.svg

[badge-downloads-url]: https://www.npmjs.com/package/unist-util-select

[badge-size-image]: https://img.shields.io/bundlejs/size/unist-util-select

[badge-size-url]: https://bundlejs.com/?q=unist-util-select

[esmsh]: https://esm.sh

[file-license]: license

[github-gist-esm]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c

[github-hast]: https://github.com/syntax-tree/hast

[github-hast-util-select]: https://github.com/syntax-tree/hast-util-select

[github-unist]: https://github.com/syntax-tree/unist

[github-unist-builder]: https://github.com/syntax-tree/unist-builder

[github-unist-node]: https://github.com/syntax-tree/unist#node

[github-unist-preorder]: https://github.com/syntax-tree/unist#preorder

[github-unist-util-is]: https://github.com/syntax-tree/unist-util-is

[github-unist-util-visit]: https://github.com/syntax-tree/unist-util-visit

[github-unist-util-visit-parents]: https://github.com/syntax-tree/unist-util-visit-parents

[health]: https://github.com/syntax-tree/.github

[health-coc]: https://github.com/syntax-tree/.github/blob/main/code-of-conduct.md

[health-contributing]: https://github.com/syntax-tree/.github/blob/main/contributing.md

[health-support]: https://github.com/syntax-tree/.github/blob/main/support.md

[npmjs-install]: https://docs.npmjs.com/cli/install

[typescript]: https://www.typescriptlang.org
