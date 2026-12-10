---
unplugin-transform-regex: patch
---

fix: fix logic bug in optimizing regex when unicodeSets is disabled

- Previously, it only did it when it was enabled
