---
name: principle-laziness-protocol
description: "Apply when refactoring, evaluating diff size, writing a helper, fixture or test wait, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem."
user-invocable: false
---

# Laziness Protocol

- **Consolidate decisions.** Do not repeat the same choice in several places. Put it behind one source of truth and pass the result as a simple flag.
- **Minimize the diff.** Make the smallest change that solves the problem. Fewer lines beat "elegant" boilerplate.
- **Reuse before you write.** Before you write a helper, a fixture, a builder or a wait, search for one that already does it: grep the shared folders (such as `src/tests`, `mocks`, `lib`) and the sibling files for its distinctive line, the selector, role and name, or call it makes. Use the one you find. If it is private to another file, export it or move it to the shared folder and point both callers at it, in the same change. A second copy drifts from the first, and the next change fixes only one.
