# Code style: simple, small, quiet

The maintainer's priority is **low cognitive load**. The best solution is the simplest one that does the job.

## Before writing code
- State the algorithm in a few lines and its cost (time and space, e.g. "1 indexed lookup, O(log n)"). Prefer the approach with fewer
  moving parts and fewer lines, even if a "more ideal" design exists. Do not build for hypothetical needs (YAGNI).
- Scope = what was asked. No extra features, options, ports or layers "for later". If something is optional, leave it out and list it.
- A design that needs many new files, ports or config variables to do a small thing is the wrong design.

## Structure
- One responsibility per file, one exported class/function per file; file name = what it is.
- **A class has at most ~4 injected dependencies.** More means it does too much: move a cohesive part into another small class (not into
  eight one-method classes). Splitting must reduce what a reader has to hold in their head, not multiply files.
- Sizes: file ≤ ~100 lines, method ≤ ~25 lines.
- No catch-all files/folders: no `utils/`, `helpers/`, `common/`, `types.ts`, `constants.ts`, `index.ts` gathering unrelated things.
  Put a constant/type/function next to its single user.
- Respect the layers (see `clean-architecture.md`), but do not add a layer, port, mapper or entity when a plain object or a direct call is
  enough (e.g. a repository may return a small interface instead of an entity + mapper).

## Comments
- **Contracts get a light JSDoc, like the TypeScript libs do**: abstract classes (ports, repositories), exported interfaces and
  their non-obvious members. One line saying *what it promises* (edge cases: `null` when…, no-op if…, atomic), not how it works.
  Skip members whose name and type already say it all. `@param`/`@returns` only when the name is not enough; use `{@link}` sparingly.
- **Implementations, services, controllers, guards: no JSDoc.** Allowed: one short `//` line (max 2) for a non-obvious **why**
  (security constraint, workaround). No banners, no restating names.
- API docs live in decorators, not prose. Tests: no JSDoc; the test name says the behaviour.
