---
pageClass: "rule-details"
sidebarDepth: 0
title: "regexp/no-whole-match-capture"
description: "disallow capturing the whole match for indexed access or replacement"
---
# regexp/no-whole-match-capture

<!-- end auto-generated rule header -->

> disallow capturing the whole match for indexed access or replacement

## :book: Rule Details

When one unnamed group covers the entire pattern, the first capture
duplicates the full match. Read index 0 of the match array or use
`$&` in a replacement string. Update both the pattern and its uses.

<eslint-code-block>

```js
/* eslint regexp/no-whole-match-capture: "error" */

/* ✓ GOOD */
var [matched] = foo.match(/a/);
foo.replace(/a/, '-$&');

/* ✗ BAD */
var [, captured] = foo.match(/(a)/);
foo.replace(/(a)/, '-$1');
```

</eslint-code-block>

This rule skips named groups, nested captures, backreferences and
patterns passed to unknown functions. It assumes that receivers of
`match` and `replace` with unknown types behave like strings.

## :rocket: Version

:exclamation: <badge text="This rule has not been released yet." vertical="middle" type="error"> ***This rule has not been released yet.*** </badge>

## :mag: Implementation

- [Rule source](https://github.com/ota-meshi/eslint-plugin-regexp/blob/master/lib/rules/no-whole-match-capture.ts)
- [Test source](https://github.com/ota-meshi/eslint-plugin-regexp/blob/master/tests/lib/rules/no-whole-match-capture.ts)
