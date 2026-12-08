# unplugin-transform-regex

## 0.0.1

### Patch Changes

- [`193a613`](https://github.com/jeremy-code/unplugin-transform-regex/commit/193a61390e7b1582bc76c4e2789ee8431e13b026) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: replace initial Babel plugin implementation with oxc-parser, magic-string

  - 0.0.0 used @babel/core with the babel-plugin-transform-regex plugin. Instead,
    replace that implementation with one based on oxc-parser, with source maps
    created by magic-string
