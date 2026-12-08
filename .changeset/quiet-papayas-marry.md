---
unplugin-transform-regex: patch
---

refactor: extract transformation code into separate module

- A good bit of the code was inlined into the transform part of the plugin; the
  rest was in getNonDynamicString. The problem is nested template literals e.g.
  regex`${`${1}`}` couldn't be handled. This is fixed with a mutually recursive
  solution, so the same code that handles regex templates is also ran on inner
  templates. While this isn't useful for now, it will be helpful once we attempt
  to evaluate interpolated variables.
