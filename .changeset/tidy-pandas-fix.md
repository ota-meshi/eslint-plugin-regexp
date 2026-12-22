---
"eslint-plugin-regexp": patch
---

fix(prefer-w): don't report character classes when both `i` and `u` flags are set, since `\w` also matches U+017F and U+212A through case folding
