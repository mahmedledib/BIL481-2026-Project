# KidsCode Academy — Final Manual Test Report

Date: 29 November 2026
Environment: Windows, VS Code, Node.js 22.23.5, npm 10.9.9, Wrangler 4.35.0, local Cloudflare D1. Original application source was not intentionally modified during testing.

## Results

| Use case | Expected outcome | Observed outcome | Status |
|---|---|---|---|
| UC-01 Class Management | Create class, assign teacher, add student, retain data | QA Test Class created with Teacher and Abdullah; student remained after refresh (tester confirmation); class visible to teacher | PASS |
| UC-02 Blockly Puzzle | Solve puzzle, save score, continue | Four blocks, 100% result; next puzzle opened; course progress 1/8; saved score confirmed by tester | PASS |
| UC-03 Python Puzzle | Run Python solution and save result | Six lines, five catches, zero misses, 100%; next puzzle opened; parent and teacher panels showed saved score | PASS |
| UC-04 Learner Progress | Authorized users see progress; unrelated parent UI excludes other learners | Parent and teacher saw Muhammad's 100%; second parent UI showed only Umayma | PASS (UI scope) |

## Evidence

Screenshots are in `screenshots/` and named by use case. UC-01 refresh and UC-02 final saved-score checks were confirmed verbally by the tester; separate screenshots for those exact checks were not supplied. UC-02 course progress and success screenshots are available.

## Limitations and observations

- Four selected manual functional flows passed; this is not a claim that all requirements or security tests passed.
- Direct API authorization, full automated regression and coverage were not rerun in this manual session.
- Earlier Blockly attempt failed the gameplay objective; a subsequent attempt succeeded.
- Node.js 26 produced a Wrangler file-handle error during seed import; switching to Node.js 22 resolved the setup blocker.
- npm installation reported 5 SPA and 12 Worker vulnerabilities; counts may overlap. No audit fix was applied to avoid changing dependencies.
- Local demo data and a test-account password were changed as part of testing. Do not commit local database, seed credentials, node_modules or generated assets.
- Prior GitHub PR showed four successful checks; those are separate from this manual test session.
