---
unplugin-transform-regex: patch
---

feat: replace initial Babel plugin implementation with oxc-parser, magic-string

- 0.0.0 used @babel/core with the babel-plugin-transform-regex plugin. Instead,
  replace that implementation with one based on oxc-parser, with source maps
  created by magic-string
