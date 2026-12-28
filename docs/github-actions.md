# Daily automation (`.github/workflows/profile.yml`)

## What runs

A single job (`refresh`) runs on:

- `schedule`: cron `21 3 * * *` — daily at **03:21 UTC** (GitHub cron timing is
  approximate and can be delayed by runner availability).
- `workflow_dispatch` — manual trigger from the Actions tab.

The job has a `timeout-minutes: 10` guard. Steps: checkout (`fetch-depth: 0`) →
setup Node 24 → `node scripts/generate.js` (with the built-in `GITHUB_TOKEN` in
the environment) → `node scripts/validate.js` → commit-and-push only if
generated files changed. Both GitHub-maintained actions are pinned to immutable
commit SHAs, with the release tag in a trailing comment:

- `actions/checkout` **v7.0.1** — `3d3c42e5aac5ba805825da76410c181273ba90b1`
  (`using: node24`)
- `actions/setup-node` **v7.2.0** — `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`
  (`using: node24`)

Node 24 is required by both actions' `node24` runtime as well as this
repository's `package.json` `engines` (`>=24`).

`git add README.md assets data` stages **only generated artifacts**. Template
(`docs/`), configuration (`scripts/`), documentation, and any other files are
never staged or rewritten by the workflow. Empty days produce no commit and no
push: `git diff --cached --quiet` exits 0 early (step logs
`No generated changes to commit.`). Commits are authored as
`github-actions[bot]` with `[skip ci]` in the message.

If the remote `main` branch advances before the push, the workflow retries a
bounded **rebase-and-push** loop (up to 3 attempts): it fetches `origin/main`,
rebases the generated commit onto it, waits 5 s then 10 s, and retries
`git push origin HEAD:main`. It never force-pushes; if the rebase conflicts or
all attempts fail, the step exits non-zero and the concurrency group keeps runs
serialized.

## Required repository settings

1. **Actions enabled** for the repository.
2. **Workflow permissions**: the workflow declares `permissions: contents: write`
   so its `GITHUB_TOKEN` can push updated assets. Repository or organization
   Actions policy must allow workflows to request write access to repository
   contents; if an organization policy restricts this, permit it for this
   repository.
3. **Branch protection / rulesets** (if enabled on `main`) must allow
   `github-actions[bot]` to push, or the push step will be rejected with 403.
   Nothing else needs to be configured: no personal access tokens, no secrets.
   `GITHUB_TOKEN` is the automatic per-run token and is used only with
   `contents: write` and to raise GitHub API rate limits for public data.
4. GitHub may disable scheduled workflows on public repos after **60 days of
   inactivity**; re-enable via **Run workflow** (manual dispatch).

## Snapshot provenance and first run

The committed `data/` snapshots were fetched on **2026-12-19** and are the
deterministic fallback for offline generation. No workflow run was triggered
during remediation; the first authorized workflow run (manual `workflow_dispatch`
or the next scheduled run after publication) is expected to refresh the public
GitHub data and commit only if the values actually changed.

## Failure behavior

- A failing API endpoint falls back to the previous committed snapshot for that
  dataset (`data/github-stats.json`, `data/languages.json`,
  `data/contributions.json`), logging `fallback to snapshot (...)`. The
  generator never substitutes empty or invented numbers for real ones.
- If generation fails outright (e.g. no snapshot and no network), the workflow
  exits before validation/commit and the committed assets stay as they are.
- If validation fails, no commit happens either. Check the workflow log for the
  exact failing check (`✗ ...`).

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `git push` rejected (403) | The run token lacks write access to contents (check Settings → Actions → General → Workflow permissions and any organization policy; the workflow-level `permissions: contents: write` can be restricted), or branch protection/rulesets on `main` block the bot. Also verify the repository is not archived. |
| API calls return 403 during `generate.js` | Rate limit or forbidden request from the runner's `GITHUB_TOKEN` (e.g. token permissions or API restrictions). The affected dataset falls back to its committed snapshot; check the logged `[data]` line and re-run later. |
| Workflow fails during `generate.js` | Inspect the logged `data/...` line: snapshot fallback in use? Network or rate-limit error? Re-run `workflow_dispatch` later; snapshots preserve the last good state. |
| Workflow fails during `validate.js` | Read the first `FAIL`/`✗` message. It names the exact asset or README rule that failed; fix source config and re-run `npm run generate && npm run validate` locally. |
| No commit for many days | Data and assets have not changed — this is intentional. Logs show each snapshot as `unchanged`, README as `README.md unchanged`, and the final step as `No generated changes to commit.` (no push). |
| Images look stale in the README | URL version hashes only change when the asset changes; if you edited a card, ensure `npm run generate` ran and committed the new asset. |
| Push retry step fails | Remote `main` moved and the generated commit could not rebase cleanly within 3 bounded attempts (never force-pushes). Inspect the workflow log; run `workflow_dispatch` again after the branch is stable. |

## Manual first run

`git push` the initial assets, scripts, config, docs, and this workflow file
once yourself. After that, the workflow maintains only the generated subset.
