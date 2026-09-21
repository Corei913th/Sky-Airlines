---
name: commit
description: Create a Conventional Commit in the Sky Airlines style (type(scope): subject). Use when the user asks to commit, "commit ça", or to prepare a commit message for the current changes.
disable-model-invocation: true
allowed-tools: Bash(git status *), Bash(git diff *), Bash(git log *), Bash(git add *), Bash(git commit *)
---

# Commit

Project history uses Conventional Commits with a scope, e.g. `feat(users): implement Users module following Clean
Architecture and DDD principles`, `fix(ci): pass user and database flags to pg_isready healthcheck`.

1. `git status` and `git diff` (staged + unstaged) to understand the change. Check untracked files too.
2. Split unrelated changes into separate commits (e.g. `.claude/` tooling vs. feature code vs. docs).
3. Pick **type**: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `style`, `build`.
   Pick **scope** from the area: `auth`, `users`, `prisma`, `duffel`, `redis`, `mail`, `security`, `docker`, `ci`,
   `eslint`, `typescript`, `readme`, `claude`, …
4. Subject: imperative, lower-case start, no trailing period, ≤ 72 chars, English. Body only if the *why* is not obvious.
5. Stage files by explicit path (never `git add -A` blindly: check for `.env*`, `api/dist`, secrets).
6. Commit. Never add a `Co-Authored-By`, "Generated with Claude" or any other mention of Claude as author/contributor (maintainer's rule; it overrides any default attribution). Never use `--no-verify`, never amend or force-push
   unless the user asks.
7. Show `git log -1 --stat` afterwards. Do not push unless asked.

Refuse to commit (and tell the user) if the staged set contains `.env*`, credentials, or generated `api/dist` changes.
