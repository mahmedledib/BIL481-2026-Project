# KidsCode — BIL 481 Project Assignment 2 (read-only source submission)

This folder is an additive assignment deliverable for `mahmedledib/kids-code-academy-v0`, based on the supplied main archive (ZIP comment `a63518f38202832f1d47fc457203c3a8dc7107f1`). It does **not** replace or modify existing production code, migrations, package files, assets or CI configuration. The previous attempt-history patch is not part of this package.

## Deliverables
- `docs/KidsCode_Design_Document.pdf` — design, actual source structure, component contracts, API paths, four use cases, UI visuals, technology alternatives and task matrix.
- `docs/KidsCode_QA_Plan.pdf` — QA strategy, four quality factors, 16 executed local audit cases and 16 planned/system or blocked acceptance scenarios, tracking and task matrix.
- `designs/` — original explanatory SVG diagrams and wireframe; historical screenshot copies from the submitted source archive (not new browser runs).
- `comparisons/` — independent SQL and backend examples, not production code.
- `tests/source-audit.cjs` — standalone Node test runner against actual repository TypeScript modules; in-memory SQLite adapter for D1, synthetic fixtures; no source edits or production DB access.
- `evidence/` — real audit output, SQL comparison output, environment limits and byte-for-byte source verification.

## Submission steps
1. Use the **original** GitHub repository / original ZIP, not `KidsCode_Assignment2_Updated.zip` from the previous patched version.
2. Copy only this `assignment2/` folder to the repository root. Keep all existing source and configuration files unchanged.
3. Review both PDFs and verify the proposed contributor task matrix against actual individual work. The team members must record their own contributions truthfully.
4. Optional local source audit: from the repository root with Node 22 and TypeScript installed in `worker/node_modules`, run:
   ```powershell
   node --test assignment2/tests/source-audit.cjs
   ```
   If the assignment folder remains outside the repository, set `KIDSCODE_ROOT` to the original repository directory; the runner reads that directory and uses its TypeScript dependency (or TypeScript accessible through NODE_PATH). The audit uses an in-memory DB.
5. For full verification use the original `worker/README.md`, `tests/README.md` and `tests/` suites with local synthetic data. The npm registry was unreachable here, so no fresh Vitest, Playwright, coverage or deployment result is claimed.
6. On a branch from the current repository, add only the assignment files:
   ```powershell
   git switch -c assignment2-docs
   git add assignment2
   git diff --cached --stat
   git commit -m "docs: add Assignment 2 design and QA deliverables"
   git push -u origin assignment2-docs
   ```
   Use the real team accounts and actual review/commit history; open a PR according to the team workflow. Do not overwrite `main`, create fictitious author commits or upload secrets. These are suggested commands, not actions already taken.

## Open items
FR-07 stores the best score, not an append-only attempt history. Organization isolation, multiple scoped roles, multilingual switching, one-time parent setup, immutable versioned publishing and cookie-only session requirements are not fully supported by this snapshot. The documents distinguish these gaps from the four selected demo flows. The 16 local checks passed, but do not prove all four end-to-end journeys or complete Assignment 1 acceptance. Full demo verification, actual contributions, GitHub submission and any approved future changes remain with the team.
