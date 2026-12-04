# PROGRESS — HP-10B Web Calculator

Live task board. Update this **every** time a task changes state.

## Status vocabulary

| Status        | Meaning |
|---------------|---------|
| `Not Started` | Not yet begun. |
| `In Progress` | Actively being worked on. |
| `Done`        | Implemented; not yet confirmed against a manual worked-example. |
| `Verified`    | `Done` **and** passed its acceptance test(s) from the HP-10B manual. |
| `Blocked`     | Cannot proceed — a note in the task explains why. |

> **Rule:** a task only reaches `Verified` when its worked-example test case (see
> `specs.md → Testing & Acceptance`) passes in a real browser.

## Legend / counts

- Total tasks: see table below.
- `Verified` = green (definition of "shipped" for a feature).

---

## Phase 0 — Foundation & scaffolding

| ID    | Task | Status | Notes |
|-------|------|--------|-------|
| T0.1  | Project scaffolding (git, docs, workflow) | `Done` | git repo + README/AGENTS/specs + `Project_Management/` (PROGRESS/CHANGELOG/DECISIONS/ISSUES). |
| T0.2  | Authoritative specification (`specs.md`) | `Done` | Full spec authored; key map verified against `Assets/HP-10B.jpg`; open items tracked in `specs.md → Appendix B`. |
| T0.3  | HTML skeleton (`index.html`) | `Verified` | 5×7 keypad grid, LCD display, annunciators, and HP branding; visual check confirmed in Edge (T3.5). |
| T0.4  | CSS layout & exact styling (`styles.css`) | `Verified` | Calculator appearance and fixed LCD geometry confirmed by user in Edge (T3.5). |
| T0.5  | Core state model + display rendering (`app.js`) | `Verified` | State, LCD rendering, annunciators, entry cursor, and decimal rounding integrated; rendering path exercised by 31 browser-verified checks (A1–A31) in Chromium/Chrome/Firefox/Edge. |
| T0.6  | Key dispatch / input state machine | `Verified` | All 31 browser-verified checks (A1–A31) drive the keypad dispatch end-to-end in Chromium/Chrome/Firefox/Edge. |
| T0.7  | Keyboard mapping | `Done` | Direct shortcuts plus `;` row/column sequence reach every physical key; documented in README. |
| T0.8  | Persistence (`sessionStorage` save/restore) | `Done` | Restore on load, save on key mutations, clear on OFF; guarded for storage access failures. |

## Phase 1 — Core math & functions

| ID    | Task | Status | Notes |
|-------|------|--------|-------|
| T1.1  | Number formatting (DISP, RND, period/comma, scientific) | `Verified` | A25/A26/A29 (full-precision view, RND, DISP decimals) pass in Chromium, Chrome, Firefox, Edge. |
| T1.2  | Arithmetic (chained, two-number INPUT functions) | `Verified` | User reports Edge PASS for percent examples A2–A6 and chaining A10. |
| T1.3  | Math functions (x², √x, 1/x, y^x, e^x, LN, n!, E) | `Verified` | A21 (y^x `K` constant), A28 (1/x inside a chain), A30 (scientific entry) pass in Chromium, Chrome, Firefox, Edge. |
| T1.4  | Business percentages (`%`, `%CHG`, `MAR`, `MU`, `CST`, `PRC`) | `Verified` | Edge runner PASS for A7 (%CHG) and A8 (MAR); remaining business examples still need verification. |
| T1.5  | Interest conversion (`NOM%` ↔ `EFF%`) | `Verified` | Edge runner PASS for A1 (NOM/EFF conversion). |
| T1.6  | TVM (`N`, `I/YR`, `PV`, `PMT`, `FV`, `P/YR`, `BEG/END`) | `Verified` | Solve all five variables, including numerical I/YR and BEGIN timing; A12 (loan PMT −122.86, manual p. 13) passes in Chromium (and Chrome/Firefox/Edge). |
| T1.7  | NPV / IRR (cash flows, `Nj`) | `Verified` | CF0 + up to 14 groups, repeat counts 1–99, NPV and IRR/YR on the manual's nominal convention (D15); A11 (IRR/YR 15.96, NPV 622.85, manual pp. 17–18) passes in Chromium (and Chrome/Firefox/Edge). |
| T1.8  | Statistics & regression (`Σ+`/`Σ−`, means, Sx/Sy, σx/σy, r, x̂/ŷ, m, x̄w) | `Verified` | Summation, inverse regression, prediction, standard deviations, correlation, and weighted mean; A13–A15 (manual pp. 89–92) pass in Chromium (and Chrome/Firefox/Edge). |
| T1.9  | Amortization (`AMORT`) | `Verified` | INPUT pair gives `PEr start- end`, bare number gives `1..n`, `=` cycles Int → Prin → bAL; per-period interest rounded to cents (D17). A23/A24 (manual p. 15) pass in Chromium, Chrome, Firefox, Edge. |

## Phase 2 — Memory, registers & clearing

| ID    | Task | Status | Notes |
|-------|------|--------|-------|
| T2.1  | Business registers (N, I/YR, PV, PMT, FV, CST, PRC, MAR/MU, P/YR, EFF%) | `Verified` | Store (`⇧STO` + register name), recall, and applicable solve operations implemented; A27 (STO into CF0, NPV→PV, IRR→IYR, RCL IYR) passes in Chromium, Chrome, Firefox, Edge. |
| T2.2  | `M` register (`→M`, `RM`, `M+`) | `Verified` | A18 (manual p. 37: 17 →M, +14.25, +16.95, −4.65, RM → 43.55) passes in Chromium, Chrome, Firefox, Edge. |
| T2.3  | Numbered registers `R0`–`R.4` (`STO`/`RCL`) | `Verified` | 15 slots with two-step selection, `STO` <op> register arithmetic (manual p. 81), and R0–R14 aliasing the cash-flow list; A27/A31 pass in Chromium, Chrome, Firefox, Edge. |
| T2.4  | Clearing semantics (`C`, `◄`, `CLEAR ALL`, `CL Σ`) | `Verified` | A32/A33/A34 (manual pp. 9–10: error restore, C entry clearing, `ALL CLr`/`CL Σ`) pass in Chromium, Chrome, Firefox, Edge, Safari. |
| T2.5  | `SWAP` | `Verified` | Swaps pending values and toggles hidden two-result outputs (`⇧K` in A13/A15/A26) and K constants (A19–A21) pass in Chromium, Chrome, Firefox, Edge. |

## Phase 3 — Fidelity & polish

| ID    | Task | Status | Notes |
|-------|------|--------|-------|
| T3.1  | Annunciators (shift, `:`, PEND, BEGIN, low-battery) | `Done` | Shift, input, pending, and BEGIN indicators reflect state; low-battery remains off as specified. |
| T3.2  | Error messages | `Verified` | Manual error strings and triggers transcribed; distinct function, interest, period, statistics, solve, and overflow messages wired. A32 (`Error - Func` on ÷0, C-restore) passes in all five browsers. |
| T3.3  | Blinking entry cursor | `Done` | Cursor appears during entry and hides on operation/message. |
| T3.4  | Power on/off (`OFF`/`ON`) | `Done` | OFF clears session memory; C restores a fresh powered-on state. |
| T3.5  | Visual QA against `Assets/HP-10B.jpg` | `Verified` | User confirmed in Edge that the calculator looks and functions right, including fixed width and LCD alignment/height. |

## Phase 4 — Testing & verification

| ID    | Task | Status | Notes |
|-------|------|--------|-------|
| T4.1  | Acceptance tests (manual worked examples) | `Done` | Full manual worked-example coverage implemented: 34 checks (A1–A34) from manual pp. 9–10, 13–15, 17–18, 22, 26–29, 34–37, 78–84, 89–92; all pass headlessly. |
| T4.2  | Regression test suite | `Verified` | 34/34 checks pass in Chromium, Chrome, Firefox, Edge and Safari (via GitHub Pages). Harness parses shift map from `index.html` so the two can't drift. |
| T4.3  | Cross-browser verification | `Verified` | User confirmed all 34 `?test=1` checks PASS in Chromium, Chrome, Firefox, Edge and Safari (deployed at https://cerratom.github.io/HP10B/). |

---

## Definition of "shipped"

> **Shipped: 2026-11-02** — all conditions below met (see CHANGELOG v1.0.0).

The calculator is considered **shipped** when:

- Every Phase 1–3 feature is at least `Done`.
- Every feature with a manual worked-example is `Verified`.
- `T4.2` (regression suite) passes in all target browsers (`T4.3`).

## Stopping point — 2026-11-02 (all planned work complete; resume here)

**Where we stopped**

- **Shipped `v1.0.0`.** All 34 acceptance checks (A1–A34, `?test=1`) pass in Chromium,
  Chrome, Firefox, Edge, and Safari; the "Definition of shipped" above is met.
- Repo state: single branch **`main`** — local and `origin` both at `98e0ec2`; tag
  `v1.0.0` pushed. GitHub Pages serves `main`: **https://cerratom.github.io/HP10B/**.
- Board: 23 `Verified`, 8 `Done`, zero `In Progress` / `Blocked` / `Not Started`.
- Pushes to `origin` were performed at the owner's explicit request (D20). For any
  future work, `AGENTS.md → Git Flow` applies again by default: new feature branch,
  merge to `main` only when verified; pushing stays owner-authorized.

**How to test (both durable now)**

- Browser: open `index.html?test=1` (or add `?test=1` to the Pages URL).
- Headless regression: `node tests/harness.js` — expect `--- 34/34 pass`. It parses its
  key/shift map from `index.html`, so keypad labels and tests cannot drift apart.
- Instrumented state dumps: `node tests/debug.js` (edit the scenario block at its end).

**Manual-referencing notes (for any future expected-value work)**

- `Assets/User_Manual.pdf` is scanned (no text layer). Render pages with
  `pdftoppm -png -r 120 Assets/User_Manual.pdf /tmp/opencode/manual_pages/page`.
- PDF page *N* shows printed pages **2N−4** and **2N−3**. All acceptance values in
  A1–A34 were transcribed from printed pp. 9–10, 13–15, 17–18, 22, 26–29, 34–37,
  78–84, 89–92.

**Optional threads, if work ever resumes** (none required for `v1.0.0`)

1. Promote the remaining `Done` tasks — T0.7 keyboard, T0.8 persistence, T3.1
   annunciators, T3.3 cursor, T3.4 power — with DOM-level runner assertions
   (synthetic key events, sessionStorage round-trip, annunciator classes, cursor
   visibility). These have no manual worked-example, so they gate nothing.
2. A focused visual check of the realigned top-right keypad row (I12) against
   `Assets/HP-10B.jpg` — the functional suite passes since the realignment, but an
   explicit visual sign-off of that row was never separately logged.
3. Re-read `specs.md → Appendix B` (open items): all were resolved through D1–D19,
   but the appendix text may still list them as open.

## Change log of this board

| Date | Change |
|------|--------|
| 2026-11-01 | Board created. T0.1 `Done`, T0.2 `In Progress`, all else `Not Started`. |
| 2026-11-01 | T0.2 → `Done`. T0.3 → `Done` (index.html created, 220 lines). T0.4 → `Done` (styles.css created, 370 lines). T0.5–T0.8 remain `Not Started`. |
| 2026-11-01 | T0.5 → `Done`; T0.6 → `In Progress`. Connected state/rendering to the DOM and began button dispatch. |
| 2026-11-01 | T0.7 and T0.8 → `Done`; T0.6 remains `In Progress`. Added keyboard access and connected existing persistence to UI actions. |
| 2026-11-01 | T1.1–T1.3, T2.1, T2.4 → `In Progress`; T2.2 and T2.3 → `Done` as their handlers were wired. |
| 2026-11-01 | T1.5 and T1.6 → `Done`. Added interest conversion and all five TVM solves. |
| 2026-11-01 | T1.7 → `Done`. Added cash-flow entry, Nj repeat counts, NPV, and IRR/YR solver. |
| 2026-11-01 | T1.8 → `Done`. Added Σ+/Σ− accumulation and shifted statistics/regression functions. |
| 2026-11-01 | T0.6, T1.4, T1.9, T2.1, T2.4, T2.5 → `Done`. Added business percentage solves, amortization, complete mapped dispatch, and finalized clear/SWAP handlers. |
| 2026-11-01 | T3.1, T3.3, T3.4 → `Done`; T3.2 → `In Progress`. Fixed C power-on after OFF and recorded I4. |
| 2026-11-01 | T3.2 → `Done`. Transcribed manual message appendix and wired distinct calculator errors and ALL CLr status. |
| 2026-11-01 | T0.3, T0.4, T3.5 → `Verified` based on user's Edge visual and functional confirmation. |
| 2026-11-01 | T4.1 → `In Progress`. Added optional in-browser acceptance checks for explicit worked examples. |
| 2026-11-01 | User reported all current `?test=1` checks PASS in Edge. T1.4 and T1.5 → `Verified`; T4.2 and T4.3 → `In Progress`. |
| 2026-11-01 | User reports all expanded runner cases PASS in Edge. T1.2 → `Verified`; T4.1–T4.3 remain in progress for remaining coverage/browsers. |
| 2026-11-01 | Added A3 and A5 to `?test=1`; both have explicit expected results in the spec and are ready for Edge verification. |
| 2026-11-01 | Corrected A2's sequence to multiply by 25% and added it to the browser runner. |
| 2026-11-01 | Read the manual's percentage examples; corrected A4/A6 sequences, added both to runner, and fixed percent behavior for multiplication and INPUT-based percent change. |
| 2026-11-01 | T1.1 → `Done`. Scientific display and grouped output now observe DISP precision and the 12-character display limit. |
| 2026-11-01 | T1.2 and T1.3 → `Done`. Completed the INPUT-powered y^x path; all listed arithmetic and math handlers are connected. |
| 2026-11-01 | T3.5 → `In Progress`. Adjusted badge shape/color, printed typography, and LCD digit alignment against the reference photo. |
| 2026-11-02 | Added A9 and A11–A15 (manual-derived) to the runner; fixed NPV/IRR nominal convention (D15, I9), stats entry commit (I10), and runner shifted-digit dispatch (I11). All 15 checks pass headlessly; browser confirmation pending. |
| 2026-11-02 | User reports all 15 `?test=1` checks PASS in a real browser. T1.6, T1.7, T1.8 → `Verified`. T4.1–T4.2 coverage and other browsers remain. |
| 2026-11-02 | Keypad realigned to specs.md §5.1 (I12); K constants, amortization `PEr`/Int/Prin/bAL cycle (D17), DISP-`=` full-precision view, STO/RCL extensions (D19) implemented. Runner expanded to A1–A31; 31/31 headless, browser confirmation pending. |
| 2026-11-02 | User reports all 31 `?test=1` checks PASS in Chromium, Chrome, Firefox, and Edge. T0.5, T0.6, T1.1, T1.3, T1.9, T2.1–T2.3, T2.5 → `Verified`. Added A32–A34 (errors/clearing) and fixed I13; 34/34 headless, browser pending. |
| 2026-11-02 | Deployed to GitHub Pages (feature branch) for Safari testing; user reports **34/34 PASS in Chromium, Chrome, Firefox, Edge and Safari**. T2.4, T3.2, T4.2, T4.3 → `Verified`; T4.1 `Done`. Shipped definition met; merged `t4-expand-acceptance-tests` → `main`. |
| 2026-11-02 | Merged branch deleted (local + GitHub); `v1.0.0` tagged; harnesses moved to `tests/`. Stopping-point notes added above — project paused at shipped state. |
| 2026-12-03 | Audit fixes I14–I18 (D21, D22) on `fix/audit-bugs`; 34/34 acceptance and 20/20 regression checks pass (Node; acceptance also headless Chromium). Other browsers not re-run. |

## Page credit

| Task | Status |
|---|---|
| Add the linked author credit below the calculator | Done |
| Refresh cached styles for the page credit (I20) | Done |
