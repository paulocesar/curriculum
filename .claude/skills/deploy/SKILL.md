---
name: deploy
description: Build the résumé and publish it to the GitHub Pages repo (../paulocesar.github.io) by committing and pushing straight to its default branch. Run only when the user explicitly asks to deploy (e.g. types /deploy); never on Claude's own initiative.
disable-model-invocation: true
---

# Deploy the résumé to GitHub Pages

The production build goes to `../paulocesar.github.io`, a separate git repo
served at https://paulocesar.github.io. Deploying = build, then commit and push
in that repo. **Do this only when the user explicitly asks to deploy.** It goes
straight to the default branch (currently `master`): no branch, no pull request.

Deploying does **not** commit or push the curriculum repo itself; that only
happens through the `commit` skill or an explicit request.

## Steps

1. In the curriculum repo, note the current commit: `git rev-parse --short HEAD`.
   If `git status --porcelain` shows uncommitted changes, warn the user that the
   deploy will include work that is not committed in curriculum, and append
   `-dirty` to the hash in the message below.
2. Run `npm run lint` and `npm run build`. If either fails, stop and report the
   error; do not touch the Pages repo.
3. In `../paulocesar.github.io`:
   - `git status` and `git diff --stat` to review what the build changed.
   - If nothing changed, say the site is already up to date and stop.
   - `git add -A`
   - `git commit -m "Publish résumé built from curriculum <hash>"`, ending the
     message with the attribution line the session asks for.
   - `git push origin HEAD` (the current default branch).
4. Report the Pages commit hash, the curriculum hash it was built from, and the
   site URL https://paulocesar.github.io (GitHub Pages may take a minute to
   update).
