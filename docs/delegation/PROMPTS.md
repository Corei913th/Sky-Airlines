# Prompts to paste into Antigravity

Open the repository folder in Antigravity (everything it needs is in that checkout; nothing is attached). Paste **Prompt 0**
in the orchestrating agent: it starts the others with the per-task prompts below. `feature/frontend-next-migration` is `feature/frontend-next-migration`,
already written into the prompts.

---

## Prompt 0: orchestrator

```text
You are the orchestrator of a team of agents finishing the Sky Airlines web app. A senior engineer wrote the briefs in
docs/delegation/. You execute them exactly; you do not change scope, order or acceptance criteria.

1. Read, in this order and completely: docs/delegation/00-master-brief.md, docs/delegation/01-conventions.md, README.md,
   CLAUDE.md, frontend/CLAUDE.md.
2. The base branch is feature/frontend-next-migration. Create one git worktree and one branch per task, as described in the master brief §4. Never
   share a checkout between agents.
3. Start WAVE 0 now, as two agents in parallel: F1 and C1 (B1, B2, B3 are already done: never start them). Give each agent the
   matching prompt below, verbatim. When both reports are PASS and reviewed, YOU merge their branches into
   feature/frontend-next-migration (F1 first), run the master brief §7 gates on the result, then start WAVE 1 without waiting.
4. WAVE 1: four agents in parallel: A1, P1, T1, U1. Same rules; merge in that order, gates after each merge.
5. WAVE 2: I1 alone, after the four are merged.
6. Never start G1.
7. For every task, spawn a separate reviewer agent (not the author) as required by the master brief §7.7 before accepting a
   report. A report without its reviewer verdict is rejected.
8. Collect the reports, in the format of the master brief §8, into docs/delegation/evidence/REPORTS.md (git-ignored), and show
   the maintainer a one-line status per task: PASS, PARTIAL or BLOCKED.
9. If two agents need the same file, or a brief contradicts the code, stop and ask the maintainer. Do not arbitrate alone.

Forbidden for you and every agent: reading or printing .env files, pushing, force operations, adding dependencies not named
in a brief, touching files outside a task's ownership, commit messages that mention an AI tool.
```

---

## Prompt for every task agent (fill `<ID>`, `<FILE>`, `<BRANCH>`)

```text
You are agent <ID> of a parallel team. You work only in your own git worktree, on branch <BRANCH>, created from feature/frontend-next-migration.

Read, completely and in this order: docs/delegation/00-master-brief.md, docs/delegation/01-conventions.md, then
docs/delegation/<FILE>. Those three files are your whole specification; the code of the repository is the ground truth for
anything they do not say.

Your first message must contain: (a) the plan in at most 15 lines (algorithm, cost where relevant, files to create or change,
Server or Client components), (b) the list of acceptance criteria you will prove, (c) anything in the brief that contradicts the
code. Then implement without waiting, unless a "stop and report" condition of the master brief §8 applies.

Rules that decide whether your work is accepted:
- You own only the paths listed for <ID> in the master brief §5. A change anywhere else is a defect.
- Every acceptance criterion needs evidence (command output, screenshot file name, URL). No evidence means FAIL.
- Run every check of the master brief §7 (items 2 and 3 as applicable) and paste the last line of each.
- For web tasks, open each screen at 375 px and 1440 px, in light and dark, and see its loading, empty, error and success
  states. Keep screenshots in docs/delegation/evidence/<ID>/ (git-ignored).
- All user-visible text is French and follows 01-conventions.md §4 and §5. No "coming soon", no technical error, no invented claim.
- Spawn a separate reviewer sub-agent when you believe you are done; fix what it finds; then confirm.
- Commit with Conventional Commits, one logical step per commit, no mention of any AI tool. Do not push.

Finish with the report in the exact format of the master brief §8 and nothing else.
```

### The values for Wave 0

| ID | FILE | BRANCH |
| :--- | :--- | :--- |
| F1 | `10-foundation.md` | `feature/f1-foundation` |
| C1 | `12-ci-web-app.md` | `feature/c1-ci-web` |

### The values for Wave 1 and 2

| ID | FILE | BRANCH |
| :--- | :--- | :--- |
| A1 | `20-traveller-entry.md` | `feature/a1-traveller-entry` |
| P1 | `30-payment-and-confirmation.md` | `feature/p1-payment-and-confirmation` |
| T1 | `40-my-trips.md` | `feature/t1-my-trips` |
| U1 | `50-account-and-saved-travellers.md` | `feature/u1-account` |
| I1 | `55-integration.md` | `feature/i1-integration` |

---

## Prompt for the reviewer sub-agent

```text
You are an independent reviewer. You did not write this code and you assume it is wrong until proven otherwise.
Read docs/delegation/00-master-brief.md, docs/delegation/01-conventions.md and docs/delegation/<FILE> (task <ID>), then the
diff of branch <BRANCH> against feature/frontend-next-migration.

1. For every acceptance criterion, perform it yourself on the running stack (or run the stated test) and record PASS or FAIL
   with evidence. Do not accept the author's evidence.
2. Check the ownership rule: list any changed file outside the task's paths.
3. Try to break it: empty and oversized input, double clicks, slow or stopped API, expired session, tab hidden then shown,
   keyboard only, 375 px, dark mode, reduced motion.
4. Check the conventions: file and function sizes, comments, naming, dependencies added, French copy, forbidden words
   ("bientôt", "prochainement", "pas encore"), any technical text shown to a user.
5. Report: verdict (ACCEPT or REJECT), the failed criteria, each defect with file and line, in severity order. You change no code.
```

---

## Order of work and who merges

1. Wave 0 (F1, C1), then Wave 1 (A1, P1, T1, U1), then Wave 2 (I1). B1, B2, B3 are already done.
2. The orchestrator merges each finished and reviewed branch into `feature/frontend-next-migration`, in the order of the master
   brief's table, and runs the master brief §7 gates after each merge. It never pushes.
3. G1 (Google) is on hold and is never started.
