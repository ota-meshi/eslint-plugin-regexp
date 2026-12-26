---
"eslint-plugin-regexp": patch
---

Fix `regexp/no-useless-non-capturing-group` reporting and autofixing modifier groups such as `(?i:ab)`, which turned `/x(?i:ab)/` into `/x:ab/`
