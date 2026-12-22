---
"eslint-plugin-regexp": patch
---

Fix `regexp/use-ignore-case` and `regexp/no-useless-flag` autofixes changing the meaning of a regex with a backreference, which ignores the case of the captured text with the `i` flag
