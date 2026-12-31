# T11 · Feature Management, Git & Ops — W881–W950

## Flag taxonomy

W881 · Five flag types, each with a different lifespan and owner: Release toggle (days–weeks, hide incomplete work), Experiment toggle (weeks–months, A/B), Ops toggle (permanent, load shedding), Permission toggle (permanent, entitlements), Kill switch (permanent, emergency shutoff).
W882 · Release flags are temporary — remove within weeks of hitting 100%. Experiment flags live for the experiment window + stabilization. Kill switches are permanent, owned, and exercised on a schedule. Entitlements are permanent product configuration.
W883 · Flags are DEBT: every open flag doubles the number of states your code can be in, and stale flags rot.
W884 · Give every flag an owner and an expiry date at creation (default 90 days; renewal needs a written reason).
W885 · Track flags in a registry; fail the build on expired ones.
W886 · Create a removal ticket at the same time as the flag — linking key, service, and guarded code paths.
W887 · If a behaviour depends on more than one flag, DON'T nest conditionals — fold them into a single named decision (`getCheckoutVariant(user) → 'legacy'|'beta'|'rollout'`) and switch on the result.
W888 · Where composition is genuinely structural, use prerequisite flags (`requires:` / `blocks:` metadata).
W889 · Evaluate flags locally and never block a request on the flag service: cache rules in memory, update by streaming/polling, and on backend outage serve last-known values then a safe hard-coded default (almost always OFF).
W890 · Bucketing must be sticky and consistent: hash a STABLE ID (user/tenant, never a request ID), same hashing scheme everywhere, propagate the evaluated value downstream.
W891 · Inconsistent values across services (A says on, B says off) is a worse bug than no flag at all.
W892 · Server-side evaluation: value never leaks to the client, changeable instantly, can use server-only context. Cost: latency + a dependency.
W893 · Client-side evaluation: zero latency, works offline, no cost. Cost: rules visible in the bundle, user must refresh, no secrets.
W894 · Rule of thumb: any flag gating a write path or a paid feature must be evaluated server-side; layout/copy flags can be client-side.
W895 · For an OFFLINE single-file app, flags are necessarily client-side and persistent — implement them as user-visible settings + build-time constants, never as remote config. SS: `ui.*` toggles in `ss-ui` = exactly this; formalize with a registry.
W896 · A client-side flag registry should record: key, type, default, owner, expiry/plan, and which waves touch it — so flags don't rot silently.
W897 · Flags that touch data need expand/contract migrations: add the new store/column, write to both, flip reads under the flag, remove the old path after soak. A flag can't un-write bad data.
W898 · The kill-switch pattern requires the guarded feature to FAIL GRACEFULLY when off (render without the widget, not throw).
W899 · "If killing the feature requires a code deploy, you do not have a kill switch — you have wishful thinking."
W900 · Test kill switches regularly; an untested one fails exactly when you need it.

## Progressive delivery

W901 · Deploy ≠ release: shipping code dark and turning it on for a slice of users is what keeps change-failure rate low at high deploy frequency (DORA continuous-delivery capability).
W902 · Ring model: internal/dogfood 24–48h → canary 1–5% (30–60 min per increment, gated on error rate + p95 latency) → beta 10–20% (24–72h, gated on the business metric) → GA 100%.
W903 · Ramp ladder with soak minimums: 1% (1h) → 5% (4h) → 25% (24h) → 50% (24h) → 100% (hold 7 days before cleanup).
W904 · The 50% step exists to catch capacity issues (pools, queues, third-party rate limits) that only surface near full load.
W905 · The 7–14 day hold at 100% catches latent bugs only visible at full traffic, BEFORE the flag (and rollback path) is removed.
W906 · Auto-rollback triggers per step: error rate >2× baseline at 1%; >1.5× or conversion drop >10% at 5%; any SLO breach at 25/50%.
W907 · Soak times are minimums; with uneven traffic let each step run a full daily cycle.
W908 · A kill switch is a SEPARATE flag from the ramp percentage — a binary off-switch that overrides every other rule, named `kill_<feature>`, documented as always-safe to flip.
W909 · It must propagate in <30s globally (streaming, not 5-minute polling) and must work without dependencies (cached kill-state with short TTL, default OFF when stale + unreachable).
W910 · Ramp during quiet windows — rolling out during a deploy window turns one debugging session into two.
W911 · Tag every log/metric/trace with the flag cohort; build the "by cohort" dashboard BEFORE the rollout (if you can't build it in 10 minutes, your tagging is wrong).
W912 · Canary comparisons need enough traffic and the right baseline: compare against a CONCURRENT baseline, not yesterday; at 1% of 50 req/s you see 30 req/min — too few to detect a 2% error increase.
W913 · Dark launch / shadow: run the new path on live traffic but discard output and compare results — ideal for a re-implementation (e.g. a new renderer) where you can diff outputs.
W914 · Blue/green: two full environments, instant switch, fast rollback, but all-or-nothing exposure.
W915 · Treat a flag flip like a production change: RBAC, audit log of who changed what when, and a change-notification channel.
W916 · Ops flags should be flippable by any on-call engineer without approval (speed in an incident); user-facing capability flags need at least one approval.
W917 · Staging flag state must not drift from production in ways that make staging unreliable — configure staging explicitly to the production state you intend to test.
W918 · CDN caching of the page that reads a flag makes ramp percentages wildly wrong — vary by user or skip cache on ramped paths.
W919 · For a static single-file PWA the honest analogue of a ramp is: dogfood (me + preview) → publish to GitHub Pages → tell the user to hard-reload → watch for reports → keep the previous version's tag to roll back to.
W920 · Rollback plan for a static site = revert commit + push + cache bump, and it must be rehearsed once so it isn't theoretical.

## Trunk-based development & git hygiene

W921 · Trunk-based rules: everyone commits to main at least once per day; feature branches live <24h; incomplete features hidden behind flags; if a branch needs >2 days, break the work into smaller pieces.
W922 · Long-lived branches + rollback-by-revert-and-redeploy is the slow path; flags make daily merging safe.
W923 · Main always represents a deployable state — that's the whole point.
W924 · Commit messages: imperative mood, subject ≤~72 chars, body explains WHY. Conventional prefixes (`feat:`, `fix:`, `docs:`, `deploy:`) make history scannable. SS: already doing `deploy:`/`docs:` ✅.
W925 · One logical change per commit; never mix a refactor with a behaviour change (it makes bisect useless).
W926 · Tag releases (`v42`) so rollback and diffing are one command.
W927 · Never store credentials in the repo or in git config; pass tokens inline per-command and revoke after use. SS: PAT used inline + user told to revoke ✅.
W928 · A deploy script should be idempotent and self-verifying: gate → sync → commit → push → poll the live URL for the expected hash. SS: `tools/deploy.sh` does exactly this (md5 + sw poll, 8 tries) ✅.
W929 · Verification must check the LIVE artifact (hash), not just "push succeeded" — CDN propagation is not instant (SS: 45–60s typical, poll 3–5).
W930 · Keep a pre-deploy gate that runs the full test suite; a red gate must hard-stop the deploy. SS: `check.sh` 96 tests, `GATE FAILED — promote mat karna` ✅.
W931 · Automate the boring invariants in the gate: syntax check, structural check (single inline script, no CDN, manifest linked, no raw emoji), engine byte-identity, and suite results. SS: `_struct.py` + `_extract_engine.py` ✅.
W932 · When an upstream contributor (ChatGPT) hands you a whole file, ALWAYS diff identifiers and engine sections before trusting it: NEW/LOST symbol lists catch dropped features and lost guards. SS: `ingest-cg.sh` does this ✅.
W933 · Expect recurring defect classes from a generator upstream (dropped manifest link, unguarded `getContext`, lost null-guards) and codify each as a gate check after the first occurrence. SS: 3 known classes, all now guarded; add them to the struct check.
W934 · Sanitize untrusted input files before ingesting (Cloudflare rocket-loader wrappers, injected beacons). SS: `ingest-cg.sh` sanitizes ✅.
W935 · Never promote a candidate that failed the gate — the ingest step must write to a scratch dir, not the repo.
W936 · Keep a copy of each accepted version (`index-v41.html`, `index-v42.html`) so a regression can be diffed against a known-good build.
W937 · Test contracts (selectors, API names) are public interfaces once tests depend on them — renaming them without updating tests is a breaking change.
W938 · When a redesign legitimately breaks assertions, distinguish "intentional redesign" from "regression" by reading the failing assertion against the new source BEFORE changing either.
W939 · Update tests and app in the same commit when the contract changes; never commit a knowingly-red suite.
W940 · Write tests that dump the DOM first when a version relocates stages/renames headings — stale assertions are the most common false failure.
W941 · Coverage that matters here: boot without errors, each route renders, each persisted setting round-trips, timers/rings update, renderer APIs stable, backup export/import round-trip.
W942 · A jsdom harness needs shims (matchMedia, crypto, structuredClone, canvas, dialog, ImageData) and must `process.exit(0)`; document them so the next suite doesn't rediscover them.
W943 · Snapshot-test the software-3D engine source (byte-identity) rather than its pixels — deterministic and cheap. SS: `eng3d-v40-src.js` ✅.
W944 · Ops visibility for a static app: a `/healthz`-style endpoint reporting bytes + md5 + version, and a version string visible in the UI (Settings) so a user can tell you what they're running. SS: both exist ✅.
W945 · Changelog discipline: REPORT.md per version with source hash, what changed, my fixes, test counts, live hash + poll count.
W946 · Handoff packages (zip of app + tests + prompts + report) make an external contributor productive without repo access. SS: `StudySaathi-v43-Handoff.zip` ✅.
W947 · Version numbering should be monotonic and visible in three places: HTML comment/title, SW cache name, and the report — mismatched versions cause "which build is this" confusion.
W948 · Bump the SW cache name on EVERY release, even for a one-line change, or clients can serve a mixed old/new asset set.
W949 · Post-deploy checklist: live hash matches, sw name matches, manifest 200, icon assets 200, no console errors on a real device, installed PWA picks up the new SW after a full restart.
W950 · Ops maturity ladder: (1) manual copy-paste → (2) script + gate → (3) self-verifying deploy with live polling → (4) flag-gated staged rollout with auto-rollback → (5) RUM-driven release decisions. SS is at (3); (4)/(5) need a client-side flag registry + web-vitals RUM.
