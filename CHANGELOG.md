# unplugin-transform-regex

## 0.0.2

### Patch Changes

- [`eeef27e`](https://github.com/jeremy-code/unplugin-transform-regex/commit/eeef27e4d1cfe2449adf27645f8ef852f0ada9c5) Thanks [@jeremy-code](https://github.com/jeremy-code)! - refactor: extract transformation code into separate module

  - A good bit of the code was inlined into the transform part of the plugin; the
    rest was in getNonDynamicString. The problem is nested template literals e.g.
    regex`${`${1}`}` couldn't be handled. This is fixed with a mutually recursive
    solution, so the same code that handles regex templates is also ran on inner
    templates. While this isn't useful for now, it will be helpful once we attempt
    to evaluate interpolated variables.

## 0.0.1

### Patch Changes

- [`193a613`](https://github.com/jeremy-code/unplugin-transform-regex/commit/193a61390e7b1582bc76c4e2789ee8431e13b026) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: replace initial Babel plugin implementation with oxc-parser, magic-string

  - 0.0.0 used @babel/core with the babel-plugin-transform-regex plugin. Instead,
    replace that implementation with one based on oxc-parser, with source maps
    created by magic-string
