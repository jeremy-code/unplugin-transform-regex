---
unplugin-transform-regex: patch
---

fix: skip walking nodes after regex transformation

- This caused an error with nested templates (Cannot split a chunk that has already been edited)
