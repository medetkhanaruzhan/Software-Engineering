# Assignment #06: Task #07 — Engineering Comparison

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Completed (Awaiting Student Manual Appsmith Evidence)  
**Comparison Focus:** Code-Based Architecture (React 18 + TypeScript 5) vs. Low-Code Architecture (Appsmith Visual UI + JSObject)  

---

## 1. Comparison Methodology & Evidence Scope

This report provides an objective, evidence-based software engineering comparison between two implementation paradigms solving the exact same room availability checking problem under the shared requirements contract ([`docs/practice12-common-contract.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice12-common-contract.md)).

### Distinction of Evidence Sources:
* **Historical Practice #12 Evidence:** Benchmark documentation established on November 25, 2026 ([`docs/practice12-engineering-comparison.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice12-engineering-comparison.md)), where the React implementation had 93 passing tests and the Appsmith application was assembled and manually observed on eight scenarios (T1–T8).
* **Current Assignment #06 Evidence:** Verified technical data collected in this assignment across Tasks #01–#06, including the 103-test initial baseline, the discovery of two confirmed defects (REV-01 integer validation and REV-02 `"NaN:NaN"` hint formatting), 18 failing pre-fix regression tests, 123 passing post-fix regression tests, static/dynamic security audits, and expanded test scenarios (T09, T12, T13).

---

## 2. Technical Evidence Summary

| Dimension | React + TypeScript (Code-Based) | Appsmith (Low-Code) |
| :--- | :--- | :--- |
| **Technology Stack** | React 18.3.1, TypeScript 5.6.3, Vite 5.4.8, Tailwind CSS 3.4.13, Vitest 2.1.9 | Appsmith Community Cloud / Container Runtime, Canvas Widgets, JavaScript Object |
| **Architecture** | Decoupled layers: Presentation components (`App`, `NumberField`, `AvailabilityResult`), pure domain logic (`availability.ts`), and static data (`rooms.ts`). | Form-based canvas (`StartTimeInput`, `DurationInput`, `BlockedSwitch`, `CheckButton`) bound to a centralized `BookingLogic` JSObject. |
| **Input Model** | Prompts for `startTime` and `endTime`. The compatibility adapter `checkAvailabilityContract()` computes `endTime = startTime + duration` to invoke `checkAvailability()`. | Prompts directly for `startTime` and `duration`; derives `endTime = startTime + duration` within `BookingLogic` for collision checks. |
| **Current Automated Test Suite** | **123 passed / 123 total across 10 test files**.<br/>• Active test assertion execution time: **805 ms**.<br/>• Total test runner process duration: **1.31 s**. | **None native demonstrated in this project.** No command-line automated test suite configured; relies on in-editor manual click testing. |
| **Verified Test Status** | **100% PASS** on scenarios T1–T8, T09, T10, T11, T12, and T13. | **`NOT VERIFIED`** for Assignment #06 pending student manual testing execution (Historical: 8/8 student-reported pass in Practice #12). |
| **Confirmed Defects (Task #05)**| **2 defects confirmed and fixed:**<br/>1. REV-01: Non-integer input acceptance (fixed: requires `Number.isInteger()`).<br/>2. REV-02: `minutesToHHMM(NaN)` returning `"NaN:NaN"` (fixed: returns `""`). | Unverified by direct tool inspection. Potential integer divergence depending on widget configuration; manual verification required. |
| **Observed Security Exposure** | Zero unsafe DOM sinks, zero browser storage APIs, zero network calls. 1 high vulnerability in transitive dev dependency path (`ws` via unused `@supabase/supabase-js`). | Unverified by direct automated scan. Relies on platform-managed widget rendering. Actual workspace visibility must be verified manually. |

---

## 3. Engineering Comparison Matrix (13 Evaluation Criteria)

### Criterion 1: Development and Setup Effort
* **React + TypeScript:** Requires configuring a local development toolchain: Node.js runtime, package manager (`npm`), bundler (`vite.config.ts`), TypeScript compiler configuration (`tsconfig.json`), CSS preprocessor (`tailwind.config.js`), and test runner (`vitest`). In this assignment, setup effort was amortized by reusing the pre-existing project repository.
* **Appsmith:** Requires no local compiler or bundler configuration. The developer accesses a cloud workspace in a web browser, creates an application canvas, and places visual widgets on screen.
* **Engineering Trade-off:** Appsmith minimizes local toolchain configuration, whereas React requires managing configuration files that grant precise build-time control.

### Criterion 2: Implementation Complexity
* **React + TypeScript:** Implementation complexity resides in modular React component state management (`useState`, `useRef`), props passing, explicit TypeScript interfaces (`Room`, `AvailabilityResult`), and CSS responsive breakpoint utility classes (`grid sm:grid-cols-3`).
* **Appsmith:** UI layout is assembled visually. However, business rules still required writing a complete custom JavaScript Object (`BookingLogic`), including string-to-number parsing, range checks, loop-based collision detection, and reactive mustache bindings (`{{ ... }}`).
* **Engineering Trade-off:** Low-code abstracts HTML/CSS layout mechanics, but does not eliminate programmatic algorithmic complexity. Scheduling policies and conflict detection still required writing custom JavaScript.

### Criterion 3: Debugging Effort
* **React + TypeScript:** Supported by static compile-time type errors, ESLint diagnostics, detailed Vitest assertion failure diffs with exact file and line numbers, and browser developer tools.
* **Appsmith:** Debugging is conducted inside the browser-based Appsmith evaluator console and toast notifications. Setting conditional breakpoints or inspecting full execution call stacks is more constrained than in a local IDE.
* **Engineering Trade-off:** React provides granular, reproducible debugging at the source and test level, while Appsmith provides immediate visual feedback alongside more opaque runtime diagnostics.

### Criterion 4: Functional Correctness
* **React + TypeScript:** Formally verified across 123 automated regression tests. Specific edge cases (fractional minutes, out-of-bounds clock, non-finite values) are verified programmatically.
* **Appsmith:** In Practice #12, manual testing demonstrated behavioral correctness on canonical scenarios T1–T8. However, functional correctness across newly identified edge cases (fractional minutes T09, duration 120 T13, cleared fields) remains unverified in Assignment #06 until manual execution occurs.
* **Engineering Trade-off:** React provides verifiable, reproducible correctness through automated assertion suites, whereas Appsmith functional verification depends on manual human execution.

### Criterion 5: Common Contract Compliance
* **React + TypeScript:** Conforms to the shared contract schema (`{ available: boolean, reasonCode: ReasonCode, message: string }`). The compatibility adapter `checkAvailabilityContract()` computes `endTime = startTime + duration` and delegates to the existing React domain function.
* **Appsmith:** Directly prompts for `startTime` and `duration` through canvas widgets, matching the contract's input parameters.
* **Engineering Trade-off:** Appsmith maps directly to duration-based domain models, while React utilizes an adapter layer to support contract interoperability without breaking pre-existing UI tests.

### Criterion 6: Automated Testing Capabilities
* **React + TypeScript:** Automated headless testing via Vitest and React Testing Library. The 10-test contract suite executes in **2 ms** of active test time (**308 ms** total process duration); the full 123-test suite executes in **805 ms** of active test time (**1.31 s** total process duration). Tests run without manual intervention.
* **Appsmith:** No automated unit test runner for JSObjects was configured or demonstrated in this project. Testing relies on manual interaction with canvas widgets.
* **Engineering Trade-off:** React provides automated regression testing and CI/CD integration, whereas the demonstrated Appsmith implementation relies on manual testing.

### Criterion 7: Maintainability
* **React + TypeScript:** Supported by strict TypeScript types, pure functions (`checkAvailability` has zero side effects), automated regression safety nets, and standard Git versioning. Refactoring a function signature produces compiler errors at all call sites.
* **Appsmith:** Business logic is coupled to canvas widget names (e.g., `StartTimeInput.text`). Renaming a widget on the canvas silently breaks JavaScript references in `BookingLogic` until runtime execution.
* **Engineering Trade-off:** React enables safe, compiler-checked refactoring. Appsmith introduces coupling between visual widget identifiers and programmatic logic.

### Criterion 8: Extensibility
* **React + TypeScript:** High architectural extensibility via standard npm packaging, custom hooks, and React component composition. Additional capabilities (such as the local mock AI explanation module) were integrated purely as TypeScript components.
* **Appsmith:** Extensible within the bounds of supported low-code widgets, datasources, and JavaScript APIs. Creating non-standard UI components or complex custom layouts requires low-code platform plugins or embedding iframes.
* **Engineering Trade-off:** React supports arbitrary frontend architectures and libraries. Appsmith facilitates standard data forms but is constrained when implementing custom UI behaviors.

### Criterion 9: Portability and Platform Dependence
* **React + TypeScript:** High platform portability. Compiles to standard static web assets (`dist/`) that can be hosted on general-purpose HTTP web servers (e.g. Nginx, Apache) or static cloud hosts.
* **Appsmith:** High platform dependence. The application structure, widget hierarchy, and event bindings exist as proprietary Appsmith metadata. Running the application requires an active Appsmith platform instance. Migrating to another low-code tool requires recreating the visual layout and logic.
* **Engineering Trade-off:** React produces independent, portable web assets. Appsmith binds application execution to the low-code platform environment.

### Criterion 10: Security and Dependency Management
* **React + TypeScript:** Reduced client-side attack surface due to the absence of backend APIs, authentication sessions, and dynamic DOM sinks. Full visibility into dependencies via `package.json` and `npm audit`. Discovered supply-chain advisories (1 high in production path via unused Supabase, 24 in dev) can be inspected directly.
* **Appsmith:** Infrastructure security is handled by the platform. However, because the Appsmith editor was not directly inspected via automated tools, internal HTML sink safety and complete contract compliance remain unverified by automated analysis. Workspace visibility must be verified manually.
* **Engineering Trade-off:** React requires developers to audit and manage dependencies directly. Appsmith delegates infrastructure management to the platform but requires manual access governance.

### Criterion 11: Deployment and Operational Requirements
* **React + TypeScript:** `npm run build` compiles production assets in **990 ms**, generating static files that require only a static file server without backend runtime dependencies.
* **Appsmith:** Application publishing is handled within the cloud platform interface. If self-hosted, it requires running the Appsmith container infrastructure.
* **Engineering Trade-off:** React requires managing a static build and hosting destination. Appsmith provides platform-managed deployment but depends on the low-code runtime environment.

### Criterion 12: AI Assistance and Human Oversight
* **React + TypeScript:** AI coding agents (AntiGravity) can inspect, refactor, test, and verify plain-text code files and execute CLI test commands. Human oversight is exercised via code review and Git diff inspection.
* **Appsmith:** In low-code environments, AI assistance is primarily applicable to generating isolated JavaScript code snippets for JSObjects. Arranging visual widgets and setting canvas bindings in this project required human manual interaction.
* **Engineering Trade-off:** Code-based repositories allow AI agents to execute end-to-end code and test workflows. Low-code environments require human developers to perform visual canvas assembly.

### Criterion 13: Licensing and Platform Model
* **React + TypeScript:** Built on open-source software libraries under permissive licenses (MIT for React, Vite, Tailwind, Vitest), with no per-user platform subscription fees.
* **Appsmith:** Operates on an open-core model with a free community tier alongside commercial enterprise licensing tiers for advanced organizational features.
* **Engineering Trade-off:** React involves no platform software licensing costs. Appsmith provides a free community tier for basic use, with commercial tiers for enterprise capabilities.

---

## 4. Time and Effort Comparison

To maintain software engineering measurement integrity, recorded values are categorized by evidence type. Unmeasured activities are explicitly marked as **`NOT RECORDED`**.

| Activity Dimension | React + TypeScript (Code-Based) | Appsmith (Low-Code) |
| :--- | :---: | :---: |
| **Initial Human Development Time** | **`NOT RECORDED`**<br/>*(Evolved across assignments #01–#05)* | **`NOT RECORDED`**<br/>*(Assembled manually during Practice #12)* |
| **Human Task #05 Debugging Time** | **`NOT RECORDED`**<br/>*(Investigating REV-01 and REV-02)* | **`NOT RECORDED`** |
| **AI Agent Automated Tool Execution Time** | **`NOT RECORDED`**<br/>*(Granular per-tool durations available in logs; total session not benchmarked)* | **N/A**<br/>*(Agent cannot actuate external canvas)* |
| **Automated Test Active Execution Time** | **805 ms** (Full 123 tests)<br/>**2 ms** (Contract 10 tests) | **N/A**<br/>*(No automated CLI test runner)* |
| **Total Test Runner Process Duration** | **1.31 s** (Full 123 tests)<br/>**308 ms** (Contract 10 tests) | **N/A**<br/>*(No automated CLI test runner)* |
| **Manual Test Execution Time** | **`NOT RECORDED`** | **`NOT RECORDED`**<br/>*(Pending student manual execution)* |
| **Production Build Execution Time** | **990 ms** (`npm run build`) | **Platform-Managed**<br/>*(Cloud asset packaging)* |

> [!IMPORTANT]
> **Measurement Principle:** Active test execution time (805 ms) and total test runner duration (1.31 s) measure test runner execution speed, not human developer effort. Neither platform can be claimed as universally faster without controlled, timed trials starting from identical initial specifications.

---

## 5. Quality and Security Comparison Table

| Quality & Security Dimension | React + TypeScript (Code-Based) | Appsmith (Low-Code) |
| :--- | :--- | :--- |
| **Initial Project Baseline** | **103 passed / 103 total** (8 test files) | Reused Practice #12 canvas; baseline unverified in Assignment #06 |
| **Confirmed Defects (Task #05)**| **2 Confirmed & Fixed:**<br/>1. REV-01: Non-integers accepted as `AVAILABLE`.<br/>2. REV-02: Empty input rendered `"NaN:NaN"`. | Unverified in Assignment #06; manual validation required |
| **Regression Tests (Before Fix)**| **18 failed, 105 passed (123 total tests)** | **`NOT RECORDED`** (No automated pre-fix runner) |
| **Regression Tests (After Fix)** | **123 passed / 123 total across 10 test files (100%)** | **`NOT VERIFIED`** (Pending manual execution) |
| **Contract Suite Scenarios** | **10/10 PASS** (T1–T8, T09, T13) in `contract.test.ts` | **`NOT VERIFIED`** in Assignment #06 (Historical Practice #12: 8/8 student-reported pass) |
| **Data Immutability Verification (T8)** | **Verified programmatically:** Deep clone JSON equality confirmed before and after checks. | **Unverified:** Repeated execution demonstrates idempotence, but before-and-after array immutability was not empirically captured. |
| **Static Security Sinks (SAST)**| **0 unsafe sinks** (`dangerouslySetInnerHTML`, `eval`) via lightweight static analysis | Unverified by automated tool inspection; relies on platform-managed rendering |
| **Production Dependency SCA** | **1 high vulnerability** in `ws` via dormant Supabase (`limited observed runtime exposure`) | Platform-managed container dependencies |
| **Development Dependency SCA** | **24 vulnerabilities** across local dev packages (affects local dev/CI environments) | Platform-managed cloud infrastructure |
| **Runtime Input Fuzzing** | Deterministic error cards on hostile/boundary inputs | Relies on widget-level input type configuration |

---

## 6. Engineering Trade-Offs Synthesis

1. **Automated Testing and Source-Level Control in React:**  
   React source code exists as plain-text TypeScript files tracked in Git. This enables continuous integration, automated linting, compile-time type verification, and automated regression testing (123 tests running in 805 ms active test time). Developers have direct authority over validation sequence, boundary math, and bundle composition.
2. **Visual Interface Assembly in Appsmith:**  
   Appsmith eliminates the need to author HTML templates or CSS styles. A developer can assemble a functional form with inputs, switches, and buttons using drag-and-drop widgets without managing responsive CSS breakpoints.
3. **Requirement for Custom JavaScript in Low-Code:**  
   While low-code platforms abstract layout markup, they do not eliminate domain logic. Business policies (interval collision checks, duration limits, clock precedence) still required writing procedural JavaScript within `BookingLogic`.
4. **Platform Dependence and Operational Portability:**  
   The React application compiles to standalone static assets with no backend dependencies. The Appsmith implementation depends on the Appsmith runtime platform, creating an operational dependency on platform availability and configuration.
5. **AI Assistance Dynamics:**  
   AI coding assistants operate effectively in code-based environments where they can read, refactor, and test plain text files via CLI tools. In visual low-code builders, AI can generate JavaScript logic snippets, but human developers must visually position widgets and configure bindings.

---

## 7. Preliminary Engineering Conclusions

* Both implementations model the core requirements of the Smart Campus Room Availability Checker.
* **React + TypeScript** is well suited when automated CI/CD testing, long-term refactoring safety, code portability, and independent hosting are primary requirements.
* **Appsmith** is effective for rapid interface assembly where visual layout speed is prioritized over automated test execution and platform independence.
* *(Note: The final architectural recommendation, release decision, and personal reflection will be formulated in Task #08).*

---

## 8. AI Usage Record

* **Prompt:** Assignment #06 Task #07 prompt requesting an objective 13-criteria comparison, time/effort segregation, quality comparison table, and trade-off analysis.
* **Actions Taken:**
  * Documented the 13 comparison criteria without unverified claims regarding speed, cost, or lock-in.
  * Clearly distinguished active test execution time (805 ms / 2 ms) from total test runner process duration (1.31 s / 308 ms).
  * Marked unmeasured activities strictly as `NOT RECORDED`.
  * Clarified the role of `checkAvailabilityContract()` computing `endTime = startTime + duration`.
  * Preserved all confirmed React test and security findings while identifying Appsmith items as unverified.
  * Created and updated `docs/assignment06/task07-engineering-comparison.md`.
* **Findings:** The two paradigms reflect distinct engineering trade-offs between rapid visual UI assembly and automated source-level verification.

---

## 9. Required Evidence References & Student Inputs Needed

To finalize the comparative submission evidence before Task #08:

1. **Appsmith Manual Test Evidence:**  
   Execute scenarios T1–T13 on Appsmith and record observed outputs in [`docs/assignment06/task04-common-tests.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task04-common-tests.md).
2. **Appsmith Application Export:**  
   Save the exported application JSON to `docs/assignment06/appsmith-export.json`.
3. **Appsmith Verification Screenshots:**  
   Capture screenshots of scenarios T1, T2, T3, and T13 running on the Appsmith canvas.
