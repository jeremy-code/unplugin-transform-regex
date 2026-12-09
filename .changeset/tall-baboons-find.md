---
unplugin-transform-regex: patch
---

fix: handle optional whitespace in regex import statements

- Previously, ignored `import{regex}from"regex"`
