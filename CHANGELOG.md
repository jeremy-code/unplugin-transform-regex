# unplugin-transform-regex

## 0.0.3

### Patch Changes

- [`562af6b`](https://github.com/jeremy-code/unplugin-transform-regex/commit/562af6b70bfdec016875e16004d1caad6eba4134) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: implement variable parsing via oxc-walker

  - Use oxc-walker and ScopeTracker to track which variables correspond to
    constants that are in scope and process them.

- [`856601c`](https://github.com/jeremy-code/unplugin-transform-regex/commit/856601c23b4907bdbb9404f2166fea9e51407b88) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: filter transform to only JS/TS files

- [`cc50294`](https://github.com/jeremy-code/unplugin-transform-regex/commit/cc50294b79ec3086ba1650a9a8d2cfa8069747ea) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: validate regex package is in scope when making transformations

- [`c356dd1`](https://github.com/jeremy-code/unplugin-transform-regex/commit/c356dd1f4190697e9adb5786fe88c063155b3380) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: filter transform to only files that import regex package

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
