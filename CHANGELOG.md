# unplugin-transform-regex

## 0.0.8

### Patch Changes

- [`33d101f`](https://github.com/jeremy-code/unplugin-transform-regex/commit/33d101fbfe6d72f34e5636c9ce2b0e42e700e149) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: add include/exclude in plugin options

- [`67408c8`](https://github.com/jeremy-code/unplugin-transform-regex/commit/67408c80f6dc3137ff72ec0bd855190fe3af9718) Thanks [@jeremy-code](https://github.com/jeremy-code)! - chore: add entry points for bun, farm, unloader

## 0.0.7

### Patch Changes

- [`47a19c1`](https://github.com/jeremy-code/unplugin-transform-regex/commit/47a19c18b3debee5b6c30ed9489405b4a93eb295) Thanks [@jeremy-code](https://github.com/jeremy-code)! - feat: support compiling RegExp.source

## 0.0.6

### Patch Changes

- [`aa15381`](https://github.com/jeremy-code/unplugin-transform-regex/commit/aa153819ad641c29c332d8aacafd89d032b6e78d) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: fix logic bug in optimizing regex when unicodeSets is disabled

  - Previously, it only did it when it was enabled

- [`84dca95`](https://github.com/jeremy-code/unplugin-transform-regex/commit/84dca958da2829c72ed4511f97540fd2612dbe88) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: support RegExp constructor without new

- [`0dc8055`](https://github.com/jeremy-code/unplugin-transform-regex/commit/0dc80555a3b45b5a28bf5b67a43eb4d5d3b068fc) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: export Options in entry point

## 0.0.5

### Patch Changes

- [`0e44926`](https://github.com/jeremy-code/unplugin-transform-regex/commit/0e44926094e952cc5ad962b995d4a268718686bb) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: declare types for plugin exports

  - Otherwise, it attempts to make the type `EsbuildPlugin` without the import

## 0.0.4

### Patch Changes

- [`fb6dc85`](https://github.com/jeremy-code/unplugin-transform-regex/commit/fb6dc85fcb9323546b04f862755c11df49bff082) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: skip walking nodes after regex transformation

  - This caused an error with nested templates (Cannot split a chunk that has already been edited)

- [`b24a23a`](https://github.com/jeremy-code/unplugin-transform-regex/commit/b24a23aafc423c3a5a8a1b3d4bab19eef520323f) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: verify regex import corresponds to regex function

- [`64f6959`](https://github.com/jeremy-code/unplugin-transform-regex/commit/64f6959f87fdaa53ec6c45a41ce63aeac0ac8452) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: filter node_modules in transform

- [`10b0c8b`](https://github.com/jeremy-code/unplugin-transform-regex/commit/10b0c8b835f0001cb14353dd99566036f34c9bb8) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: handle optional whitespace in regex import statements

  - Previously, ignored `import{regex}from"regex"`

- [`ed8b505`](https://github.com/jeremy-code/unplugin-transform-regex/commit/ed8b505cf90837710ba336129e35a5a5e58e6832) Thanks [@jeremy-code](https://github.com/jeremy-code)! - fix: return null whenever options have dynamic components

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
