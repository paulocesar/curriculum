---
name: commit
description: Commit and push the curriculum repo's changes. Run only when the user explicitly asks (e.g. types /commit); never on Claude's own initiative.
disable-model-invocation: true
argument-hint: "[message hint]"
---

# Commit and push the curriculum repo

Rule for this project: **`git commit` and `git push` happen only when the user
explicitly asks.** Finishing a change or a passing build is never a reason to
commit on your own. Invoking this skill is that request: commit **and** push,
no need to ask again.

This skill touches **only this repo**. It must never write to, commit or push
`../paulocesar.github.io`; that is the `deploy` skill's job alone. So do not run
`npm run build` here, because its output goes to that repo.

Arguments: `$ARGUMENTS`

## Steps

1. Check the state: `git status`, `git diff` (staged and unstaged) and
   `git log --oneline -5` to match the existing message style.
2. If nothing changed and nothing is waiting to be pushed, say so and stop.
3. Verify without touching the Pages repo: build into the local, git-ignored
   `dist/` and lint:
   ```sh
   npx tsc -b && npx vite build --outDir dist && npm run lint
   ```
   If anything fails, stop and report the error instead of committing.
4. Stage only the files related to the change (never secrets such as `.env` or
   `.claude/settings.local.json`) and commit with a short message in English,
   in the imperative, ending with the attribution line the session asks for.
   If the arguments include a message hint, use it.
5. Push: `git push origin main`.
6. Report the commit hash and message, and confirm it was pushed.
