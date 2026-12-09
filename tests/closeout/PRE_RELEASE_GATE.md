# Pre-RC release gate — 2026-12-09

Status: PRE-RC. No production deployment.

- Baseline main: 7034e1bc5a47b67d14570e105db9c9e7bad70956.
- Tested website source: ef158ebd9e15f5608dce1a9d254eb5771f5dddea; tree b26b99f1110c4b4c0cc6c1aac91a58aaa0a1bb43. Subsequent commits are evidence-only.
- Main-to-closeout Git trees compared: 54 -> 67 website files; 13 added, 25 modified, zero deleted. Overlay blob SHAs match. Tools and independent games not included.
- Local pre-RC incremental archive: 38 files, 156172 bytes, SHA256 80585814ffea19c6a260c702ab1a3b07bf5151e7ccfbeb6e21f045eef0ac9d5a. Full website archive: 67 files, 270439 bytes, SHA256 5541306271aabc2120617dc2b9821abf0a3da5a9f3784b1e04903b4f3c7faaf5. ZIP CRC and exact bytes against pinned local tree checked. Do not deploy yet.
- Local test-only archive: 70 files, 271645 bytes, SHA256 c917de9893b9b38cf7cedeef7b4f1c677b67a499a356d87c1b428c23bcc916a8. Test copies of config/runtime restricted to localhost:8765 and the separate test Supabase project. HTML CSP and local server restrict connect-src to test project and local origin. Chronos excluded. Both modified JS files parsed in Node; Python launcher compiled; test HTTP handler returned 200 with correct CSP in local smoke test. No production project ref found in test archive. Do not upload test archive to GitHub or production.
- Recovered all nine exact test migration statements from test supabase_migrations.schema_migrations: 20261209123556, 20261209134441, 20261209141818, 20261209141917, 20261209142132, 20261209142343, 20261209142517, 20261209142755, 20261209143045. These are still TEST-only originals, with test identity/schema guards; not a production migration package. Not published to public repository. Production baseline and compatibility still unverified; do not remove guards and execute blindly. Storage restrictive policy changes require coordinated frontend switch and a rollback procedure.
- Remaining: user opens local test-only build; live Auth/RPC/Storage smoke tests, migration baseline/compatibility preflight, release candidate approval. Existing test evidence retained; no new scope or optional testing.
- No production DB query/write, no main update, no deployment, no website source modifications in this commit.
