---
unplugin-transform-regex: patch
---

feat: implement variable parsing via oxc-walker

- Use oxc-walker and ScopeTracker to track which variables correspond to
  constants that are in scope and process them.
