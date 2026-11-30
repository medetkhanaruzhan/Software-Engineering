# Assignment #06 — Task #08: Final Engineering Decision and Reflection

**Document:** `docs/assignment06/task08-final-decision.md`  
**Student Name:** Medetkhan Aruzhan  
**Course:** Software Engineering  
**Project:** Smart Campus Room Availability Checker  
**Evaluation Date:** November 30, 2026  
**Final Engineering Recommendation:** **React / TypeScript (Code-Based Architecture)**  

---

## 1. Assignment Completion Audit

Every task and requirement across Software Engineering Assignment #06 was audited against available evidence in the repository. Each item is classified as:
* **Completed:** Supported by recorded repository artifacts, verified test runs, or inspection logs.
* **Partially completed:** Core implementation or analysis completed, but specific peripheral or visual validations remain pending.
* **Not verified:** Requires external or manual verification (e.g., student interaction with third-party SaaS) that cannot be executed by autonomous local tools.
* **Missing:** Not present or unfulfilled.

| Task ID | Task Description | Status | Evidence Reference | Verification Notes |
| :--- | :--- | :---: | :--- | :--- |
| **Task #01** | Baseline Audit & Common Contract Definition | **Completed** | [`docs/assignment06/task01-baseline.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task01-baseline.md) | Initial Git tree inspected; AC1–AC6 mapped to Practice #12 common contract; 184-word project description provided; 103 baseline tests verified. |
| **Task #02** | Code-Based Implementation Analysis | **Completed** | [`docs/assignment06/task02-code-based.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task02-code-based.md) | File responsibility matrix documented; separation of concerns verified; start/end to start/duration adapter analyzed; manual demo instructions provided. |
| **Task #03** | Low-Code Architecture & Contract Alignment | **Partially completed** | [`docs/assignment06/task03-low-code.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task03-low-code.md) | Appsmith architecture, widgets, and `BookingLogic` JSObject documented; contract alignment verified; application export and workspace privacy settings marked **Not verified** pending student action. |
| **Task #04** | Common Test Suite (React vs. Appsmith) | **Partially completed** | [`docs/assignment06/task04-common-tests.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task04-common-tests.md) | Canonical test suite T1–T8 and extensions T09–T13 defined and executed against React (10/10 contract tests pass); Appsmith manual test execution marked **Not verified** pending student testing. |
| **Task #05** | Agentic Code Review & Defect Correction | **Completed** | [`docs/assignment06/task05-code-review.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task05-code-review.md)<br/>[`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L46-L63)<br/>[`src/lib/assignment06-task05.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/assignment06-task05.test.ts) | 7 candidate findings investigated; human approval obtained for REV-01 and REV-02; before-evidence recorded (18 failing tests); non-integer validation and `NaN` formatting corrected; 17 regression tests added; 123 tests passing. |
| **Task #06** | Security Assessment & Agent Governance | **Completed** | [`docs/assignment06/task06-security-assessment.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task06-security-assessment.md) | Lightweight static analysis performed; dependency vulnerability audit executed (`npm audit`); runtime security tests executed; Appsmith manual checklist created; AI agent governance documented. |
| **Task #07** | Engineering Comparison | **Completed** | [`docs/assignment06/task07-engineering-comparison.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task07-engineering-comparison.md) | 13 evaluation criteria analyzed; unmeasured times explicitly labeled `NOT RECORDED`; active test execution time disambiguated from runner process duration; contract adapter mechanics clarified. |
| **Task #08** | Final Engineering Decision and Reflection | **Completed** | [`docs/assignment06/task08-final-decision.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task08-final-decision.md) | Full completion audit, evidence-based recommendation, AI workflow evaluation, student reflection prompts, risk register, final verification, and submission checklist compiled. |
| **Appsmith Manual Execution** | Scenarios T1–T13 manual testing on Appsmith | **Not verified** | [`docs/assignment06/task04-common-tests.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task04-common-tests.md#6-appsmith-test-execution-results) | Requires manual student execution in the Appsmith web UI. Automated agent tools cannot interact with the live external Appsmith SaaS instance. |
| **Appsmith Export** | Export file `appsmith-export.json` | **Not verified** | `docs/assignment06/appsmith-export.json` | Requires manual export by the student from the Appsmith application settings menu. |
| **Appsmith Security Verification** | Workspace privacy and member roles | **Not verified** | [`docs/assignment06/task06-security-assessment.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task06-security-assessment.md#6-appsmith-low-code-security-assessment) | Requires manual inspection of the Appsmith workspace permissions modal by the student account owner. |

---

## 2. Final Engineering Decision

### 2.1 Final Recommendation: React / TypeScript (Code-Based Architecture)

For the **Smart Campus Room Availability Checker**, the recommended implementation approach is the **Code-Based React / TypeScript Architecture**.

### 2.2 Evidence-Based Evaluation Matrix

The recommendation is based on a structured evaluation across nine core engineering dimensions:

| Dimension | React / TypeScript (Code-Based) | Appsmith (Low-Code) | Engineering Evaluation & Project Fit |
| :--- | :--- | :--- | :--- |
| **1. Functional Correctness** | High precision. Business logic is encapsulated in pure TypeScript functions (`checkAvailability`, `validateTimeInputs`). Integer checks and edge boundary conditions are strictly enforced. | Moderate precision. Business logic resides in `BookingLogic` JSObject. Browser coercion and lack of strict runtime typing require manual defensive scripting. | **React is superior.** Complex interval arithmetic and deterministic reason codes are more robustly implemented in typed code. |
| **2. Automated Testing** | Authoritative and fast. Vitest suite executes 123 tests across 10 files in $1.32\text{ s}$ ($842\text{ ms}$ test execution time). Regression tests prevent regressions automatically. | No native unit test runner for JSObjects. Verification relies entirely on manual UI input entry and visual confirmation. | **React is decisively superior.** Automated CI testing is critical for regression control; manual verification is error-prone. |
| **3. Maintainability** | High code modularity. Clear separation between domain logic (`src/lib/`), UI components (`src/components/`), and form state (`src/App.tsx`). Linting and static analysis prevent syntax rot. | Low-to-moderate. Code snippets and widget bindings are embedded in visual property panes. Tracking changes across releases requires JSON diff inspection. | **React is superior.** Modern Git-based code reviews and modular file layouts make long-term maintenance straightforward. |
| **4. Extensibility** | High. Any standard npm library, visualization component, or backend adapter can be integrated without platform restrictions. | Constrained by platform capabilities. External libraries require UMD bundle imports or custom widgets. Complex state flows become cumbersome. | **React is superior.** The codebase can cleanly accommodate additional scheduling rules, calendars, or backend services. |
| **5. Portability** | Zero vendor lock-in. Builds into standard static web assets (`dist/index.html`, JavaScript, CSS) deployable to any static host (Cloudflare Pages, Vercel, S3, Apache). | High vendor lock-in. Requires an active Appsmith Cloud workspace or a self-hosted Appsmith Docker instance to execute. | **React is decisively superior.** The client application has zero runtime platform dependencies. |
| **6. Security** | High containment. Zero backend dependencies, no database connections, no credentials stored. Vulnerabilities are limited to client dependencies. | Platform-dependent. Relies on Appsmith workspace access control, API proxying, and cloud tenant isolation. | **React is superior for this scope.** An offline static application has a minimal operational attack surface. |
| **7. Development Effort** | High initial boilerplate (Vite, TypeScript, Tailwind, testing infrastructure). Requires frontend engineering proficiency. | Low initial setup. Drag-and-drop canvas provides ready-to-use inputs, buttons, and responsive cards out of the box. | **Appsmith is superior for rapid UI prototyping**, but ongoing maintenance overhead increases as logic grows. |
| **8. AI-Assisted Development** | Highly effective. AI agents can read files, analyze syntax trees, write unit tests, detect bugs, and execute local verification autonomously. | Low-to-moderate. AI cannot directly inspect or modify the visual Appsmith canvas without manual JSON exports and imports. | **React is decisively superior for agentic workflows.** Autonomous code tools require a file-based repository and CLI oracles. |
| **9. Human Oversight** | Explicit and auditable. Changes are captured in Git diffs, pull requests, and automated test reports before landing. | Visual and manual. Human reviewers must navigate property panes or inspect exported JSON blobs. | **React provides more transparent oversight.** Audit trails in Git provide exact traceability of changes. |

### 2.3 Justification for This Specific Project

The Smart Campus Room Availability Checker is an educational, client-side scheduling utility characterized by:
1. **Strict business rules:** Interval boundary checks, maximum durations, overlap detection, room blocking, and structured reason codes.
2. **Zero backend requirement:** All bookings and room definitions are fictional and hardcoded in memory.
3. **Rigorous verification needs:** The project mandates automated acceptance testing across boundary conditions (AC1–AC6).

Under these requirements, React / TypeScript is the optimal choice. It allows deterministic unit testing of the domain logic without spinning up a browser or server, guarantees zero runtime hosting costs via static deployment, and enables rapid agentic debugging and regression testing.

### 2.4 Circumstances Where Appsmith Would Be Preferable

The Appsmith low-code approach would be strongly preferred in scenarios where:
1. **Database & API Integration:** The application requires direct CRUD operations against existing enterprise databases (PostgreSQL, MySQL, MongoDB) or REST/GraphQL APIs, where Appsmith provides native connection pooling, credential management, and query builders.
2. **Internal Business Dashboards:** The target users are administrative staff who need operational portals with built-in role-based access control (RBAC), SSO authentication (Google, SAML, OIDC), and audit logging without custom backend development.
3. **Rapid Prototyping Without Engineering Resources:** Teams lack dedicated frontend developers and require functional data-entry forms or approval workflows delivered within hours rather than days.
4. **Visual Layout Customization by Non-Programmers:** Product managers or business analysts need to adjust layouts and field labels without navigating a Git repository, compiler, or build pipeline.

---

## 3. Evaluation of AI Assistance

### 3.1 Actual AntiGravity AI Workflow During Assignment #06

The assignment utilized AntiGravity (Google DeepMind) as an agentic software engineering assistant. The workflow spanned all project phases:

```mermaid
flowchart TD
    T1["Task 01: Baseline Audit<br/>(File inspection & commit audit)"] --> T2["Task 02: Code Architecture<br/>(Responsibility matrix & adapter)"]
    T2 --> T3["Task 03: Low-Code Review<br/>(Appsmith architecture & JSON mapping)"]
    T3 --> T4["Task 04: Contract Testing<br/>(T1-T13 test design & Vitest execution)"]
    T4 --> T5["Task 05: Code Review & Fixes<br/>(REV-01 integer & REV-02 NaN fixes)"]
    T5 --> T6["Task 06: Security Assessment<br/>(Static grep analysis, npm audit, unit checks)"]
    T6 --> T7["Task 07: Engineering Comparison<br/>(13 criteria & measured timing analysis)"]
    T7 --> T8["Task 08: Release Decision<br/>(Audit, reflection, and submission checklist)"]
```

### 3.2 Benefits of AI Assistance

1. **High-Speed Code Comprehension:** Rapidly mapped relationships across `src/App.tsx`, `src/lib/availability.ts`, `src/lib/roomFilters.ts`, and test files, establishing an accurate responsibility matrix.
2. **Test Generation & Regression Oracles:** Synthesized 17 comprehensive unit regression tests in `src/lib/assignment06-task05.test.ts` and 10 contract tests in `src/lib/contract.test.ts`, verifying boundary cases that would take significant time to write manually.
3. **Root Cause Analysis:** Accurately isolated the source of `NaN:NaN` formatting to `minutesToHHMM(NaN)` in `src/lib/availability.ts:37` and identified that `validateTimeInputs` lacked integer validation.
4. **Strict Verification Execution:** Autonomously ran `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build` after every intervention, ensuring that no change broke existing functionality.

### 3.3 Limitations and Required Human Interventions

AI assistance proved highly productive, but required strict human oversight to prevent errors, hallucinations, and premature conclusions:

1. **Stopping Autonomous Modification (Read-Only Phase):** In Task #05, the AI was governed by strict agent rules requiring human sign-off before modifying production code. The agent identified seven findings, but waited for explicit human approval before implementing only REV-01 and REV-02.
2. **Correcting Unsupported Security Claims:** In Task #06, initial AI drafting characterized grep-based pattern matching as "automated SAST scans" and asserted that development vulnerabilities had "zero exploitable attack surface." The human reviewer required these claims to be qualified as *lightweight static security inspection* and *limited observed runtime exposure*.
3. **Preventing Hallucinated Low-Code Results:** In Tasks #03, #04, and #06, the AI could not access the live external Appsmith SaaS instance. When the agent attempted to infer that Appsmith passed all tests, human guidance enforced marking all unverified Appsmith items strictly as `NOT VERIFIED`.
4. **Correcting Test Construction Flaws:** In Task #05, an initial regression test used `1440.5` to test non-integer duration rejection. However, because $1440.5 > 1440$, the range check triggered before the integer check. Human review guided the correction of the test input to `719.5`, properly isolating the integer validation logic.
5. **Eliminating Unmeasured Time Estimates:** In Task #07, the AI initially inserted estimated development and manual testing times (e.g., "15–20 seconds", "10–15 minutes"). The human reviewer mandated that all unmeasured human effort be labeled `NOT RECORDED` to preserve empirical integrity.

---

## 4. Personal Reflection Prompts for the Student

*Note: In accordance with academic honesty requirements, the personal reflection must reflect the student's authentic individual experience. The following structured questions are prepared to guide the student's writing:*

### Guided Reflection Questions:

1. **Comparing Development Paradigms:**
   * *Prompt:* What was your key takeaway when comparing code-based (React/TypeScript) and low-code (Appsmith) development for implementing the exact same business logic?
   * *Consider:* How did debugging logic in pure TypeScript files compare to debugging inside Appsmith's visual property panes and JSObjects?

2. **Ease of Use and Workflow:**
   * *Prompt:* Which approach did you find more intuitive to work with, and at what point in the project did that preference change?
   * *Consider:* Was Appsmith easier for initial UI layout, while React became easier once strict testing and bug fixes were required?

3. **Effort Allocation:**
   * *Prompt:* Which assignment tasks required the greatest amount of time and effort?
   * *Consider:* Did defining and executing the common test suite (Task #04) or conducting the in-depth security and engineering comparisons (Tasks #06 and #07) require more critical thinking than writing the actual code?

4. **Value of AI Assistance:**
   * *Prompt:* How did the AI agent assist you throughout the assignment, and where did it save you the most time?
   * *Consider:* Test generation, static analysis tracing, and identifying edge cases in mathematical boundary conditions.

5. **Human Oversight and AI Correction:**
   * *Prompt:* Which AI-generated outputs or conclusions did you have to review, reject, or correct?
   * *Consider:* The AI's tendency to over-claim security guarantees, estimate unmeasured times, or assume third-party SaaS verification without manual testing.

6. **Necessity of Human Judgment:**
   * *Prompt:* Why does software engineering still require human oversight even when using advanced AI coding agents?
   * *Consider:* Contextual understanding of academic requirements, architectural trade-offs, security boundaries, and ethics.

7. **Future Improvements:**
   * *Prompt:* What would you do differently if you were starting a similar full-stack or low-code comparison project in the future?
   * *Consider:* Setting up structured time tracking from day one, establishing automated headless browser tests, or configuring CI/CD pipelines earlier.

---

## 5. Remaining Risks and Limitations

A comprehensive audit of remaining project limitations identifies the following items:

| Risk / Limitation | Category | Current Status | Description & Impact |
| :--- | :--- | :---: | :--- |
| **Dependency Vulnerabilities** | Security | Active | `npm audit` reports 25 vulnerabilities: 1 high severity in `ws` (via unused `@supabase/supabase-js`) and 24 in development tooling (`vite`, `rollup`, `micromatch`). Production runtime bundle is unaffected due to tree-shaking, but development/build environments carry residual supply-chain risk. |
| **Appsmith Manual Verification** | Quality Assurance | Pending Student Action | Test scenarios T1–T13 have not been manually verified on the live Appsmith instance. The status remains `NOT VERIFIED` until the student executes the test script in the browser. |
| **Appsmith Workspace Privacy** | Security / Governance | Pending Student Action | Workspace member roles and public viewer settings on Appsmith require manual verification in the cloud dashboard to prevent unauthorized modifications. |
| **Missing Time Measurements** | Empirical Process | Documented Limitation | Human development time, manual debugging time, and manual testing times were not recorded with a stopwatch during Practice #12 and Assignment #06. They are transparently labeled `NOT RECORDED`. |
| **Adapter Validation Precedence** | Architecture | Minor Inconsistency | In `checkAvailabilityContract`, duration integer validation runs before `checkAvailability()`. Consequently, an input with `startTime: NaN` and `duration: 60.5` emits `OUT_OF_RANGE` rather than `BLANK_INPUT`. |
| **Unverified Mobile Viewport** | Acceptance Criteria | Partial Verification | AC6 responsive layout utilizes Tailwind responsive breakpoints (`sm:`, `md:`), but automated tests run in `jsdom` which lacks a visual layout engine. Physical device layout remains unverified. |
| **AI Governance Sandbox Boundaries** | Process / Tooling | Enforced Constraint | The AI agent operates within a restricted local sandbox without direct network access or browser actuation, requiring human mediation for external SaaS validation. |

---

## 6. Final Project Verification Results

Final automated verification of the React/TypeScript project was executed on **November 30, 2026**:

### 6.1 Verification Commands and Output Summary

```bash
# 1. Automated Test Suite (Vitest)
npm run test
# Result: Exit Code 0
# 10 test files passed, 123 tests passed (0 failed)
# Duration: 1.32s (active test execution: 842ms)

# 2. TypeScript Static Typecheck
npm run typecheck
# Result: Exit Code 0
# tsc --noEmit -p tsconfig.app.json (0 type errors)

# 3. Code Standards & Linting (ESLint)
npm run lint
# Result: Exit Code 0
# eslint . (0 errors, 0 warnings; TS parser version warning noted)

# 4. Production Build (Vite)
npm run build
# Result: Exit Code 0
# 1576 modules transformed in 905ms
# dist/index.html (0.71 kB)
# dist/assets/index-CYOhpeOX.css (18.94 kB)
# dist/assets/index-ChPCGa6Z.js (165.70 kB)
```

### 6.2 Working Tree Status and Inventory

The current Git branch is `assignment-05` (tracking commit `30a71da`). No commits or pushes were executed during this verification.

#### Modified Files (Tracked):
* [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts): Approved corrections REV-01 (integer validation in `validateTimeInputs` and `checkAvailabilityContract`) and REV-02 (non-finite guard in `minutesToHHMM`).

#### Created Files (Assignment #06 Deliverables):
* [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts): 10 automated unit tests for the Practice #12 common feature contract adapter.
* [`src/lib/assignment06-regression.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/assignment06-regression.test.ts): 8 unit regression tests covering AC1–AC5 edge cases and state immutability.
* [`src/lib/assignment06-task05.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/assignment06-task05.test.ts): 17 unit regression tests for REV-01 non-integer validation and REV-02 `NaN` formatting.
* [`src/App.assignment06.test.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.assignment06.test.tsx): 2 integration tests verifying UI contract alignment and reason code rendering.
* [`src/App.task05.test.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.task05.test.tsx): 1 integration test verifying that empty inputs render placeholder text without `NaN:NaN`.
* [`docs/assignment06/task01-baseline.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task01-baseline.md): Baseline audit and acceptance criteria traceability.
* [`docs/assignment06/task02-code-based.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task02-code-based.md): Code-based architecture and separation of concerns report.
* [`docs/assignment06/task03-low-code.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task03-low-code.md): Appsmith low-code architecture and contract analysis.
* [`docs/assignment06/task04-common-tests.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task04-common-tests.md): Common test suite specification and React test execution results.
* [`docs/assignment06/task05-code-review.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task05-code-review.md): Agentic code review, before/after evidence, and approved fixes.
* [`docs/assignment06/task06-security-assessment.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task06-security-assessment.md): Lightweight static security inspection, dependency audit, and runtime tests.
* [`docs/assignment06/task07-engineering-comparison.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task07-engineering-comparison.md): 13-criteria engineering comparison report.
* [`docs/assignment06/task08-final-decision.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task08-final-decision.md): Final completion audit, engineering recommendation, and reflection report.

---

## 7. Submission Checklist

*Note: Because the official Assignment #06 course handout PDF is not stored locally in this workspace, this checklist is synthesized from the task prompts, Practice #12 guidelines, and course requirements. Final submission requirements should be cross-referenced against the course portal.*

### 7.1 Mandatory Submission Requirements

- [x] **Repository Code & Test Suite:**
  - [x] Corrected source code in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts).
  - [x] All automated tests passing (123 tests across 10 test files).
  - [x] Clean typecheck (`tsc --noEmit -p tsconfig.app.json`).
  - [x] Clean linter check (`eslint .`).
  - [x] Successful production build (`vite build` creating `dist/`).
- [x] **Task Documentation Reports (`docs/assignment06/`):**
  - [x] `task01-baseline.md` (Baseline audit and AC traceability).
  - [x] `task02-code-based.md` (Code-based architecture analysis).
  - [x] `task03-low-code.md` (Low-code architecture analysis).
  - [x] `task04-common-tests.md` (Common test suite and results).
  - [x] `task05-code-review.md` (Code review, before/after evidence, and corrections).
  - [x] `task06-security-assessment.md` (Security review, dependency audit, runtime tests).
  - [x] `task07-engineering-comparison.md` (13-dimension engineering comparison).
  - [x] `task08-final-decision.md` (Audit, final recommendation, AI evaluation, and checklist).
- [ ] **Student Manual Actions Required Prior to Final Submission:**
  - [ ] **Appsmith Manual Execution:** Execute scenarios T1–T13 on the live Appsmith web application and record the observed results in `docs/assignment06/task04-common-tests.md`.
  - [ ] **Appsmith JSON Export:** Export the application JSON from Appsmith and save it as `docs/assignment06/appsmith-export.json`.
  - [ ] **Appsmith Demonstration Screenshots:** Capture screenshots of Appsmith running scenarios T1, T2, T3, and T13, plus the workspace share settings, and save them in `docs/assignment06/screenshots/`.
  - [ ] **Student Personal Reflection:** Complete the 200–300 word personal reflection based on the guided questions in Section 4.
  - [ ] **Git History Finalization:** Once reviewed and approved by the repository owner, stage, commit, and push the verified changes.

### 7.2 Optional Supporting Evidence

- [x] Vitest execution logs and baseline recordings (`src/lib/booking.baseline.txt`).
- [x] Static build artifacts in `dist/`.
- [x] Agent interaction records and prompt logs.

---

## 8. AI Usage Record

In compliance with academic integrity guidelines, the usage of AI tools during Software Engineering Assignment #06 is cataloged below:

* **AI System:** AntiGravity Agentic Assistant (powered by Google DeepMind Gemini models).
* **Environment:** Sandboxed local CLI environment with workspace filesystem read/write access.
* **Supervision Model:** Human-in-the-loop engineering. All code modifications required prior human authorization.
* **Operational Scope:**
  1. *Analysis:* Code parsing, contract tracing, AST inspection, dependency graph exploration.
  2. *Testing:* Test case generation, parameter boundary verification, automated test execution.
  3. *Review:* Static vulnerability scanning, defect reproduction, regression suite design.
  4. *Documentation:* Synthesis of Markdown documentation, comparison tables, and audit checklists.
* **Key Interventions:** Human reviewer rejected unverified low-code claims, mandated qualification of security findings, corrected boundary test cases, and eliminated unmeasured timing assumptions.
