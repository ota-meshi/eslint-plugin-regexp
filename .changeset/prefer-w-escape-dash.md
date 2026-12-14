---
"eslint-plugin-regexp": patch
---

Fix `regexp/prefer-w` autofix turning a literal `-` next to the replaced ranges into a range operator, which changed the meaning of the regex or made it invalid with the `u` flag
