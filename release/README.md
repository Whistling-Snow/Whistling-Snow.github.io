# Snow Foundation / Release 07 (v1)

This branch is a tooling-only branch, separate from the deployed main tree. No deployment, database or secrets permissions. The gate is read-only and uses Node + Git, with no npm dependencies.

## Standard release process
1. Read project handover, latest main SHA and actual deployed state. Determine scope and authorization. Branch from that exact main; use synthetic test data only.
2. Create a candidate commit. List every changed file in a plan: base, candidate, productFiles, candidateOnlyFiles. Full immutable SHAs; no globs. Run the project's browser/build tests and inspect logs for that exact candidate SHA. Do not treat skipped or pending tests as a pass.
3. Run `node release/gate.cjs plan.json` in a checkout with all referenced commits. It verifies candidate ancestry, exact path list, regular file blobs and modes. Product deletions are intentionally unsupported in v1.
4. With appropriate release authorization, create an isolated single-parent release commit on the exact tested base, containing only product blobs. Add release SHA to the plan and run the same gate again. It verifies parent, file list and identical product bytes/modes. If main has moved, stop and rebuild/retest against the new base. Push only with a non-force expected-head guard. The gate never pushes or merges.
5. Check Pages deployment for that exact release SHA. Record test URL, result, release commit, deployment state, rollback point and remaining real-device limitations. DEPLOYED is not STABLE. No user data resets on rollback.

## Current Chronos baseline
The historical Dialog 03 + Motion 04 release fixture is a real prior release; run gate.test.cjs for acceptance and negative cases. The full browser regression snapshot lives at candidate 0fc88c0a90ba755fa93968f268cdc8b7cc35fd1b, tests/chronos-dialog.cjs and .github/workflows/chronos-dialog-rc.yml. It covers PWA, Install, Feedback and Dialog. Retain its behavioral tests when adapting to a new baseline; update the explicit business-script equivalence rule for intended changes. Use isolated Chromium and WebKit on ubuntu-24.04, pinned Playwright 1.51.1 for reproducibility; upgrade dependencies separately after regression. Future products supply their own tests (e.g. game build/assets), not Chronos-specific assertions.

## Boundaries
Gate validates Git objects, not CI authenticity, UX, security, ownership, data migrations, deployed bytes or device behavior. Explicit authorization, log inspection and live checks remain required. No branch protection or deployment configuration changed. Tooling can be copied from this branch into future candidate worktrees, and should remain out of deployed product allowlists.
