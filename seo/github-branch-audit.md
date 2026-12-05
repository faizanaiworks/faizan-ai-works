# GitHub branch audit

**Audit date:** 2026-12-05 (Asia/Karachi)  
**Repository:** [faizanaiworks/faizan-ai-works](https://github.com/faizanaiworks/faizan-ai-works)  
**Method:** Read-only GitHub API inspection of all 13 branch refs, commit tips, recursive file trees, compare metadata, workflow files, CMS branch fields and Actions runs. No ref or repository setting was changed. Per-path add/delete/modify results are in [github-branch-file-diff.csv](./github-branch-file-diff.csv).

## Production and active SEO branch

- Default/production is `website-updated-2026-12-03`, tip `06c218246cb946988e86217489eb092c1a4299d3` (2026-12-04 18:50Z). It is unchanged throughout this audit.
- Active SEO branch is `seo/intent-led-refresh-2026-12-05`, tip at audit start `564bffd6db5969eda78dc2624ea2d6193c379bd1` (2026-12-05 03:28Z), **5 ahead / 0 behind**, with 5 commits absent from production. Tree comparison: 13 modified and 13 added paths, 0 deleted, 140 unchanged files. Added files are SEO research and five draft service pages; changed paths are service content and blog-category metadata. No media, Worker, chatbot helper or deployment workflow content differs from production.
- The production deploy workflow is active and its push trigger is limited to `website-updated-2026-12-03`, with `workflow_dispatch` retained. No workflow run is associated with the SEO branch tip (Actions API: 0 runs). Thus an SEO push should not by itself deploy production; this is not a deployment claim.
- GitHub API lists all 13 branches with `protected:false`; repository rulesets API returned an empty list. This does not prove there are no organization-level rules or Environment protections, which were not available through this read.

## Branch inventory and tree deltas versus production

“Files A/D/M” means added/deleted/modified *paths relative to the production tree*, not commit counts. “Ahead/behind” is recorded only where GitHub could establish a common ancestor; unrelated histories are marked N/A (their tree deltas remain measurable). “Unique commits” is exact from compare/history when a common base is available; for unrelated histories it is the observed branch history length, not a same-base comparison.

| Branch | Tip SHA (short) | Tip date / message | Ahead / behind | Unique commits | Files A/D/M | Classification |
|---|---|---|---:|---:|---:|---|
| `backup-before-edit-suite` | `22a93cbe` | 2026-11-14 — Update googlebfc929a850bc381e.html | N/A / N/A | 16 history; unrelated | 0 / 149 / 2 | B — snapshot; same tip as two flat exports |
| `backup-restore-test` | `d8f355d1` | 2026-12-02 — Update ProjectCard.astro | 0 / 3 | 0 unique; same tip/history as legacy | 0 / 2 / 13 | E — preserve; legacy-equivalent working tree |
| `claude-review` | `7ac895a4` | 2026-11-29 — Update astro.config.mjs | N/A / N/A | 21 history; unrelated | 0 / 71 / 40 | D — review snapshot; branch-local CMS ref |
| `claude-review-cssfix` | `a2669610` | 2026-11-29 — Add files via upload | N/A / N/A | 22 history; unrelated | 0 / 69 / 38 | D — CSS review snapshot; branch-local CMS ref |
| `dev` | `c258cb49` | 2026-11-29 — Update settings.json | N/A / N/A | 19 history; unrelated | 0 / 90 / 37 | D — development snapshot; branch-local CMS ref |
| `faizan-original-backup-upload-1203` | `4fcbad4d` | 2026-12-02 — Enable deployment from original backup branch | 0 / 3 | 0 unique; 2-commit history | 0 / 11 / 12 | E — preserve; workflow includes this branch in push trigger |
| `final-portfolio-brandfix-review` | `363656de` | 2026-11-29 — Add files via upload | N/A / N/A | 17 history; unrelated | 0 / 69 / 36 | D — visual review snapshot; branch-local CMS ref |
| `final-website-media-integration` | `d8f355d1` | 2026-12-02 — Update ProjectCard.astro | 0 / 3 | 0 unique; same tip/history as backup-restore-test | 0 / 2 / 13 | E — preserve; CMS and legacy workflow reference it |
| `main` | `22a93cbe` | 2026-11-14 — Update googlebfc929a850bc381e.html | N/A / N/A | 16 history; unrelated | 0 / 149 / 2 | B — flat export; same tip as two other names |
| `original-backup-clean-upload` | `22a93cbe` | 2026-11-14 — Update googlebfc929a850bc381e.html | N/A / N/A | 16 history; unrelated | 0 / 149 / 2 | B — flat export; same tip as two other names |
| `perf-fix-test` | `15332f25` | 2026-12-02 — Shorten case-study SEO description to audit length limit | N/A / N/A | 147 history; unrelated | 2 / 2 / 18 | E — preserve; has performance workflow and chatbot test script |
| `seo/intent-led-refresh-2026-12-05` | `564bffd6` | 2026-12-05 — Expand SEO research and resolve overlap targets | 5 / 0 | 5 | 13 / 0 / 13 | A — active SEO work |
| `website-updated-2026-12-03` | `06c21824` | 2026-12-04 — Trigger production deploy from updated branch | 0 / 0 | 0 | 0 / 0 / 0 | A — default/production |

## Dependencies and recovery notes

- **Workflow references:** Production workflow is configured for production push + manual dispatch. Legacy workflow is configured for legacy push + dispatch. `faizan-original-backup-upload-1203` has its own deploy workflow triggered by pushes to both legacy and that backup branch. `perf-fix-test` has `.github/workflows/test-perf-fix.yml` and `scripts/test-chatbot-worker.mjs`; its deploy workflow still names legacy. These references warrant preserving those refs and auditing any future workflow changes carefully.
- **CMS branch fields:** Production and SEO-branch CMS config point to `final-website-media-integration`; the legacy-equivalent branch also points to legacy. The original-backup branch points to legacy; review branches point to `claude-review`; `dev` points to `main`. These are configuration references inside the branch files, not proof each branch is actively used by the deployed CMS. The deployed CMS setting was not changed.
- **Recovery files:** `backup-restore-test` and `final-website-media-integration` have the same SHA and are byte-identical by tree (151 paths). The three refs at `22a93cbe` are identical to each other but are **four-file flat snapshots**, not complete source/media backups; each lacks 149 production paths. `faizan-original-backup-upload-1203` retains most but not all production paths (11 missing, 12 changed). Keep a complete known-good snapshot separately.
- **Potentially important different code:** `perf-fix-test` has 2 unique files plus 18 changed paths; its test and media code deserve review before any retirement. The legacy-equivalent tree differs in workflow, CMS, ProjectCard, content schema, homepage, portfolio/services, sitemap/robots and SEO scripts; it also lacks the source Google verification file and custom sitemap endpoint compared with production.
- **Media comparison:** review/legacy branches have varying missing/changed media. In particular, `claude-review`, `claude-review-cssfix`, `dev` and `final-portfolio-brandfix-review` do not preserve all 54 production upload paths byte-for-byte (tree SHA comparison). Do not substitute them for production backups.

## Classification and deletion recommendations

### A. Active — must preserve

- `website-updated-2026-12-03` — default, production, deployment source.
- `seo/intent-led-refresh-2026-12-05` — active research branch; only branch authorized for this SEO work.

### B. Backup — must preserve

- `backup-before-edit-suite`, `main`, `original-backup-clean-upload` — same short history/tip and flat four-file snapshot. Keep until a verified complete backup exists and owner confirms retention policy.
- `backup-restore-test` — full restore/test lineage; same exact tip as legacy.

### C. Potentially redundant — owner approval required

- The three flat snapshot refs at `22a93cbe` are duplicate refs but they are not complete site backups. Any branch deletion needs explicit owner choice of canonical archival ref and a separate verified full backup.
- `backup-restore-test` and `final-website-media-integration` are exact same tip, but their names/roles differ. The legacy ref is CMS/workflow referenced; do not treat as disposable.

### D. Inactive — owner approval required

- `claude-review`, `claude-review-cssfix`, `dev`, `final-portfolio-brandfix-review`: older and tree-divergent review/development snapshots with branch-local CMS pointers and incomplete media parity. Reconcile ownership, intent and recovery needs first.

### E. Critical — never delete without further investigation

- `final-website-media-integration` — CMS branch target and legacy push-deploy workflow.
- `faizan-original-backup-upload-1203` — branch-specific push-deploy workflow includes this branch.
- `perf-fix-test` — chatbot test script/performance workflow and legacy deployment coupling.
- `backup-restore-test` — exact legacy tree/restore reference.

**No branch is deleted or recommended for immediate deletion.** Candidate list is limited to the duplicate flat-snapshot refs and older review branches above, and only after owner approval and verified archival.

## Sitemap investigation (read-only)

- Site is a GitHub Pages *project* URL: `https://faizanaiworks.github.io/faizan-ai-works/`; source config uses the `/faizan-ai-works` base path. Production robots source references `https://faizanaiworks.github.io/faizan-ai-works/sitemap-index.xml`. Generated sitemap index points to the child sitemap at the same project path.
- Locally generated production-style `dist/sitemap-index.xml`, `dist/sitemap-0.xml` (29 URL entries) and root-level `dist/sitemap.xml` each parsed as valid XML. `dist/robots.txt` contains the project-path robots rules and sitemap reference. Project-path XML is therefore internally consistent at build time.
- Current live HTTP statuses, redirect chain and content-type could not be fetched in this session: web connector reported the URLs inaccessible, and sandboxed PowerShell outbound requests were blocked at socket access. The host-root `/robots.txt` was previously observed as 404; it was not independently re-fetched here.
- Search Console account evidence last observed 2026-12-05: submitted index reported “Sitemap could not be read”; child and old submissions “Couldn't fetch.” Valid local XML is not evidence that Google fetched the live URLs. No successful Search Console reading has been verified, so issue remains unresolved and root cause is not proven.
- Safe next action for owner: in the correct Search Console property for the exact project URL, inspect the sitemap's submitted/fetch URL, last-read time and reported detail; confirm the deployed project-path robots and XML return successful HTTP responses from an external browser/curl. Decide whether to keep GitHub Pages project hosting or use a custom domain before changing root robots/canonicals. Do not remove old submissions or edit production settings without that evidence.

## Evidence and limitations

- GitHub branch list: [branches](https://github.com/faizanaiworks/faizan-ai-works/branches); production/SEO comparison: [compare](https://github.com/faizanaiworks/faizan-ai-works/compare/06c218246cb946988e86217489eb092c1a4299d3...564bffd6db5969eda78dc2624ea2d6193c379bd1).
- File-level tree diff: [github-branch-file-diff.csv](./github-branch-file-diff.csv).
- Branch-protection API indicators are false for every listed branch; ruleset API returned `[]`. No write endpoints, Pages settings or deployments were used. This report does not claim to know org-level protections or live deployment status beyond the data returned by the API.


